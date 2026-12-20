import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { inferenceProxy, SPACE_ORIGIN } from './proxy.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'INFERENCE_API_BASE_URL');
  const proxy = inferenceProxy(env.INFERENCE_API_BASE_URL);
  return {
  define: {
    'import.meta.env.PUBLIC_INFERENCE_BASE': JSON.stringify(
      mode === 'vercel' ? (env.INFERENCE_API_BASE_URL?.trim() || SPACE_ORIGIN).replace(/\/+$/, '') : '/api'
    ),
  },
  plugins: [react(), tailwindcss(), {
    name: 'inference-api',
    configureServer(server) { server.middlewares.use(proxy); },
    configurePreviewServer(server) { server.middlewares.use(proxy); },
  }],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
  };
});
