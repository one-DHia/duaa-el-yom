import path from 'path';
import { fileURLToPath } from 'url';
import { rateLimit } from 'express-rate-limit';
import { getStaticCatalog } from '../src/services/duaaService.js';
const {duaas: DUAAS_DATA, azkarSabah: AZKAR_SABAH, azkarMasaa: AZKAR_MASAA} = getStaticCatalog();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Rate Limiters ─────────────────────────────────────────────────────────────
const defaultLimiter = rateLimit({
  windowMs: 60 * 1000,       // 1 minute window
  max: 60,                   // 60 requests per minute per IP
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { status: 'error', message: 'Trop de requêtes, veuillez réessayer dans une minute.' }
});

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,                   // Search is heavier — 20/min
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { status: 'error', message: 'Trop de recherches, veuillez patienter.' }
});

// ── Input Sanitization Helpers ────────────────────────────────────────────────
/**
 * Sanitizes a string query param:
 * - Strips HTML tags
 * - Trims whitespace
 * - Enforces max length
 */
function sanitizeString(value, maxLength = 100) {
  if (typeof value !== 'string') return null;
  return value
    .replace(/<[^>]*>/g, '')   // strip HTML
    .trim()
    .slice(0, maxLength);
}

function isValidId(id) {
  // IDs are alphanumeric + hyphens only (e.g. "duaa-1", "azkar-sbah-1")
  return typeof id === 'string' && /^[a-zA-Z0-9\-_]{1,50}$/.test(id);
}

/**
 * Calculates the effective 8 AM date key and next refresh time.
 * Day cycle runs from 08:00:00 to 07:59:59 next day.
 */
export function getDaily8AMDuaaInfo(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  const hours = now.getHours();

  // Determine effective date for the 8am cycle
  let cycleDate = new Date(year, month, date);
  if (hours < 8) {
    cycleDate.setDate(cycleDate.getDate() - 1);
  }

  const cycleDateStr = `${cycleDate.getFullYear()}-${String(cycleDate.getMonth() + 1).padStart(2, '0')}-${String(cycleDate.getDate()).padStart(2, '0')}`;

  // Next 8 AM target
  let next8AM = new Date(year, month, date, 8, 0, 0, 0);
  if (now >= next8AM) {
    next8AM.setDate(next8AM.getDate() + 1);
  }

  const timeRemainingMs = Math.max(0, next8AM.getTime() - now.getTime());

  // Deterministic seed based on cycleDateStr
  let hash = 0;
  for (let i = 0; i < cycleDateStr.length; i++) {
    hash = (hash << 5) - hash + cycleDateStr.charCodeAt(i);
    hash |= 0;
  }

  const index = (hash & 0x7fffffff) % DUAAS_DATA.length;
  const dailyDuaa = DUAAS_DATA[index];

  return {
    cycleDate: cycleDateStr,
    nextRefreshAt: next8AM.toISOString(),
    timeRemainingMs,
    totalDuaas: DUAAS_DATA.length,
    duaa: dailyDuaa
  };
}

/**
 * Register all API routes on the Express app
 */
export function setupRoutes(app) {
  // Apply default rate limit to all API routes
  app.use('/api/', defaultLimiter);

  // 1. Daily 8 AM Duaa
  app.get('/api/duaa/daily', (req, res) => {
    try {
      const info = getDaily8AMDuaaInfo();
      res.json({
        status: 'success',
        message: 'Duaa du jour (mis à jour chaque jour à 8h00)',
        data: info.duaa,
        meta: {
          cycleDate: info.cycleDate,
          nextRefreshAt: info.nextRefreshAt,
          timeRemainingMs: info.timeRemainingMs,
          totalPoolSize: info.totalDuaas
        }
      });
    } catch (err) {
      res.status(500).json({ status: 'error', message: 'Erreur interne' });
    }
  });

  // 2. Random Duaa
  app.get('/api/duaa/random', (req, res) => {
    try {
      const randomIndex = Math.floor(Math.random() * DUAAS_DATA.length);
      res.json({
        status: 'success',
        data: DUAAS_DATA[randomIndex]
      });
    } catch (err) {
      res.status(500).json({ status: 'error', message: 'Erreur interne' });
    }
  });

  // 3. All Duaas — with sanitized search + category filter
  app.get('/api/duaa/all', searchLimiter, (req, res) => {
    try {
      const rawCategory = sanitizeString(req.query.category, 60);
      const rawQ = sanitizeString(req.query.q, 100);

      let result = [...DUAAS_DATA];

      if (rawCategory && rawCategory !== 'Tous') {
        result = result.filter(d =>
          d.category.toLowerCase() === rawCategory.toLowerCase()
        );
      }

      if (rawQ) {
        const query = rawQ.toLowerCase();
        result = result.filter(d =>
          d.french.toLowerCase().includes(query) ||
          d.transliteration.toLowerCase().includes(query) ||
          d.arabic.includes(query) ||
          (d.tags || []).some(t => t.toLowerCase().includes(query)) ||
          d.benefit.toLowerCase().includes(query)
        );
      }

      res.json({
        status: 'success',
        count: result.length,
        data: result
      });
    } catch (err) {
      res.status(500).json({ status: 'error', message: 'Erreur interne' });
    }
  });

  // 4. Unique Categories
  app.get('/api/duaa/categories', (req, res) => {
    try {
      const categories = ['Tous', ...new Set(DUAAS_DATA.map(d => d.category))];
      res.json({ status: 'success', data: categories });
    } catch (err) {
      res.status(500).json({ status: 'error', message: 'Erreur interne' });
    }
  });

  // 5. Get by ID — with strict ID validation
  app.get('/api/duaa/:id', (req, res) => {
    try {
      if (!isValidId(req.params.id)) {
        return res.status(400).json({ status: 'error', message: 'ID invalide' });
      }
      const duaa = DUAAS_DATA.find(d => d.id === req.params.id);
      if (!duaa) {
        return res.status(404).json({ status: 'error', message: 'Duaa introuvable' });
      }
      res.json({ status: 'success', data: duaa });
    } catch (err) {
      res.status(500).json({ status: 'error', message: 'Erreur interne' });
    }
  });

  // 6. Azkar Al-Sabah (Matin)
  app.get('/api/azkar/sabah', (req, res) => {
    res.json({
      status: 'success',
      count: AZKAR_SABAH.length,
      data: AZKAR_SABAH
    });
  });

  // 7. Azkar Al-Masaa (Soir)
  app.get('/api/azkar/masaa', (req, res) => {
    res.json({
      status: 'success',
      count: AZKAR_MASAA.length,
      data: AZKAR_MASAA
    });
  });

  // 8. JSON Database Export
  app.get('/api/duaa/export/json', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/data/duaas.json'));
  });
}
