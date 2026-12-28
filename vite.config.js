import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prerenderDist } from './scripts/prerender-seo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function seoPrerenderPlugin() {
  return {
    name: 'duaa-seo-prerender',
    apply: 'build',
    closeBundle() {
      prerenderDist(path.resolve(__dirname, 'dist'));
    },
  };
}

export default defineConfig({
  plugins: [react(), seoPrerenderPlugin()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
