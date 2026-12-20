import { SUPPORTED_VIDEO_EXTENSIONS } from '@/config/defaults';
import type { VideoMetadata, VideoQueueItem } from '@/types/detection';

const METADATA_TIMEOUT_MS = 4500;
const THUMBNAIL_WIDTH = 160;
const THUMBNAIL_MIN_HEIGHT = 90;
const THUMBNAIL_QUALITY = 0.72;
const SEEK_FRACTION = 0.15;
const SEEK_MAX_SEC = 1;
const MIN_SEEKABLE_DURATION_SEC = 0.6;

const supportedExtensions: ReadonlySet<string> = new Set(SUPPORTED_VIDEO_EXTENSIONS);

const extensionOf = (filename: string): string => filename.split('.').pop()?.toLowerCase() ?? '';

export function getFileExtension(filename: string): string {
  if (!filename.includes('.')) return 'VIDEO';
  return extensionOf(filename).toUpperCase().slice(0, 6);
}

export function isSupportedVideoFile(file: File): boolean {
  return file.size > 0 && file.size <= 100 * 1024 * 1024 && supportedExtensions.has(extensionOf(file.name));
}

export function createQueueItem(file: File): VideoQueueItem {
  return {
    id: crypto.randomUUID(),
    file,
    objectUrl: URL.createObjectURL(file),
    thumbnailUrl: null,
    name: file.name,
    size: file.size,
    extension: getFileExtension(file.name),
    mimeType: file.type,
    durationSec: null,
    width: null,
    height: null,
    metaLoaded: false,
    status: 'ready',
    progress: 0,
    result: null,
    error: null,
    startedAt: null,
    finishedAt: null,
  };
}

function drawThumbnail(video: HTMLVideoElement): string | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = THUMBNAIL_WIDTH;
    canvas.height = Math.max(
      THUMBNAIL_MIN_HEIGHT,
      Math.round((video.videoHeight / video.videoWidth) * THUMBNAIL_WIDTH)
    );
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', THUMBNAIL_QUALITY);
  } catch {
    return null;
  }
}

export function extractVideoMetadata(objectUrl: string): Promise<VideoMetadata> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    let settled = false;
    let timer = 0;

    const snapshot = (thumbnailUrl: string | null = null): VideoMetadata => ({
      durationSec: Number.isFinite(video.duration) ? video.duration : null,
      width: video.videoWidth || null,
      height: video.videoHeight || null,
      thumbnailUrl,
    });

    const finish = (meta: VideoMetadata) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onseeked = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
      resolve(meta);
    };

    const captureFrame = () => {
      if (!video.videoWidth || !video.videoHeight) {
        finish(snapshot());
        return;
      }
      finish(snapshot(drawThumbnail(video)));
    };

    timer = window.setTimeout(() => finish(snapshot()), METADATA_TIMEOUT_MS);

    video.onloadedmetadata = () => {
      const seekable = Number.isFinite(video.duration) && video.duration > MIN_SEEKABLE_DURATION_SEC;
      if (!seekable) {
        captureFrame();
        return;
      }
      try {
        video.currentTime = Math.min(SEEK_MAX_SEC, video.duration * SEEK_FRACTION);
      } catch {
        captureFrame();
      }
    };
    video.onseeked = captureFrame;
    video.onerror = () => finish(snapshot());
    video.src = objectUrl;
  });
}
