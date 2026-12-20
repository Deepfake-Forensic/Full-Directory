import { cn } from '@/lib/cn';
import type { VideoQueueItem } from '@/types/detection';
import { Inspector } from './Inspector';
import { RowActions, StatusCell, VerdictCell, VideoCell } from './QueueRowCells';
import { ROW_GRID } from './verdict';

interface QueueRowProps {
  item: VideoQueueItem;
  isExpanded: boolean;
  isBusy: boolean;
  onToggle: (id: string) => void;
  onAnalyze: (id: string) => void;
  onRemove: (id: string) => void;
}

export function QueueRow({
  item,
  isExpanded,
  isBusy,
  onToggle,
  onAnalyze,
  onRemove,
}: QueueRowProps) {
  return (
    <div className="border-b border-rule last:border-b-0">
      <div
        className={cn(
          'grid grid-cols-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-bench/50',
          ROW_GRID
        )}
      >
        <VideoCell item={item} onToggle={() => onToggle(item.id)} />
        <StatusCell item={item} />
        <VerdictCell result={item.result} />
        <RowActions
          item={item}
          isExpanded={isExpanded}
          isBusy={isBusy}
          onToggle={() => onToggle(item.id)}
          onAnalyze={() => onAnalyze(item.id)}
          onRemove={() => onRemove(item.id)}
        />
      </div>
      {isExpanded && <Inspector item={item} />}
    </div>
  );
}
