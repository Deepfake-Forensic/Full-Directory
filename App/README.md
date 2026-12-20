# DeepTrace website

Choose a model before starting the queue. **Dual Head** uses the final optimized classifier. **Dual Head (Baseline)**, **Spatial Head (Baseline)** and **GRU Head (Baseline)** use their respective baseline checkpoints. The selection applies to individual uploads, bulk runs and retries. Completed results retain their model label in the inspector and exports.

Select or drop several videos, then choose **Analyze N videos**. The queue sends up to two files at once. Each row tracks its own upload, inference, verdict or error, including files with identical names. Expand a row for its preview, fake score, decision threshold and raw response. Stop cancels outstanding browser requests. Retry failed items without resubmitting successful videos. CSV and JSON export use the actual queue results.

## Run

Use Node.js 22.13 or later with a version supported by Vite. From this directory, install with `bun install --frozen-lockfile` or `npm install`. The default inference service is `https://suherlan-deeptrace.hf.space`. To use a local Gradio service, set `INFERENCE_API_BASE_URL=http://localhost:7860` in `.env`.

- Development: `npm run dev`.
- Type check and build: `npm run lint`, then `npm run build`.
- Production: `npm start`. The server reads the environment at startup, serves dist and listens on PORT (default 3000). Restart after changing the URL.
- For a self-hosted Node deployment, deploy the built dist directory, server.mjs, proxy.mjs and package.json. The production server uses Node built-ins.

## Deploy on Vercel

Import the frontend repository into Vercel. If the repository contains both services, set **Root Directory** to `App`. If it contains only the contents of this directory, use the repository root. Use the **Vite** preset and keep the build and output settings from `vercel.json`. The supplied Space URL works without environment variables.

Vercel builds static assets with `npm run build -- --mode vercel` and serves `dist/`. In this build the browser calls the public Space directly for readiness and uploads. Each selected file is a separate multipart POST to `/api/predict/{head}` with field `video`. To target a different Space, set `INFERENCE_API_BASE_URL` to its public HTTPS base URL and redeploy. This URL is included in the frontend bundle. The Space must allow browser requests from the deployed site's origin.

## Structure

| Location | Responsibility |
|---|---|
| src/components/ and src/hooks/ | Multi-file selection, previews, queue, per-file status and results |
| src/config/defaults.ts | Browser endpoints and accepted extensions |
| src/lib/analyze.ts, transport.ts, normalize.ts | Multipart submission, cancellation, timeouts and prediction validation |
| proxy.mjs | Forward only the prediction, health and readiness routes to the configured origin |
| vite.config.ts and server.mjs | Same-origin API in development, preview and production |

Local development and self-hosted Node builds use the same-origin proxy. It forwards the four model-specific prediction routes and maps /api/ready and /api/health to /ready and /health.

**Check service** tests final-model readiness. An unreachable service or upstream timeout produces a per-file error. Each video must be nonempty and at most 100 MiB. The raw model score, selected class and confidence are checked for consistency before display.
