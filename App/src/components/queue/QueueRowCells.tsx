import { AlertCircle, ChevronDown, ChevronUp, Film, Play, RotateCw, X } from 'lucide-react';
import { formatBytes, formatDuration, formatLatency, formatResolution } from '@/lib/format';
import { isActive } from '@/lib/queue';
import type { DetectionResult, VideoQueueItem } from '@/types/detection';
import { IconButton } from '../ui/IconButton';
import { VERDICT_STYLES, verdictText } from './verdict';

export function VideoCell({ item, onToggle }: { item: VideoQueueItem; onToggle: () => void }) {
  const meta = [
    item.extension,
    formatBytes(item.size),
    ...(item.metaLoaded
      ? [formatDuration(item.durationSec), formatResolution(item.width, item.height)]
      : []),
  ].filter(Boolean);

  return (
    <div className="flex min-w-0 items-center gap-3.5">
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Preview ${item.name}`}
        className="group relative flex h-12 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-sm border border-rule bg-bench"
      >
        {item.thumbnailUrl ? (
          <img src={item.thumbnailUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Film className="h-4 w-4 text-ink-faint" aria-hidden="true" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-transparent transition-colors group-hover:bg-bench/70">
          <Play
            className="h-3.5 w-3.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onToggle}
          title={item.name}
          className="block max-w-full cursor-pointer truncate text-left text-sm font-medium hover:underline"
        >
          {item.name}
        </button>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-ink-soft tabular-nums">
          {meta.map((part) => (
            <span key={part}>{part}</span>
          ))}
        </p>
      </div>
    </div>
  );
}

function ProgressBar({ percent, pulsing = false }: { percent: number; pulsing?: boolean }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-rule">
      <div
        className={pulsing ? 'h-full w-full animate-pulse bg-marker' : 'h-full bg-marker transition-[width] duration-150'}
        style={pulsing ? undefined : { width: `${percent}%` }}
      />
    </div>
  );
}

export function StatusCell({ item }: { item: VideoQueueItem }) {
  switch (item.status) {
    case 'uploading':
      return (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Uploading</span>
            <span className="text-ink-soft tabular-nums">{item.progress}%</span>
          </div>
          <ProgressBar percent={item.progress} />
        </div>
      );
    case 'analyzing':
      return (
        <div className="space-y-1.5">
          <span className="block text-xs font-medium">Waiting for model</span>
          <ProgressBar percent={100} pulsing />
        </div>
      );
    case 'completed':
      return (
        <div className="text-xs">
          <span className="font-medium">Complete</span>
          {item.result?.processingMs != null && (
            <span className="ml-2 text-ink-soft tabular-nums">
              {formatLatency(item.result.processingMs)}
            </span>
          )}
        </div>
      );
    case 'failed':
      return (
        <div
          className="flex items-center gap-1.5 text-xs font-medium text-flagged"
          title={item.error ?? 'Request failed'}
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Failed
        </div>
      );
    case 'cancelled':
      return <span className="text-xs font-medium text-ink-soft">Cancelled</span>;
    default:
      return <span className="text-xs text-ink-soft">Ready to send</span>;
  }
}

export function VerdictCell({ result }: { result: DetectionResult | null }) {
  if (!result) return <span className="text-xs text-ink-faint sm:text-right">-</span>;

  const style = VERDICT_STYLES[result.verdict];
  return (
    <div className="flex flex-col sm:items-end">
      <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${style.text}`}>
        <style.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{verdictText(result.rawLabel, result.verdict)}</span>
      </span>
      {result.confidencePercent !== null && (
        <span className="mt-0.5 text-xs text-ink-soft tabular-nums">
          {result.confidencePercent.toFixed(1)}% confidence
        </span>
      )}
    </div>
  );
}

interface RowActionsProps {
  item: VideoQueueItem;
  isExpanded: boolean;
  isBusy: boolean;
  onToggle: () => void;
  onAnalyze: () => void;
  onRemove: () => void;
}

export function RowActions({ item, isExpanded, isBusy, onToggle, onAnalyze, onRemove }: RowActionsProps) {
  const canRetry = item.status === 'failed' || item.status === 'cancelled';

  return (
    <div className="flex items-center justify-end gap-1">
      {item.status === 'ready' && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onAnalyze}
          className="mr-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-marker/40 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Analyze
        </button>
      )}
      {canRetry && (
        <IconButton
          label={`Retry ${item.name}`}
          icon={RotateCw}
          disabled={isBusy}
          onClick={onAnalyze}
        />
      )}
      <IconButton
        label={isExpanded ? `Collapse details for ${item.name}` : `Inspect ${item.name}`}
        icon={isExpanded ? ChevronUp : ChevronDown}
        aria-expanded={isExpanded}
        onClick={onToggle}
      />
      <IconButton
        label={`Remove ${item.name}`}
        icon={X}
        tone="danger"
        disabled={isBusy || isActive(item)}
        onClick={onRemove}
      />
    </div>
  );
}
