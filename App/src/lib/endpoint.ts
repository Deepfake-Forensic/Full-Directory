import type { ApiConfig } from '@/types/detection';
import { buildAuthHeader } from './transport';

export interface EndpointTestResult {
  ok: boolean;
  message: string;
}

const TEST_TIMEOUT_MS = 8000;

export function isValidEndpointUrl(endpoint: string): boolean {
  const trimmed = endpoint.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const { protocol } = new URL(trimmed);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export async function testEndpointConnection(config: ApiConfig): Promise<EndpointTestResult> {
  const endpoint = config.endpoint.trim();
  if (!endpoint) return { ok: false, message: 'Enter an endpoint URL first.' };
  if (!isValidEndpointUrl(endpoint)) {
    return { ok: false, message: 'URL must start with https://, http://, or a relative /path.' };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), TEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'OPTIONS',
      headers: buildAuthHeader(config),
      signal: controller.signal,
    });
    const reachable = response.ok || response.status === 204 || response.status === 405;
    return {
      ok: true,
      message: reachable
        ? `Endpoint reachable (HTTP ${response.status}). Ready to send videos.`
        : `Server responded with HTTP ${response.status}. POST requests may still work if OPTIONS is restricted.`,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { ok: false, message: 'Connection timed out after 8 seconds.' };
    }
    return {
      ok: false,
      message: 'Could not reach endpoint from the browser. Verify the URL and CORS headers.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
