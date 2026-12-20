import { Play, Square } from 'lucide-react';
import { formatBytes } from '@/lib/format';
import type { QueueCounts } from '@/lib/queue';
import { Button } from '../ui/Button';

interface QueueToolbarProps {
  itemCount: number;
  bytes: number;
  counts: QueueCounts;
  isRunning: boolean;
  onAnalyze: () => void;
  onStop: () => void;
}

export function QueueToolbar({
  itemCount,
  bytes,
  counts,
  isRunning,
  onAnalyze,
  onStop,
}: QueueToolbarProps) {
  const summary = [
    `${itemCount} ${itemCount === 1 ? 'video' : 'videos'}`,
    formatBytes(bytes),
    counts.completed > 0 ? `${counts.completed} complete` : null,
  ].filter(Boolean);

  return (
    <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-4 rounded-t-xl border-b border-rule bg-panel/95 px-5 py-4 backdrop-blur-md">
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-soft tabular-nums">
        {summary.map((part, index) => (
          <span key={part} className={index === 0 ? 'text-base font-semibold text-ink' : undefined}>
            {part}
          </span>
        ))}
        {counts.flagged > 0 && (
          <span className="rounded-full bg-flagged/10 px-2.5 py-0.5 text-meta font-semibold text-flagged">
            {counts.flagged} flagged
          </span>
        )}
      </p>

      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        {isRunning ? (
          <Button variant="danger" size="lg" icon={Square} onClick={onStop} className="w-full sm:w-auto">
            Stop
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            icon={Play}
            disabled={counts.runnable === 0}
            onClick={onAnalyze}
            className="w-full sm:w-auto"
          >
            {counts.runnable > 0
              ? `Analyze ${counts.runnable} ${counts.runnable === 1 ? 'video' : 'videos'}`
              : 'All analyzed'}
          </Button>
        )}
      </div>
    </div>
  );
}
