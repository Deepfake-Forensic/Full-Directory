import os
from pathlib import Path

import gradio as gr
import uvicorn
from fastapi import HTTPException

from main import MAX_UPLOAD_BYTES, VIDEO_EXTENSIONS, app, predict_path


def analyze_videos(files):
    if not files:
        raise gr.Error("Select at least one video.")
    rows = []
    for filename in files:
        path = Path(filename)
        try:
            result = predict_path("final", path).model_dump()
        except HTTPException as exc:
            result = {"error": exc.detail}
        except OSError:
            result = {"error": "The uploaded file could not be read."}
        rows.append({"filename": path.name, **result})
        yield rows.copy()


with gr.Blocks(title="DeepTrace", delete_cache=(3600, 3600)) as demo:
    gr.Markdown("# DeepTrace\nSelect one or more videos for deepfake detection. Maximum 100 MiB per video.")
    videos = gr.File(label="Videos", file_count="multiple", file_types=sorted(VIDEO_EXTENSIONS))
    analyze = gr.Button("Analyze videos", variant="primary")
    results = gr.JSON(label="Predictions")
    analyze.click(analyze_videos, videos, results, api_name="analyze_videos")


service = gr.mount_gradio_app(
    app, demo, path="/", max_file_size=MAX_UPLOAD_BYTES,
    blocked_paths=[str(Path(__file__).parent.resolve() / "Artifact")],
)

if __name__ == "__main__":
    uvicorn.run(service, host="0.0.0.0", port=int(os.getenv("GRADIO_SERVER_PORT", "7860")))
