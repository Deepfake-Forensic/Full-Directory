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
          'grid grid-cols-2 items-center gap-x-4 gap-y-3 px-5 py-4 transition-colors lg:py-3.5',
          ROW_GRID,
          isExpanded
            ? 'bg-raised/40 shadow-[inset_3px_0_0_var(--color-marker)]'
            : 'hover:bg-raised/25'
        )}
      >
        <div className="col-span-2 min-w-0 lg:col-span-1">
          <VideoCell item={item} onToggle={() => onToggle(item.id)} />
        </div>
        <div className="min-w-0">
          <StatusCell item={item} />
        </div>
        <div className="min-w-0">
          <VerdictCell result={item.result} />
        </div>
        <div className="col-span-2 lg:col-span-1">
          <RowActions
            item={item}
            isExpanded={isExpanded}
            isBusy={isBusy}
            onToggle={() => onToggle(item.id)}
            onAnalyze={() => onAnalyze(item.id)}
            onRemove={() => onRemove(item.id)}
          />
        </div>
      </div>
      {isExpanded && <Inspector item={item} />}
    </div>
  );
}
