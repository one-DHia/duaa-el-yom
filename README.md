# DUAA — Islamic App

**DUAA** is a free, ad-free Progressive Web App (PWA) for daily Islamic invocations (*Ad'iya*), morning and evening *Azkar*, Quran reading, digital *Tasbih*, and prayer times.

Live preview: [duaa-app.vercel.app](https://duaa-app.vercel.app/)

## Features

- **Daily Invocation (8:00 AM Reset)** — Displays a featured daily *Duaa* with a live countdown to the next 8:00 AM refresh.
- **Azkar Al-Sabah & Al-Masaa** — Dedicated morning and evening remembrance tabs with repetition tracking.
- **Duaa Explorer & Favorites** — Browse invocations by category, save favorites locally, and track daily recitation streaks.
- **Quran Reader** — Built-in Surah browser and reader with audio support.
- **Digital Tasbih** — Interactive virtual *Tasbih* counter modal.
- **Prayer Times & Hijri Calendar** — Prayer times lookup and current Hijri date display.
- **Share & Export** — Share invocations visually and export to PDF.
- **Multilingual & Themes** — Supports French (`fr`), English (`en`), and Arabic (`ar`) with full RTL layout, plus Light, Sepia, and Dark themes.
- **PWA Support** — Installable on mobile and desktop with a web manifest and service worker.

## Tech Stack

- **Frontend:** React 18, Vite 5, Lucide React
- **Backend:** Express 4, Helmet, CORS, Express Rate Limit
- **Tooling:** Sharp (Open Graph banner generation)

## Project Structure

```text
.
├── public/                 # PWA manifest, icons, service worker, OG images
├── scripts/                # Utility scripts (e.g. generate-og.js)
├── server/                 # Express API server & invocation datasets
│   ├── index.js            # Server entry point (port 3001)
│   ├── api.js              # REST API routes
│   ├── duaasData.js        # Invocations dataset
│   └── azkarData.js        # Morning/evening Azkar dataset
├── src/
│   ├── catalog/            # Local JSON catalogs synced with Flutter
│   ├── components/         # React UI components & tab views
│   ├── data/               # Quran metadata
│   ├── i18n/               # French, English & Arabic (RTL) translations
│   ├── services/           # Duaa, Quran, Hijri, Prayer Times, Streak & PDF services
│   ├── App.jsx             # Root application component
│   └── main.jsx            # Vite entry point
├── test/                   # Node test suite (i18n RTL, catalogs, Quran)
├── .github/workflows/      # GitHub Actions CI (test & build)
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 22.12+ and npm

### Installation

```bash
npm ci
```

### Tests

```bash
npm test
```

Runs the Node.js test suite (`test/*.test.js`), covering Arabic RTL translations, catalog integrity, the 8:00 AM daily cycle reset, and Quran text formatting. When placed inside the parent Flutter workspace, it also verifies that the three JSON catalogs match `../assets/data/`.

### Development

Run the frontend (Vite dev server on `http://localhost:3000`, proxying `/api` to port `3001`):

```bash
npm run dev
```

In a separate terminal, run the Express API server (`http://localhost:3001`):

```bash
npm run server
```

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

When running the Express server (`server/index.js`), the following endpoints are available:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api` | API metadata and available routes |
| `GET` | `/api/duaa/daily` | Today's 8:00 AM invocation |
| `GET` | `/api/duaa/random` | Random invocation |
| `GET` | `/api/duaa/all` | Full list of invocations |
| `GET` | `/api/duaa/categories` | Available invocation categories |
| `GET` | `/api/duaa/:id` | Single invocation by ID |
| `GET` | `/api/azkar/sabah` | Morning *Azkar* |
| `GET` | `/api/azkar/masaa` | Evening *Azkar* |
