import type { ApiConfig, SamplingPreset } from '@/types/detection';
import { CONCURRENCY_RANGE, DEFAULT_API_CONFIG, SAMPLING_OPTIONS } from './defaults';

const STORAGE_KEY = 'deeptrace_api_config_v1';

const nonEmptyString = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const numberInRange = (
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number =>
  typeof value === 'number' && value >= min && value <= max ? value : fallback;

const isSamplingPreset = (value: unknown): value is SamplingPreset =>
  SAMPLING_OPTIONS.some((option) => option.value === value);

export function sanitizeApiConfig(config: ApiConfig): Omit<ApiConfig, 'authToken' | 'method'> {
  return {
    endpoint: config.endpoint.trim(),
    mode: config.mode,
    fileFieldName: nonEmptyString(config.fileFieldName, DEFAULT_API_CONFIG.fileFieldName),
    batchFieldName: nonEmptyString(config.batchFieldName, DEFAULT_API_CONFIG.batchFieldName),
    authHeaderName: nonEmptyString(config.authHeaderName, DEFAULT_API_CONFIG.authHeaderName),
    concurrency: config.concurrency,
    sampling: config.sampling,
    threshold: config.threshold,
    includeMetadataFields: config.includeMetadataFields,
  };
}

export function loadSavedApiConfig(): ApiConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_API_CONFIG };
    const saved = JSON.parse(raw) as Partial<ApiConfig>;

    return {
      ...DEFAULT_API_CONFIG,
      endpoint: typeof saved.endpoint === 'string' ? saved.endpoint : DEFAULT_API_CONFIG.endpoint,
      mode: saved.mode === 'batch' ? 'batch' : 'single',
      fileFieldName: nonEmptyString(saved.fileFieldName, DEFAULT_API_CONFIG.fileFieldName),
      batchFieldName: nonEmptyString(saved.batchFieldName, DEFAULT_API_CONFIG.batchFieldName),
      authHeaderName: nonEmptyString(saved.authHeaderName, DEFAULT_API_CONFIG.authHeaderName),
      concurrency: Math.round(
        numberInRange(
          saved.concurrency,
          CONCURRENCY_RANGE.min,
          CONCURRENCY_RANGE.max,
          DEFAULT_API_CONFIG.concurrency
        )
      ),
      sampling: isSamplingPreset(saved.sampling) ? saved.sampling : DEFAULT_API_CONFIG.sampling,
      threshold: numberInRange(saved.threshold, 0.05, 0.95, DEFAULT_API_CONFIG.threshold),
      includeMetadataFields:
        typeof saved.includeMetadataFields === 'boolean'
          ? saved.includeMetadataFields
          : DEFAULT_API_CONFIG.includeMetadataFields,
    };
  } catch {
    return { ...DEFAULT_API_CONFIG };
  }
}

export function saveApiConfig(config: ApiConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeApiConfig(config)));
  } catch {
    return;
  }
}

export function clearSavedApiConfig(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
