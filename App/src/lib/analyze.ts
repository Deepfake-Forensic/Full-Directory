import { predictionEndpoint, READY_ENDPOINT, type PredictionModel } from '@/config/defaults';
import type { VideoQueueItem } from '@/types/detection';
import { normalizeDetectionResponse } from './normalize';
import { postMultipart, type ProgressHandler } from './transport';

export async function checkReadiness() {
  const response = await fetch(READY_ENDPOINT, { signal: AbortSignal.timeout(15000) });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.status !== 'ready') {
    throw new Error(payload?.detail || 'The inference service is unavailable.');
  }
}

export async function analyzeSingleVideo(item: VideoQueueItem, model: PredictionModel, signal: AbortSignal, onProgress: ProgressHandler) {
  const body = new FormData();
  body.append('video', item.file, item.name);
  const payload = await postMultipart({ endpoint: predictionEndpoint(model), body, signal, onProgress });
  return normalizeDetectionResponse(payload, model);
}
