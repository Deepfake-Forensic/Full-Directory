import { useCallback, useEffect, useRef, useState } from 'react';
import { analyzeSingleVideo } from '@/lib/analyze';
import type { PredictionModel } from '@/config/defaults';
import { isAbortError } from '@/lib/transport';
import type { DetectionResult, VideoQueueItem } from '@/types/detection';
import type { PatchItems } from './useVideoQueue';

const startedPatch = (): Partial<VideoQueueItem> => ({
  status: 'uploading',
  progress: 0,
  error: null,
  result: null,
  startedAt: Date.now(),
  finishedAt: null,
});

const completedPatch = (result: DetectionResult): Partial<VideoQueueItem> => ({
  status: 'completed',
  progress: 100,
  result,
  error: null,
  finishedAt: Date.now(),
});

const failedPatch = (error: unknown, fallback: string): Partial<VideoQueueItem> => {
  const aborted = isAbortError(error);
  return {
    status: aborted ? 'cancelled' : 'failed',
    progress: 0,
    error: aborted ? null : error instanceof Error ? error.message : fallback,
    finishedAt: Date.now(),
  };
};

const cancelledPatch = (): Partial<VideoQueueItem> => ({
  status: 'cancelled',
  progress: 0,
  error: null,
  finishedAt: Date.now(),
});

export function useAnalysis(patchItems: PatchItems, model: PredictionModel) {
  const [isRunning, setIsRunning] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const runPool = useCallback(
    async (targets: VideoQueueItem[], signal: AbortSignal) => {
      const started = new Set<string>();
      let cursor = 0;

      const worker = async () => {
        while (cursor < targets.length && !signal.aborted) {
          const item = targets[cursor];
          cursor += 1;
          started.add(item.id);
          const scope = new Set([item.id]);

          patchItems(scope, startedPatch());
          try {
            const result = await analyzeSingleVideo(item, model, signal, (progress, status) =>
              patchItems(scope, { progress, status })
            );
            patchItems(scope, completedPatch(result));
          } catch (error) {
            patchItems(scope, failedPatch(error, 'Request failed.'));
          }
        }
      };

      const workerCount = Math.min(2, targets.length);
      await Promise.all(Array.from({ length: workerCount }, worker));

      const unstarted = targets.filter((item) => !started.has(item.id));
      if (unstarted.length > 0) {
        patchItems(new Set(unstarted.map((item) => item.id)), cancelledPatch());
      }
    },
    [model, patchItems]
  );

  const run = useCallback(
    async (targets: VideoQueueItem[]) => {
      if (targets.length === 0 || controllerRef.current) return;

      const controller = new AbortController();
      controllerRef.current = controller;
      setIsRunning(true);

      try {
        await runPool(targets, controller.signal);
      } finally {
        controllerRef.current = null;
        setIsRunning(false);
      }
    },
    [runPool]
  );

  const stop = useCallback(() => controllerRef.current?.abort(), []);

  return { isRunning, run, stop };
}
