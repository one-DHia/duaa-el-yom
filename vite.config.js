import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prerenderDist } from './scripts/prerender-seo.js';
import islamicAiHandler from './api/islamic-ai.js';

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

function localIslamicAiPlugin() {
  return {
    name: 'duaa-local-islamic-ai',
    configureServer(server) {
      const env = loadEnv(server.config.mode || 'development', __dirname, '');
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }
      server.middlewares.use('/api/islamic-ai', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let raw = '';
        let tooLarge = false;
        req.on('data', (chunk) => {
          raw += chunk;
          if (raw.length > 8192) {
            tooLarge = true;
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Payload too large' }));
            req.destroy();
          }
        });
        req.on('end', () => {
          if (tooLarge) return;
          req.body = raw;
          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (obj) => {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(obj));
          };
          islamicAiHandler(req, res).catch((err) => {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: err.message }));
          });
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localIslamicAiPlugin(), seoPrerenderPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('src/catalog/duaas_library.json')) {
            return 'catalog-duaas';
          }
          if (id.includes('src/catalog/prophets_stories.json')) {
            return 'catalog-prophets';
          }
          if (id.includes('src/catalog/asma_ul_husna.json')) {
            return 'catalog-names';
          }
        },
      },
    },
  },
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
