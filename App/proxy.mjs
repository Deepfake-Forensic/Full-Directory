import http from 'node:http';
import https from 'node:https';

const MAX_BODY_BYTES = 101 * 1024 * 1024;
export const SPACE_ORIGIN = 'https://suherlan-deeptrace.hf.space';

const routes = new Map([
  ['/api/predict', ['POST', '/predict']],
  ['/api/health', ['GET', '/health']],
  ['/api/ready', ['GET', '/ready']],
]);
for (const head of ['final', 'dual-appearance-motion', 'spatial-pooling', 'ordered-gru']) {
  const path = `/api/predict/${head}`;
  routes.set(path, ['POST', path]);
}

function fail(response, status, detail) {
  if (response.headersSent) return response.destroy();
  response.writeHead(status, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ detail }));
}

export function inferenceProxy(base) {
  const origin = base?.trim() || SPACE_ORIGIN;
  return (req, res, next) => {
    const route = routes.get(req.url);
    if (!route) return next();
    if (req.method !== route[0]) return fail(res, 405, 'Method not allowed.');

    const length = Number(req.headers['content-length']);
    if (route[0] === 'POST' && (!Number.isFinite(length) || length > MAX_BODY_BYTES))
      return fail(res, 413, 'Upload a video of 100 MiB or less.');

    let url;
    try {
      url = new URL(origin);
      if (!['http:', 'https:'].includes(url.protocol) || url.search || url.hash || url.username || url.password)
        throw new Error();
      url.pathname = url.pathname.replace(/\/+$/, '') + route[1];
    } catch {
      return fail(res, 503, 'Invalid INFERENCE_API_BASE_URL.');
    }

    const headers = {};
    for (const name of ['content-type', 'content-length']) {
      if (req.headers[name]) headers[name] = req.headers[name];
    }
    const upstream = (url.protocol === 'https:' ? https : http).request(url, { method: req.method, headers }, reply => {
      res.writeHead(reply.statusCode, { 'content-type': reply.headers['content-type'] || 'application/json' });
      reply.on('error', () => res.destroy());
      reply.pipe(res);
    });
    const deadline = setTimeout(() => {
      fail(res, 504, 'Inference service timed out.');
      upstream.destroy();
    }, 285000);
    upstream.on('close', () => clearTimeout(deadline));
    upstream.on('error', () => { if (!res.writableEnded) fail(res, 502, 'Inference service unavailable.'); });
    res.on('close', () => upstream.destroy());
    req.on('error', () => upstream.destroy());
    req.pipe(upstream);
  };
}
