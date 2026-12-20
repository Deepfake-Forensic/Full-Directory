import { useState } from 'react';
import { SearchX } from 'lucide-react';
import { useQueueView } from '@/hooks/useQueueView';
import { cn } from '@/lib/cn';
import { exportResultsAsCsv, exportResultsAsJson } from '@/lib/export';
import { totalBytes } from '@/lib/queue';
import type { VideoQueueItem } from '@/types/detection';
import { Button } from '../ui/Button';
import { QueueFilters } from './QueueFilters';
import { QueueFooter } from './QueueFooter';
import { QueueRow } from './QueueRow';
import { QueueToolbar } from './QueueToolbar';
import { ROW_GRID } from './verdict';

interface QueuePanelProps {
  items: VideoQueueItem[];
  isRunning: boolean;
  onAnalyzeAll: () => void;
  onAnalyzeOne: (id: string) => void;
  onRetryFailed: () => void;
  onStop: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function QueuePanel({
  items,
  isRunning,
  onAnalyzeAll,
  onAnalyzeOne,
  onRetryFailed,
  onStop,
  onRemove,
  onClear,
}: QueuePanelProps) {
  const view = useQueueView(items);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggle = (id: string) => setExpandedId((current) => (current === id ? null : id));

  const remove = (id: string) => {
    onRemove(id);
    setExpandedId((current) => (current === id ? null : current));
  };

  const clear = () => {
    onClear();
    view.reset();
    setExpandedId(null);
  };

  return (
    <section aria-label="Video queue" className="rounded-xl border border-rule bg-panel">
      <QueueToolbar
        itemCount={items.length}
        bytes={totalBytes(items)}
        counts={view.counts}
        isRunning={isRunning}
        onAnalyze={onAnalyzeAll}
        onStop={onStop}
      />

      <QueueFilters
        filter={view.filter}
        query={view.query}
        total={items.length}
        counts={view.counts}
        onFilterChange={view.setFilter}
        onQueryChange={view.setQuery}
      />

      <div
        className={cn(
          'hidden grid-cols-1 gap-4 border-b border-rule bg-bench/40 px-5 py-2.5 text-meta font-medium text-ink-soft lg:grid',
          ROW_GRID
        )}
      >
        <span>Video</span>
        <span>Status</span>
        <span>Result</span>
        <span className="text-right">Actions</span>
      </div>

      {view.visibleItems.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-5 py-14 text-center text-sm text-ink-soft">
          <SearchX className="h-7 w-7 text-ink-faint" aria-hidden="true" />
          <p>No videos match this filter.</p>
          <Button size="sm" onClick={view.reset}>
            Clear filters
          </Button>
        </div>
      ) : (
        view.visibleItems.map((item) => (
          <QueueRow
            key={item.id}
            item={item}
            isExpanded={expandedId === item.id}
            isBusy={isRunning}
            onToggle={toggle}
            onAnalyze={onAnalyzeOne}
            onRemove={remove}
          />
        ))
      )}

      <QueueFooter
        counts={view.counts}
        isRunning={isRunning}
        onClear={clear}
        onRetryFailed={onRetryFailed}
        onExportCsv={() => exportResultsAsCsv(items)}
        onExportJson={() => exportResultsAsJson(items)}
      />
    </section>
  );
}
