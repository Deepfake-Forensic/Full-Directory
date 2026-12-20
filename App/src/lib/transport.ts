import type { UploadPhase } from '@/types/detection';
import type { ApiConfig } from '@/types/detection';

export function buildAuthHeader(config: ApiConfig): Record<string, string> {
  const name = config.authHeaderName.trim();
  const token = config.authToken.trim();
  return name && token ? { [name]: token } : {};
}

export type ProgressHandler = (percent: number, phase: UploadPhase) => void;

interface MultipartRequest {
  endpoint: string;
  body: FormData;
  signal: AbortSignal;
  onProgress: ProgressHandler;
}

const ERROR_BODY_LIMIT = 220;
const MAX_UPLOAD_PERCENT_BEFORE_COMPLETE = 99;

export const createAbortError = (): DOMException =>
  new DOMException('Request aborted', 'AbortError');

export const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError';

function describeHttpFailure(xhr: XMLHttpRequest): string {
  const base = `HTTP ${xhr.status} ${xhr.statusText || 'Error'}`.trim();
  const body = xhr.responseText || '';
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    const detail = parsed.error ?? parsed.detail ?? parsed.message;
    if (typeof detail === 'string' && detail.trim()) return `${base}: ${detail.trim()}`;
  } catch {
    if (body.trim() && body.length < ERROR_BODY_LIMIT) return `${base}: ${body.trim()}`;
  }
  return base;
}

export function postMultipart({
  endpoint,
  body,
  signal,
  onProgress,
}: MultipartRequest): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.timeout = 300000;

    const abort = () => xhr.abort();
    signal.addEventListener('abort', abort, { once: true });
    const detach = () => signal.removeEventListener('abort', abort);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || event.total <= 0) return;
      const percent = Math.round((event.loaded / event.total) * 100);
      onProgress(Math.min(MAX_UPLOAD_PERCENT_BEFORE_COMPLETE, percent), 'uploading');
    };

    xhr.upload.onload = () => onProgress(100, 'analyzing');

    xhr.onload = () => {
      detach();
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(describeHttpFailure(xhr)));
        return;
      }
      const text = xhr.responseText || '';
      if (!text.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('Endpoint returned a non-JSON response.'));
      }
    };

    xhr.ontimeout = () => {
      detach();
      reject(new Error("Prediction timed out after five minutes."));
    };

    xhr.onerror = () => {
      detach();
      reject(
        new Error(
          'Connection lost. Check the App connection and retry this video.'
        )
      );
    };

    xhr.onabort = () => {
      detach();
      reject(createAbortError());
    };

    xhr.send(body);
  });
}
