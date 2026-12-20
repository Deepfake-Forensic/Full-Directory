const api = import.meta.env.PUBLIC_INFERENCE_BASE;
// The Space and the local proxy both expose these model-specific routes.
const modelBase = api === '/api' ? '' : api;
export const MODELS = [
  { label: 'Dual Head', route: 'final', responseModel: 'final', architecture: 'dual' },
  { label: 'Dual Head (Baseline)', route: 'dual-appearance-motion', responseModel: 'Dual Appearance and Motion', architecture: 'dual' },
  { label: 'Spatial Head (Baseline)', route: 'spatial-pooling', responseModel: 'Spatial Pooling', architecture: 'spatial' },
  { label: 'GRU Head (Baseline)', route: 'ordered-gru', responseModel: 'Ordered GRU', architecture: 'gru' },
] as const;
export type PredictionModel = (typeof MODELS)[number];

export function predictionEndpoint(model: PredictionModel) {
  return `${modelBase}/api/predict/${model.route}`;
}
export const READY_ENDPOINT = `${api}/ready`;
export const HEALTH_ENDPOINT = `${api}/health`;

export const SUPPORTED_VIDEO_EXTENSIONS = [
  'mp4',
  'webm',
  'mov',
  'mkv',
  'avi',
  'm4v',
  'ogg',
  'ogv',
  'mpeg',
  'mpg',
  '3gp',
] as const;

export const VIDEO_ACCEPT_ATTRIBUTE = [
  ...SUPPORTED_VIDEO_EXTENSIONS.map((ext) => `.${ext}`),
].join(',');

import type { ApiConfig, SamplingPreset } from '@/types/detection';

// Defaults retained for the standalone endpoint settings components.
export const DEFAULT_API_CONFIG: ApiConfig = {
  endpoint: '', method: 'POST', mode: 'single', fileFieldName: 'video',
  batchFieldName: 'files', authHeaderName: 'Authorization', authToken: '',
  concurrency: 2, sampling: 'balanced', threshold: 0.5, includeMetadataFields: false,
};
export const SAMPLING_OPTIONS: ReadonlyArray<{value: SamplingPreset; name: string; rate: string}> = [
  {value: 'fast', name: 'Fast', rate: 'Keyframes'},
  {value: 'balanced', name: 'Balanced', rate: '1 fps'},
  {value: 'thorough', name: 'Thorough', rate: '3 fps'},
];
export const CONCURRENCY_RANGE = { min: 1, max: 4 };
export const THRESHOLD_RANGE = { min: 0.1, max: 0.9, step: 0.05 };
