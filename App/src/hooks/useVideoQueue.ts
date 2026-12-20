import { useCallback, useEffect, useRef, useState } from 'react';
import { createQueueItem, extractVideoMetadata, isSupportedVideoFile } from '@/lib/video';
import type { VideoQueueItem } from '@/types/detection';

export type ItemPatch = Partial<VideoQueueItem> | ((item: VideoQueueItem) => Partial<VideoQueueItem>);
export type PatchItems = (ids: ReadonlySet<string>, patch: ItemPatch) => void;

export function useVideoQueue() {
  const [items, setItems] = useState<VideoQueueItem[]>([]);
  const objectUrls = useRef(new Map<string, string>());

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const patchItems: PatchItems = useCallback((ids, patch) => {
    setItems((previous) =>
      previous.map((item) =>
        ids.has(item.id)
          ? { ...item, ...(typeof patch === 'function' ? patch(item) : patch) }
          : item
      )
    );
  }, []);

  const addFiles = useCallback(
    (files: File[]): string[] => {
      const accepted = files.filter(isSupportedVideoFile);
      const rejected = files.filter((file) => !isSupportedVideoFile(file)).map((file) => file.name);
      const created = accepted.map(createQueueItem);

      created.forEach((item) => objectUrls.current.set(item.id, item.objectUrl));
      if (created.length > 0) setItems((previous) => [...previous, ...created]);

      created.forEach((item) => {
        void extractVideoMetadata(item.objectUrl).then((meta) =>
          patchItems(new Set([item.id]), { ...meta, metaLoaded: true })
        );
      });

      return rejected;
    },
    [patchItems]
  );

  const revoke = useCallback((id: string) => {
    const url = objectUrls.current.get(id);
    if (url) URL.revokeObjectURL(url);
    objectUrls.current.delete(id);
  }, []);

  const removeItem = useCallback(
    (id: string) => {
      revoke(id);
      setItems((previous) => previous.filter((item) => item.id !== id));
    },
    [revoke]
  );

  const clearItems = useCallback(() => {
    Array.from(objectUrls.current.keys()).forEach(revoke);
    setItems([]);
  }, [revoke]);

  return { items, addFiles, removeItem, clearItems, patchItems };
}
