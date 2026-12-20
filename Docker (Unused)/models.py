import json
import os
from functools import lru_cache
from pathlib import Path
from runpy import run_path

from tensorflow import keras


ROOT = Path(os.environ.get("ARTIFACT_ROOT", Path(__file__).parent / "Artifact")).resolve()
BASELINES = {"baseline_1": "dual", "baseline_2": "spatial", "baseline_3": "gru"}
HEAD_NAMES = {"dual": "Dual Appearance and Motion", "spatial": "Spatial Pooling", "gru": "Ordered GRU"}


class ArtifactUnavailable(Exception):
    pass


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def select_run(stage: str, marker: str, run_key: str | None = None) -> Path:
    parent = ROOT / "models" / stage
    variable = stage.upper() + "_ID"
    selected = os.getenv(variable)
    files = [parent / selected / marker] if selected else sorted(parent.glob(f"*/{marker}"))
    folders = [file.parent for file in files if file.is_file()]
    if run_key is not None:
        folders = [folder for folder in folders if read_json(folder / "config.json")["run"] == run_key]
    if not folders:
        raise ArtifactUnavailable(f"No matching {stage} export. Check the mounted Artifact directory.")
    if len(folders) > 1:
        raise ArtifactUnavailable(f"Multiple {stage} runs match. Set {variable} to the desired folder name.")
    return folders[0]


@lru_cache(maxsize=1)
def load_export():
    folder = select_run("final", "inference.json")
    inference = run_path(str(folder / "inference.py"))
    classifier, detector, metadata = inference["load_classifier"](ROOT, folder / "inference.json")
    return inference, classifier, detector, metadata, read_json(folder / "config.json")


def build_baseline_classifier(head, exported, architecture, sampling):
    encoder = exported.get_layer("frozen_frame_encoder")
    steps, size = sampling["frames"], sampling["size"]
    rgb = keras.Input((steps, size, size, 3), dtype="uint8", name="clip")
    frames = keras.ops.reshape(rgb, (-1, size, size, 3))
    appearance = keras.ops.reshape(encoder(frames, training=False), (-1, steps, 1280))
    inputs = {"appearance": appearance}
    if architecture == "dual":
        gray = exported.get_layer("frame_brightness")(frames, training=False)
        inputs["gray"] = keras.ops.reshape(gray, (-1, steps, 32, 32, 1))
        inputs["gates"] = keras.ops.ones_like(appearance[:, 0, :2], dtype="float32")
    return keras.Model(rgb, head(inputs, training=False))


@lru_cache(maxsize=4)
def load_predictor(stage: str):
    inference, classifier, detector, metadata, config = load_export()
    architecture = config["architecture"]
    if stage in BASELINES:
        folder = select_run(stage, "result.json", config["run"])
        result = read_json(folder / "result.json")
        architecture = BASELINES[stage]
        if result["arch"] != architecture:
            raise ArtifactUnavailable(f"Unexpected architecture in {stage}/result.json.")
        head = keras.models.load_model(folder / result["best"], compile=False)
        classifier = build_baseline_classifier(head, classifier,
                                               architecture, metadata["preprocessing"]["sampling"])
        metadata = {**metadata, "threshold": result["threshold"]}
    return inference, classifier, detector, metadata, architecture
