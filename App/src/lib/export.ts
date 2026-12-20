import type { VideoQueueItem } from '@/types/detection';
import { formatResolution } from './format';

const FILE_PREFIX = 'deeptrace-results';

const CSV_COLUMNS = [
  'filename',
  'status',
  'model',
  'verdict',
  'label',
  'confidence_percent',
  'fake_probability_percent',
  'duration_sec',
  'resolution',
  'size_bytes',
  'processing_ms',
  'error',
] as const;

const timestampSlug = (): string => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsv(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function exportResultsAsJson(items: VideoQueueItem[]): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    count: items.length,
    results: items.map((item) => ({
      filename: item.name,
      sizeBytes: item.size,
      durationSec: item.durationSec,
      resolution: formatResolution(item.width, item.height),
      status: item.status,
      verdict: item.result?.verdict ?? null,
      label: item.result?.rawLabel ?? null,
      confidencePercent: item.result?.confidencePercent ?? null,
      fakeProbabilityPercent: item.result?.fakeProbabilityPercent ?? null,
      processingMs: item.result?.processingMs ?? null,
      modelName: item.result?.modelName ?? null,
      error: item.error,
      rawResponse: item.result?.rawPayload ?? null,
    })),
  };

  download(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    `${FILE_PREFIX}-${timestampSlug()}.json`
  );
}

export function exportResultsAsCsv(items: VideoQueueItem[]): void {
  const rows = items.map((item) =>
    [
      item.name,
      item.status,
      item.result?.modelName,
      item.result?.verdict,
      item.result?.rawLabel,
      item.result?.confidencePercent,
      item.result?.fakeProbabilityPercent,
      item.durationSec !== null ? item.durationSec.toFixed(2) : '',
      formatResolution(item.width, item.height),
      item.size,
      item.result?.processingMs,
      item.error,
    ]
      .map(escapeCsv)
      .join(',')
  );

  download(
    new Blob([[CSV_COLUMNS.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' }),
    `${FILE_PREFIX}-${timestampSlug()}.csv`
  );
}
