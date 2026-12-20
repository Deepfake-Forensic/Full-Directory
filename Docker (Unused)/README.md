---
title: DeepTrace Inference
sdk: gradio
sdk_version: "6.34.0"
app_file: app.py
python_version: "3.11"
---

# DeepTrace inference

Select one or more videos in the Gradio interface and click **Analyze videos**. Predictions and per-file errors appear in selection order. The Gradio interface and the React website share the same loaded detector, classifier and decision threshold.

## Run locally

Install `pip install -r requirements.txt` in a Python 3.11 virtual environment, run `python app.py`, and open `http://localhost:7860`. Local container users can also run `docker compose up --build`.

## Deploy

Create a **Gradio Space** and upload the contents of this directory to the Space repository root, including README.md and the binary files under Artifact/models. The Space starts app.py. Open the Space to analyze videos directly. To connect the React website, set its INFERENCE_API_BASE_URL to the public Space base URL and restart the website. GET /ready returns 200 once the final model has loaded. [Hugging Face Spaces configuration](https://huggingface.co/docs/hub/spaces-config-reference)

## Files and model behavior

- `app.py` builds the multi-file Gradio interface and starts the service. Gradio checks its upload cache hourly and expires files older than one hour.
- `main.py` defines startup, upload validation, routes and response schema. `models.py` loads the export and assembles the baseline heads.
- `Artifact/models/final/<run>/` contains classifier.keras, inference.py, inference.json and compact run metadata. The exported graph contains the frozen frame encoder, brightness branch, both gates, and the optimized Dual Head.
- `Artifact/models/yolo_tf/<run>/saved_model/` contains the TensorFlow YOLOv8-Face detector and variables.
- `Artifact/models/baseline_{1,2,3}/<run>/` each contains the selected checkpoint, result and run metadata needed by the existing comparison routes. These heads share the final encoder and detector.
- `Dockerfile`, `requirements.txt`, `compose.yaml`, `.env.example` and `.dockerignore` define the runtime and build context.

The exported sampler divides the video into two temporal segments and uniformly samples eight ordered frames from each. It detects faces on 640-pixel letterboxed images, tracks and crops them using the exported settings, and produces 128 by 128 RGB uint8 frames. At least one tracked detection is required in each clip. The classifier performs its own feature extraction. The arithmetic mean of the two clip scores is p_fake. The final threshold is 0.6884953379631042, selected on validation data.

## HTTP contract

| Method and path | Behavior |
|---|---|
| GET /health | Process liveness |
| GET /ready | Final classifier and detector loaded, otherwise HTTP 503 |
| POST /predict | Optimized Dual Head prediction |
| POST /api/predict/final | Existing alias for /predict |
| POST /api/predict/dual-appearance-motion, /api/predict/spatial-pooling, /api/predict/ordered-gru | Selected baseline heads at their respective thresholds |
| GET /docs | Interactive FastAPI request and response schemas |

Send one nonempty multipart field named `video`, up to 100 MiB. Accepted extensions are mp4, webm, mov, mkv, avi, m4v, ogg, ogv, mpeg, mpg and 3gp. Decodability depends on the video codec. Example from a shell with curl:

```sh
curl -F "video=@clip.mp4" http://localhost:7860/predict
```

A successful response contains model, architecture, p_fake, threshold, label, predicted_class and confidence. Label 1 means fake when p_fake is at or above threshold. Label 0 means authentic. Confidence is p_fake for fake and 1 minus p_fake for authentic. These are model scores. The classifier was evaluated on FaceForensics++ C23 original and Deepfakes videos.

Failures use HTTP 413 for oversize files, 415 for unsupported extensions, 422 for missing, empty, undecodable or unsuitable clips, 503 for unavailable models and 500 for unexpected inference failures. Validation errors carry a FastAPI detail field. Check startup logs if readiness fails. The service provides video-level predictions.
