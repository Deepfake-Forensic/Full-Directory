import json
from pathlib import Path
import cv2
import numpy as np
import tensorflow as tf
from tensorflow import keras

class ClipUnavailable(ValueError):
    pass


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def open_face_detector(folder, face):
    module = tf.saved_model.load(str(folder))
    if "serving_default" not in module.signatures:
        raise ValueError(f"Expected serving_default, found {list(module.signatures)}")
    infer = module.signatures["serving_default"]
    args, kwargs = infer.structured_input_signature
    outputs = infer.structured_outputs
    print("Detector signatures", list(module.signatures), "input", kwargs, "output", outputs)
    if args or len(kwargs) != 1 or len(outputs) != 1:
        raise ValueError("Unsupported multi-input or multi-output detector contract.")
    name, spec = next(iter(kwargs.items()))
    out, output = next(iter(outputs.items()))
    expected = [face["batch"], face["size"], face["size"], 3]
    grid = sum((face["size"] // stride) ** 2 for stride in (8, 16, 32))
    shape = output.shape.as_list()
    graph = infer.graph.as_graph_def()
    operations = {n.op for n in graph.node} | {n.op for f in graph.library.function for n in f.node_def}
    has_nms = any("nonmax" in op.lower() or "nms" in op.lower() for op in operations)
    in_shape = spec.shape.as_list()
    batch_ok = len(in_shape) == 4 and in_shape[0] in (None, expected[0])
    layout_ok = len(shape) == 3 and shape[0] in (None, expected[0]) and shape[1:] in ([5, grid], [grid, 5])
    if (not batch_ok or in_shape[1:] != expected[1:] or spec.dtype != tf.float32
            or output.dtype != tf.float32 or has_nms or not layout_ok):
        raise ValueError(f"Unsupported export. Input {spec}, output {output}, embedded NMS {has_nms}.")
    print("Pre-NMS single-class YOLO candidates", grid, "embedded NMS", has_nms)
    return module, infer, name, out, shape[1] == 5


def letterbox(frame, side):
    h, w = frame.shape[:2]
    gain = min(side / h, side / w)
    rw, rh = max(1, round(w * gain)), max(1, round(h * gain))
    left, top = (side - rw) // 2, (side - rh) // 2
    image = np.full((side, side, 3), 114, np.uint8)
    image[top:top+rh, left:left+rw] = cv2.cvtColor(cv2.resize(frame, (rw, rh)), cv2.COLOR_BGR2RGB)
    return image, (w, h, rw, rh, left, top)


def detect_faces(frames, handle, face):
    """Original-image normalized XYXY plus confidence, in input order."""
    _, infer_faces, input_name, output_name, channels_first = handle
    found = []
    for start in range(0, len(frames), face["batch"]):
        items = [letterbox(f, face["size"]) for f in frames[start:start + face["batch"]]]
        images = [im for im, _ in items]
        images.extend([images[-1]] * (face["batch"] - len(images)))
        x = tf.cast(tf.stack(images), tf.float32) / 255.
        candidates = infer_faces(**{input_name: x})[output_name]
        tf.debugging.assert_equal(tf.shape(candidates)[0], len(images))
        if channels_first:
            candidates = tf.transpose(candidates, (0, 2, 1))
        tf.debugging.assert_all_finite(candidates, "Nonfinite detector output")
        for raw, (_, (w, h, rw, rh, left, top)) in zip(candidates, items):
            scores = raw[:, 4]
            tf.debugging.assert_greater_equal(scores, 0.)
            tf.debugging.assert_less_equal(scores, 1.)
            raw = tf.boolean_mask(raw, scores >= face["confidence"])
            center, half_size = raw[:, :2], raw[:, 2:4] * .5
            boxes = tf.concat([center - half_size, center + half_size], axis=1)
            keep = tf.image.non_max_suppression(tf.gather(boxes, [1, 0, 3, 2], axis=1),
                                                raw[:, 4], face["max_faces"], face["nms_iou"])
            xyxy = tf.gather(boxes, keep).numpy()
            xyxy = np.clip((xyxy - [left, top, left, top]) / [rw, rh, rw, rh], 0., 1.)
            valid = np.all((xyxy[:, 2:] - xyxy[:, :2]) * [w, h] >= 1., axis=1)
            found.append(np.column_stack([xyxy, tf.gather(raw[:, 4], keep).numpy()])[valid])
    return found


def box_iou(a, b):
    a, b = np.asarray(a), np.asarray(b)
    overlap = np.maximum(0., np.minimum(a[..., 2:], b[..., 2:]) - np.maximum(a[..., :2], b[..., :2])).prod(axis=-1)
    area = (a[..., 2:] - a[..., :2]).prod(axis=-1) + (b[..., 2:] - b[..., :2]).prod(axis=-1)
    return overlap / np.maximum(area - overlap, 1e-12)


def segment_frames(total, spec):
    count, clips, stride = spec["frames"], spec["clips"], spec["stride"]
    segments = []
    for k in range(clips):
        start, end = k * total // clips, (k + 1) * total // clips
        length = end - start
        span = 1 + (count - 1) * stride if spec["sampling"] == "dense" else count
        if length < span:
            raise ClipUnavailable(f"Segment {k} has {length} frames and needs {span}.")
        steps = np.arange(count, dtype=np.int64)
        if spec["sampling"] == "dense":
            indices = start + (length - span) // 2 + stride * steps
        else:
            indices = start + ((2 * steps + 1) * length) // (2 * count)
        assert start <= indices[0] and indices[-1] < end and (np.diff(indices) > 0).all()
        segments.append((start, end, indices.tolist()))
    return segments


def decode_video(path, spec):
    cap = cv2.VideoCapture(str(path))
    try:
        count, fps = cap.get(cv2.CAP_PROP_FRAME_COUNT), cap.get(cv2.CAP_PROP_FPS)
        if not cap.isOpened() or not np.isfinite(count) or count < 1:
            raise ClipUnavailable("Video cannot be opened or has no frame count")
        indices = [i for _, _, seq in segment_frames(int(count), spec) for i in seq]
        frames = []
        previous = -1
        for i in indices:
            if i - previous > 6:
                if not cap.set(cv2.CAP_PROP_POS_FRAMES, i):
                    raise ClipUnavailable(f"Seek failed at frame {i}")
            else:
                for _ in range(previous + 1, i):
                    if not cap.grab():
                        raise ClipUnavailable(f"Frame advance failed before {i}")
            ok, frame = cap.read()
            if not ok or frame is None or frame.ndim != 3 or frame.shape[2] != 3:
                raise ClipUnavailable(f"Decode failed at frame {i}")
            pos = cap.get(cv2.CAP_PROP_POS_FRAMES)
            if np.isfinite(pos) and pos > 0 and abs(pos - i - 1) > .5:
                raise ClipUnavailable(f"Unexpected decoder position {pos} at frame {i}")
            if frames and frame.shape != frames[0].shape:
                raise ClipUnavailable("Changing video dimensions")
            frames.append(frame)
            previous = i
        return frames, indices, int(count), float(fps) if np.isfinite(fps) and fps > 0 else None
    except cv2.error as exc:
        raise ClipUnavailable(str(exc)) from exc
    finally:
        cap.release()


def match_quality(last, boxes, aspect, face):
    # Center distances use original-image geometry, in units of the previous box diagonal.
    scale = np.array([aspect, 1.])
    size = (boxes[:, 2:] - boxes[:, :2]) * scale
    previous = (last[2:] - last[:2]) * scale
    ratio = np.minimum(size / previous, previous / size).min(axis=1)
    delta = (boxes[:, :2] + boxes[:, 2:] - last[:2] - last[2:]) * scale / 2
    distance = np.linalg.norm(delta, axis=1) / np.linalg.norm(previous)
    overlap = box_iou(last, boxes)
    valid = (ratio >= face["min_size_ratio"]) & (distance <= face["max_center_shift"]) & (overlap >= face["min_iou"])
    return np.where(valid, overlap + 0.25 * ratio - 0.25 * distance, -np.inf)


def select_track(frames, detections, indices, fps, face):
    n = len(frames)
    raw = [None] * n
    regions = [None] * n
    status = ["center_fallback"] * n
    track_ids = np.full(n, -1)
    track = 0
    last = None
    last_i = None
    previous_thumb = None
    h, w = frames[0].shape[:2]
    for i, (frame, det) in enumerate(zip(frames, detections)):
        thumb = cv2.resize(frame, (32, 32), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.
        cut = previous_thumb is not None and np.abs(thumb - previous_thumb).mean() > face["scene_change"]
        previous_thumb = thumb
        if cut or (last_i is not None and i - last_i > face["max_gap"] + 1):
            last = None
        if len(det) == 0:
            continue
        boxes = det[:, :4]
        if last is None:
            selected = np.argmax(np.prod(boxes[:, 2:] - boxes[:, :2], axis=1))
            track += 1
        else:
            quality = match_quality(last, boxes, w / h, face)
            if not np.isfinite(quality).any():
                continue
            selected = np.argmax(quality)
        box = boxes[selected]
        raw[i] = box.tolist()
        alpha = face["smooth_previous"] if last is not None else 0.
        regions[i] = box if last is None else alpha * last + (1 - alpha) * box
        last, last_i = regions[i], i
        track_ids[i], status[i] = track, "detected"
    hits = np.flatnonzero(track_ids >= 0)
    for a, b in zip(hits, hits[1:]):
        if not (0 < b - a - 1 <= face["max_gap"] and track_ids[a] == track_ids[b] and fps
                and (indices[b] - indices[a]) / fps <= face["max_gap_seconds"]):
            continue
        if not np.isfinite(match_quality(np.array(raw[a]), np.array([raw[b]]), w / h, face)[0]):
            continue
        for j in range(a + 1, b):
            t = (indices[j] - indices[a]) / (indices[b] - indices[a])
            regions[j] = (1 - t) * regions[a] + t * regions[b]
            status[j] = "interpolated"
    return raw, regions, status


def square_crop(frame, region, size, expansion):
    h, w = frame.shape[:2]
    if region is None:
        cx, cy, side = w / 2, h / 2, min(w, h)
    else:
        x1, y1, x2, y2 = region * [w, h, w, h]
        cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
        side = max(x2 - x1, y2 - y1) * (1 + 2 * expansion)
    side = int(np.clip(round(side), 1, min(w, h)))
    x = int(np.clip(round(cx - side / 2), 0, w - side))
    y = int(np.clip(round(cy - side / 2), 0, h - side))
    face = frame[y:y + side, x:x + side]
    interpolation = cv2.INTER_AREA if side >= size else cv2.INTER_LINEAR
    face = cv2.resize(face, (size, size), interpolation=interpolation)
    return cv2.cvtColor(face, cv2.COLOR_BGR2RGB), [x, y, x + side, y + side]


def crop_clips(frames, indices, count, fps, detections, spec, face):
    raw, regions, status = select_track(frames, detections, indices, fps, face)
    crops, bounds = zip(*(square_crop(f, r, spec["size"], face["expansion"]) for f, r in zip(frames, regions)))
    accepted = all("detected" in status[i:i + spec["frames"]] for i in range(0, len(status), spec["frames"]))
    info = dict(frames=indices, frame_count=count, fps=fps, any_face=[bool(len(d)) for d in detections],
                selected_xyxy=raw, crop_pixels=bounds, status=status, accepted=accepted,
                rejected_clips=sum("detected" not in status[i:i + spec["frames"]] for i in range(0, len(status), spec["frames"])),
                reason="" if accepted else "clip without tracked face")
    return np.stack(crops).reshape(spec["clips"], spec["frames"], spec["size"], spec["size"], 3), info


def load_classifier(root, config_path):
    meta = read_json(config_path)
    classifier = keras.models.load_model(Path(root) / meta["model"], compile=False)
    detector = open_face_detector(Path(root) / meta["detector"], meta["preprocessing"]["face"])
    return classifier, detector, meta


def predict_video(classifier, face_handle, bundle, video_path):
    pre = bundle["preprocessing"]
    frames, indices, count, fps = decode_video(video_path, pre["sampling"])
    boxes = detect_faces(frames, face_handle, pre["face"])
    clips, info = crop_clips(frames, indices, count, fps, boxes, pre["sampling"], pre["face"])
    if not info["accepted"]:
        raise ClipUnavailable(info["reason"])
    scores = np.asarray(classifier(clips, training=False)).ravel()
    score = float(np.mean(scores, dtype=np.float64))
    label = int(score >= bundle["threshold"])
    return dict(p_fake=score, label=label, predicted_class=bundle["class_names"][label],
                threshold=bundle["threshold"])
