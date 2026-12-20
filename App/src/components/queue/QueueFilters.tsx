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
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-3">
      <div
        role="group"
        aria-label="Filter queue"
        className="-mx-1 flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-bench p-1 sm:mx-0 sm:inline-flex"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={filter === tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={cn(
              'cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-meta font-medium transition-colors',
              filter === tab.id
                ? 'bg-ink text-bench'
                : 'text-ink-soft hover:bg-raised hover:text-ink'
            )}
          >
            {tab.label}
            <span className="ml-1.5 tabular-nums opacity-65">{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="relative w-full sm:w-auto">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Filter by filename"
          aria-label="Filter videos by filename"
          className="h-9 w-full rounded-lg border border-rule-strong bg-bench pr-3 pl-9 text-meta text-ink transition-colors placeholder:text-ink-faint hover:border-ink-faint focus:border-marker sm:w-60"
        />
      </div>
    </div>
  );
}
