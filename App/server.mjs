import http from 'node:http';
import { createReadStream, readdirSync } from 'node:fs';
import path from 'node:path';
import { inferenceProxy } from './proxy.mjs';

const root = path.join(import.meta.dirname, 'dist');
const files = new Map([['/', path.join(root, 'index.html')]]);
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = path.join(entry.parentPath, entry.name);
  files.set('/' + path.relative(root, file).split(path.sep).join('/'), file);
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const proxy = inferenceProxy(process.env.INFERENCE_API_BASE_URL);
http.createServer((req, res) => proxy(req, res, () => {
  const file = files.get(req.url.split('?')[0]);
  if (!file || req.method !== 'GET') { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
})).listen(Number(process.env.PORT || 3000), '0.0.0.0');
