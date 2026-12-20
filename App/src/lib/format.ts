const BYTE_UNITS = ['B', 'KB', 'MB', 'GB'];
const ENDPOINT_PATH_LIMIT = 24;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1);
  const value = bytes / 1024 ** exponent;
  const text = value >= 100 || exponent === 0 ? Math.round(value) : value.toFixed(1);
  return `${text} ${BYTE_UNITS[exponent]}`;
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '-';
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`;
}

export function formatLatency(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatResolution(width: number | null, height: number | null): string | null {
  return width && height ? `${width}\u00d7${height}` : null;
}

export function formatEndpoint(endpoint: string): string {
  const trimmed = endpoint.trim();
  if (!trimmed) return 'No API endpoint set';
  if (trimmed.startsWith('/')) return `POST ${trimmed}`;
  try {
    const { host, pathname } = new URL(trimmed);
    const path =
      pathname.length > ENDPOINT_PATH_LIMIT
        ? `${pathname.slice(0, ENDPOINT_PATH_LIMIT)}\u2026`
        : pathname;
    return `${host}${path === '/' ? '' : path}`;
  } catch {
    return trimmed;
  }
}

export function formatRejectedFiles(names: string[]): string {
  const shown = names.slice(0, 3).join(', ');
  const more = names.length > 3 ? '\u2026' : '';
  const plural = names.length > 1 ? 's' : '';
  return `Choose a supported, nonempty video up to 100 MiB. Skipped ${names.length} invalid file${plural}: ${shown}${more}.`;
}
