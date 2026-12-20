export type VideoQueueStatus =
  | 'ready'
  | 'uploading'
  | 'analyzing'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type UploadPhase = 'uploading' | 'analyzing';

export type SamplingPreset = 'fast' | 'balanced' | 'thorough';
export type RequestMode = 'single' | 'batch';
export interface ApiConfig {
  endpoint: string;
  method: 'POST';
  mode: RequestMode;
  fileFieldName: string;
  batchFieldName: string;
  authHeaderName: string;
  authToken: string;
  concurrency: number;
  sampling: SamplingPreset;
  threshold: number;
  includeMetadataFields: boolean;
}

export type VerdictLabel = 'authentic' | 'deepfake' | 'uncertain' | 'unknown';

export type QueueFilter = 'all' | 'ready' | 'completed' | 'flagged' | 'failed';

export interface FrameScore {
  timestampSec?: number;
  frame?: number;
  score: number;
}

export interface DetectionResult {
  verdict: VerdictLabel;
  rawLabel: string;
  threshold: number;
  confidencePercent: number | null;
  fakeProbabilityPercent: number | null;
  processingMs: number | null;
  modelName: string | null;
  frameScores: FrameScore[];
  rawPayload: unknown;
}

export interface VideoMetadata {
  durationSec: number | null;
  width: number | null;
  height: number | null;
  thumbnailUrl: string | null;
}

export interface VideoQueueItem extends VideoMetadata {
  id: string;
  file: File;
  objectUrl: string;
  name: string;
  size: number;
  extension: string;
  mimeType: string;
  metaLoaded: boolean;
  status: VideoQueueStatus;
  progress: number;
  result: DetectionResult | null;
  error: string | null;
  startedAt: number | null;
  finishedAt: number | null;
}
