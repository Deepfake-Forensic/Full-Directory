import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { QueueCounts } from '@/lib/queue';
import type { QueueFilter } from '@/types/detection';

interface QueueFiltersProps {
  filter: QueueFilter;
  query: string;
  total: number;
  counts: QueueCounts;
  onFilterChange: (filter: QueueFilter) => void;
  onQueryChange: (query: string) => void;
}

export function QueueFilters({
  filter,
  query,
  total,
  counts,
  onFilterChange,
  onQueryChange,
}: QueueFiltersProps) {
  const tabs: Array<{ id: QueueFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: total },
    { id: 'ready', label: 'Ready', count: counts.ready },
    { id: 'completed', label: 'Complete', count: counts.completed },
    { id: 'flagged', label: 'Flagged', count: counts.flagged },
    { id: 'failed', label: 'Failed', count: counts.failed },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-2.5">
      <div role="group" aria-label="Filter queue" className="flex flex-wrap items-center gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={filter === tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={cn(
              'cursor-pointer whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium tabular-nums transition-colors',
              filter === tab.id ? 'bg-ink text-panel' : 'text-ink-soft hover:bg-rule/50 hover:text-ink'
            )}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Filter by filename"
          aria-label="Filter videos by filename"
          className="h-8 w-48 rounded border border-rule-strong bg-panel pr-3 pl-8 text-xs placeholder:text-ink-faint focus:border-ink"
        />
      </div>
    </div>
  );
}
