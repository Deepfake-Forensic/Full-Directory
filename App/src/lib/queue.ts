import type { QueueFilter, VideoQueueItem } from '@/types/detection';

export interface QueueCounts {
  ready: number;
  completed: number;
  flagged: number;
  failed: number;
  runnable: number;
}

export const isFailed = (item: VideoQueueItem): boolean =>
  item.status === 'failed' || item.status === 'cancelled';

export const isFlagged = (item: VideoQueueItem): boolean =>
  item.result?.verdict === 'deepfake' || item.result?.verdict === 'uncertain';

export const isRunnable = (item: VideoQueueItem): boolean =>
  item.status === 'ready' || isFailed(item);

export const isActive = (item: VideoQueueItem): boolean =>
  item.status === 'uploading' || item.status === 'analyzing';

export const FILTER_PREDICATES: Record<QueueFilter, (item: VideoQueueItem) => boolean> = {
  all: () => true,
  ready: (item) => item.status === 'ready',
  completed: (item) => item.status === 'completed',
  flagged: isFlagged,
  failed: isFailed,
};

export function countItems(items: VideoQueueItem[]): QueueCounts {
  const counts: QueueCounts = { ready: 0, completed: 0, flagged: 0, failed: 0, runnable: 0 };
  for (const item of items) {
    if (item.status === 'ready') counts.ready += 1;
    if (item.status === 'completed') counts.completed += 1;
    if (isFlagged(item)) counts.flagged += 1;
    if (isFailed(item)) counts.failed += 1;
    if (isRunnable(item)) counts.runnable += 1;
  }
  return counts;
}

export const totalBytes = (items: VideoQueueItem[]): number =>
  items.reduce((sum, item) => sum + item.size, 0);
