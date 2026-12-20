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
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft tabular-nums">
        {summary.map((part, index) => (
          <span key={part} className={index === 0 ? 'font-medium text-ink' : undefined}>
            {part}
          </span>
        ))}
        {counts.flagged > 0 && <span className="font-medium text-flagged">{counts.flagged} flagged</span>}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {isRunning ? (
          <Button variant="danger" icon={Square} onClick={onStop}>
            Stop
          </Button>
        ) : (
          <Button variant="primary" icon={Play} disabled={counts.runnable === 0} onClick={onAnalyze}>
            {counts.runnable > 0
              ? `Analyze ${counts.runnable} ${counts.runnable === 1 ? 'video' : 'videos'}`
              : 'All analyzed'}
          </Button>
        )}
      </div>
    </div>
  );
}
