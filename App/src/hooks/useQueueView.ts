import { useCallback, useMemo, useState } from 'react';
import { countItems, FILTER_PREDICATES } from '@/lib/queue';
import type { QueueFilter, VideoQueueItem } from '@/types/detection';

export function useQueueView(items: VideoQueueItem[]) {
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => countItems(items), [items]);

  const visibleItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matchesFilter = FILTER_PREDICATES[filter];
    return items.filter(
      (item) => matchesFilter(item) && (!needle || item.name.toLowerCase().includes(needle))
    );
  }, [items, filter, query]);

  const reset = useCallback(() => {
    setFilter('all');
    setQuery('');
  }, []);

  return { filter, setFilter, query, setQuery, counts, visibleItems, reset };
}
