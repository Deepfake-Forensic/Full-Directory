import logging
import os
import shutil
from contextlib import asynccontextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Lock
from typing import Literal

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from models import BASELINES, HEAD_NAMES, load_predictor


MAX_UPLOAD_BYTES = 100 * 1024 * 1024
VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".mkv", ".avi", ".m4v", ".ogg", ".ogv", ".mpeg", ".mpg", ".3gp"}
inference_lock = Lock()


@asynccontextmanager
async def lifespan(app):
    app.state.predictors = {}
    for stage in ("final", *BASELINES):
        try:
            app.state.predictors[stage] = load_predictor(stage)
        except Exception:
            logging.exception("Unable to initialize %s", stage)
    yield
    app.state.predictors.clear()


app = FastAPI(title="Deepfake Forensics", version="2.0", lifespan=lifespan)
origins = [url.strip() for url in os.getenv("CORS_ORIGINS", "").split(",") if url.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


class Prediction(BaseModel):
    model: str
    architecture: str
    p_fake: float = Field(ge=0, le=1)
    label: Literal[0, 1]
    confidence: float = Field(ge=0, le=1)
    predicted_class: Literal["authentic", "fake"]
    threshold: float = Field(ge=0, le=1)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def ready():
    if "final" not in app.state.predictors:
        raise HTTPException(503, "Final model unavailable. Check startup logs.")
    return {"status": "ready"}


def validate_video(suffix: str, size: int | None):
    if size == 0:
        raise HTTPException(422, "The uploaded video is empty.")
    if size is not None and size > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Upload a video of 100 MiB or less.")
    if suffix not in VIDEO_EXTENSIONS:
        raise HTTPException(415, "Unsupported video extension.")


def predict_path(stage: str, path: Path) -> Prediction:
    validate_video(path.suffix.lower(), path.stat().st_size)
    if stage not in app.state.predictors:
        raise HTTPException(503, "Model unavailable. Check startup logs.")
    with inference_lock:
        inference, classifier, detector, metadata, architecture = app.state.predictors[stage]
        try:
            result = inference["predict_video"](classifier, detector, metadata, str(path))
        except inference["ClipUnavailable"] as exc:
            raise HTTPException(422, str(exc)) from exc
        except Exception as exc:
            logging.exception("Prediction failed for model %s", stage)
            raise HTTPException(500, "The model could not complete inference.") from exc
    model_name = HEAD_NAMES[architecture] if stage in BASELINES else stage
    score = result["p_fake"]
    if not 0 <= score <= 1:
        raise HTTPException(500, "Classifier returned an invalid score.")
    return Prediction(model=model_name, architecture=architecture,
                      confidence=score if result["label"] else 1 - score, **result)


def predict(stage: str, video: UploadFile) -> Prediction:
    suffix = Path(video.filename or "").suffix.lower()
    validate_video(suffix, video.size)
    with TemporaryDirectory() as workspace:
        path = Path(workspace) / ("upload" + suffix)
        with path.open("wb") as destination:
            shutil.copyfileobj(video.file, destination)
        return predict_path(stage, path)


@app.post("/api/predict/dual-appearance-motion", summary=HEAD_NAMES["dual"])
def predict_dual(video: UploadFile) -> Prediction:
    return predict("baseline_1", video)


@app.post("/api/predict/spatial-pooling", summary=HEAD_NAMES["spatial"])
def predict_spatial(video: UploadFile) -> Prediction:
    return predict("baseline_2", video)


@app.post("/api/predict/ordered-gru", summary=HEAD_NAMES["gru"])
def predict_gru(video: UploadFile) -> Prediction:
    return predict("baseline_3", video)


@app.post("/predict")
@app.post("/api/predict/final", summary="Final optimized classifier")
def predict_final(video: UploadFile) -> Prediction:
    return predict("final", video)
