import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { setupRoutes } from './api.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// ── Security Headers (Helmet) ────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP in express to avoid breaking Vite dev / HMR / inline assets
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// ── CORS — Permissive in dev, configurable for production ────────────────────
const EXTRA_ORIGINS = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const ALLOWED_ORIGINS = [
  'https://duaa-app.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5173',
  ...EXTRA_ORIGINS,
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, server-side fetch) and explicit allowlist
    if (!origin || ALLOWED_ORIGINS.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      callback(null, true);
    } else {
      callback(new Error('Origine CORS non autorisée'));
    }
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept'],
  credentials: false
}));

// ── Body Parsing — Size limited to 10KB ──────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// ── Register API routes ───────────────────────────────────────────────────────
setupRoutes(app);

// ── Serve static frontend assets if dist folder exists ───────────────────────
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath, {
  maxAge: '1d',
  etag: true,
  extensions: ['html'],
  redirect: false
}));

// ── Root API Info ─────────────────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    name: 'DUAA Islamic App',
    version: '1.0.0',
    description: 'Invocations islamiques authentiques (Ad\'iya) — mise à jour quotidienne à 8h00.',
    routes: [
      'GET /api/duaa/daily',
      'GET /api/duaa/random',
      'GET /api/duaa/all',
      'GET /api/duaa/categories',
      'GET /api/duaa/:id',
      'GET /api/azkar/sabah',
      'GET /api/azkar/masaa',
    ]
  });
});

// ── 404 Handler for /api/* ────────────────────────────────────────────────────
app.use('/api/*', (req, res) => {
  res.status(404).json({ status: 'error', message: 'Route introuvable' });
});

// ── Fallback to SPA index.html for non-API routes ────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(500).json({ status: 'error', message: 'Erreur interne du serveur' });
});

// Listen on all network interfaces (0.0.0.0) so localhost IPv4 & IPv6 work smoothly
app.listen(PORT, () => {
  console.log(`✨ Serveur DUAA Islamic App démarré sur http://localhost:${PORT}`);
});
