import type { DetectionResult } from '@/types/detection';

function probability(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 1;
}

export function normalizeDetectionResponse(payload: unknown): DetectionResult {
  if (!payload || typeof payload !== 'object') throw new Error('Missing prediction.');
  const { p_fake, threshold, predicted_class, label, model, confidence, architecture } = payload as Record<string, unknown>;
  if (!probability(p_fake) || !probability(threshold) || !probability(confidence) ||
      typeof model !== 'string' || !model.trim() || typeof architecture !== 'string' || !architecture.trim() ||
      label !== Number(p_fake >= threshold) || predicted_class !== (label ? 'fake' : 'authentic') ||
      Math.abs(confidence - (label ? p_fake : 1 - p_fake)) > 0.000001) {
    throw new Error('Invalid prediction response from the inference service.');
  }
  return {
    verdict: label ? 'deepfake' : 'authentic',
    rawLabel: label ? 'Fake' : 'Authentic',
    threshold,
    confidencePercent: confidence * 100,
    fakeProbabilityPercent: p_fake * 100,
    modelName: model,
    processingMs: null,
    frameScores: [],
    rawPayload: payload,
  };
}
