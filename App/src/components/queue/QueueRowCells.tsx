import type { ReactNode } from 'react';
import { AlertCircle, ChevronDown, ChevronUp, Film, Play, RotateCw, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatBytes, formatDuration, formatLatency, formatResolution } from '@/lib/format';
import { isActive } from '@/lib/queue';
import type { DetectionResult, VideoQueueItem } from '@/types/detection';
import { Button } from '../ui/Button';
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
    <div className="flex min-w-0 items-center gap-4">
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Preview ${item.name}`}
        className="group relative flex h-14 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-rule bg-bench"
      >
        {item.thumbnailUrl ? (
          <img src={item.thumbnailUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Film className="h-5 w-5 text-ink-faint" aria-hidden="true" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-transparent transition-colors group-hover:bg-bench/70">
          <Play
            className="h-4 w-4 text-white opacity-0 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onToggle}
          title={item.name}
          className="block max-w-full cursor-pointer truncate text-left text-sm font-semibold hover:underline"
        >
          {item.name}
        </button>
        <p className="mt-1 flex flex-wrap gap-x-3.5 text-meta text-ink-soft tabular-nums">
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
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-rule">
      <div
        className={pulsing ? 'h-full w-full animate-pulse bg-marker' : 'h-full bg-marker transition-[width] duration-150'}
        style={pulsing ? undefined : { width: `${percent}%` }}
      />
    </div>
  );
}

function Chip({ className, children, title }: { className: string; children: ReactNode; title?: string }) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-meta font-medium',
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusCell({ item }: { item: VideoQueueItem }) {
  switch (item.status) {
    case 'uploading':
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-meta">
            <span className="font-semibold text-marker">Uploading</span>
            <span className="text-ink-soft tabular-nums">{item.progress}%</span>
          </div>
          <ProgressBar percent={item.progress} />
        </div>
      );
    case 'analyzing':
      return (
        <div className="space-y-2">
          <span className="block text-meta font-semibold text-marker">Waiting for model</span>
          <ProgressBar percent={100} pulsing />
        </div>
      );
    case 'completed':
      return (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Chip className="bg-raised text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            Complete
          </Chip>
          {item.result?.processingMs != null && (
            <span className="text-meta text-ink-soft tabular-nums">
              {formatLatency(item.result.processingMs)}
            </span>
          )}
        </div>
      );
    case 'failed':
      return (
        <Chip className="bg-flagged/10 text-flagged" title={item.error ?? 'Request failed'}>
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Failed
        </Chip>
      );
    case 'cancelled':
      return (
        <Chip className="bg-raised text-ink-faint">
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
          Cancelled
        </Chip>
      );
    default:
      return (
        <Chip className="bg-raised text-ink-soft">
          <span className="h-1.5 w-1.5 rounded-full border border-current" aria-hidden="true" />
          Ready to send
        </Chip>
      );
  }
}

export function VerdictCell({ result }: { result: DetectionResult | null }) {
  if (!result) return <span className="text-meta text-ink-faint">No result yet</span>;

  const style = VERDICT_STYLES[result.verdict];
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <span
        className={cn(
          'inline-flex max-w-full items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm font-semibold',
          style.badge
        )}
      >
        <style.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">{verdictText(result.rawLabel, result.verdict)}</span>
      </span>
      {result.confidencePercent !== null && (
        <span className="text-meta text-ink-soft tabular-nums">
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
    <div className="flex items-center gap-1 border-t border-rule/60 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
      {item.status === 'ready' && (
        <Button
          variant="accent"
          size="sm"
          icon={Play}
          aria-label={`Analyze ${item.name}`}
          disabled={isBusy}
          onClick={onAnalyze}
          className="mr-1"
        >
          Analyze
        </Button>
      )}
      {canRetry && (
        <Button
          variant="accent"
          size="sm"
          icon={RotateCw}
          aria-label={`Retry ${item.name}`}
          disabled={isBusy}
          onClick={onAnalyze}
          className="mr-1"
        >
          Retry
        </Button>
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
