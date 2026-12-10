import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050608"/>
      <stop offset="50%" stop-color="#0b0e14"/>
      <stop offset="100%" stop-color="#030406"/>
    </linearGradient>

    <!-- Gold Accent Gradient -->
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="40%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>

    <!-- Emerald Glow Gradient -->
    <radialGradient id="emeraldGlow" cx="50%" cy="25%" r="65%">
      <stop offset="0%" stop-color="#059669" stop-opacity="0.22"/>
      <stop offset="50%" stop-color="#047857" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>

    <!-- Center Card Glass Gradient -->
    <linearGradient id="cardGlass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02"/>
    </linearGradient>
  </defs>

  <!-- Background Layer -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>
  <rect width="1200" height="630" fill="url(#emeraldGlow)"/>

  <!-- Geometric Subtle Grid Stars -->
  <g opacity="0.07" stroke="#f59e0b" stroke-width="1.2">
    <circle cx="150" cy="140" r="90" fill="none"/>
    <circle cx="150" cy="140" r="150" fill="none" stroke-dasharray="5 7"/>
    <circle cx="1050" cy="490" r="110" fill="none"/>
    <circle cx="1050" cy="490" r="170" fill="none" stroke-dasharray="5 7"/>
    <polygon points="150,70 170,120 220,140 170,160 150,210 130,160 80,140 130,120" fill="none"/>
    <polygon points="1050,430 1065,475 1110,490 1065,505 1050,550 1035,505 990,490 1035,475" fill="none"/>
  </g>

  <!-- Outer Double Borders with Rounded Corners -->
  <rect x="28" y="28" width="1144" height="574" rx="24" fill="none" stroke="rgba(245, 158, 11, 0.35)" stroke-width="2"/>
  <rect x="38" y="38" width="1124" height="554" rx="18" fill="none" stroke="rgba(255, 255, 255, 0.06)" stroke-width="1"/>

  <!-- Corner Ornament Accents -->
  <g fill="none" stroke="#f59e0b" stroke-width="2.5" opacity="0.75">
    <path d="M 48 72 L 48 48 L 72 48"/>
    <path d="M 1152 72 L 1152 48 L 1128 48"/>
    <path d="M 48 558 L 48 582 L 72 582"/>
    <path d="M 1152 558 L 1152 582 L 1128 582"/>
  </g>

  <!-- Center Card Glassmorphism Frame -->
  <rect x="150" y="65" width="900" height="500" rx="32" fill="url(#cardGlass)" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1.5"/>

  <!-- Emblem / Crescent Moon & Star -->
  <g transform="translate(600, 140)">
    <circle cx="0" cy="0" r="44" fill="rgba(245, 158, 11, 0.14)" stroke="rgba(245, 158, 11, 0.45)" stroke-width="1.8"/>
    <!-- Crescent Moon -->
    <path d="M 7 -20 A 22 22 0 1 0 18 18 A 17 17 0 1 1 7 -20 Z" fill="url(#goldGrad)"/>
    <!-- Star -->
    <polygon points="14,-5 16,2 23,4 17,8 18,15 13,10 7,13 10,7 4,3 11,2" fill="#fde68a"/>
  </g>

  <!-- Arabic Bismillah Calligraphy -->
  <text x="600" y="240" text-anchor="middle" font-family="'Scheherazade New', 'Amiri', 'Traditional Arabic', serif" font-size="38" font-weight="700" fill="url(#goldGrad)">
    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
  </text>

  <!-- App Title DUAA -->
  <text x="600" y="315" text-anchor="middle" font-family="-apple-system, 'Outfit', 'Inter', 'SF Pro Display', sans-serif" font-size="62" font-weight="900" letter-spacing="6" fill="#ffffff">
    DUAA
  </text>

  <!-- Subtitle Tagline -->
  <text x="600" y="362" text-anchor="middle" font-family="-apple-system, 'Outfit', 'Inter', sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="url(#goldGrad)">
    ISLAMIC APP • INVOCATIONS QUOTIDIENNES À 8H00
  </text>

  <!-- Feature Chips / Badges -->
  <g transform="translate(600, 435)">
    <!-- Chip 1: Azkar -->
    <g transform="translate(-285, 0)">
      <rect x="-85" y="-20" width="170" height="40" rx="20" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.15)" stroke-width="1.2"/>
      <text x="0" y="6" text-anchor="middle" font-family="-apple-system, 'Inter', sans-serif" font-size="14" font-weight="600" fill="#f3f4f6">☀️ Azkar Matin &amp; Soir</text>
    </g>

    <!-- Chip 2: Coran -->
    <g transform="translate(-95, 0)">
      <rect x="-80" y="-20" width="160" height="40" rx="20" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.15)" stroke-width="1.2"/>
      <text x="0" y="6" text-anchor="middle" font-family="-apple-system, 'Inter', sans-serif" font-size="14" font-weight="600" fill="#f3f4f6">📖 Saint Coran</text>
    </g>

    <!-- Chip 3: Tasbih -->
    <g transform="translate(95, 0)">
      <rect x="-85" y="-20" width="170" height="40" rx="20" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.15)" stroke-width="1.2"/>
      <text x="0" y="6" text-anchor="middle" font-family="-apple-system, 'Inter', sans-serif" font-size="14" font-weight="600" fill="#f3f4f6">📿 Tasbih &amp; Prières</text>
    </g>

    <!-- Chip 4: Audio -->
    <g transform="translate(285, 0)">
      <rect x="-80" y="-20" width="160" height="40" rx="20" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.15)" stroke-width="1.2"/>
      <text x="0" y="6" text-anchor="middle" font-family="-apple-system, 'Inter', sans-serif" font-size="14" font-weight="600" fill="#f3f4f6">🔊 Écoute Vocale</text>
    </g>
  </g>

  <!-- Watermark URL -->
  <text x="600" y="520" text-anchor="middle" font-family="-apple-system, 'Inter', sans-serif" font-size="15" font-weight="600" letter-spacing="1.5" fill="rgba(255, 255, 255, 0.45)">
    ✨ 100% Gratuit &amp; Sans Publicité • duaa-app.vercel.app
  </text>
</svg>`;

const svgPath = path.resolve('public', 'og-banner.svg');
const pngPath = path.resolve('public', 'og-banner.png');
const pngOgPath = path.resolve('public', 'og-image.png');

fs.writeFileSync(svgPath, svgContent);

await sharp(Buffer.from(svgContent))
  .resize(1200, 630)
  .png({ quality: 100, compressionLevel: 9 })
  .toFile(pngPath);

fs.copyFileSync(pngPath, pngOgPath);
console.log('Successfully created high-res 1200x630 OG banner with Sharp!');
