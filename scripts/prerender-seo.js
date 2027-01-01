import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SITE_URL,
  GITHUB_URL,
  SUPPORTED_LANGS,
  ROUTE_SLUGS,
  ABOUT_CONTENT,
} from '../src/data/seoData.js';
import {
  buildPath,
  getRouteMeta,
  buildStructuredData,
} from '../src/services/seoRouter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadJson(relativePath) {
  return JSON.parse(readFileSync(path.join(ROOT_DIR, relativePath), 'utf8'));
}

function buildNavHtml(lang) {
  const labels = {
    fr: {
      daily: 'Accueil',
      quran: 'Coran (Hafs & Warsh)',
      sabah: 'Adhkar du matin',
      masaa: 'Adhkar du soir',
      explore: '370 Invocations',
      names: '99 Noms d’Allah',
      prophets: '25 Prophètes',
      calendar: 'Calendrier Hijri',
      tasbih: 'Tasbih',
      tracker: 'Suivi quotidien',
      blog: 'Blog & FAQ',
      assistant: 'Assistant IA',
    },
    en: {
      daily: 'Home',
      quran: 'Quran (Hafs & Warsh)',
      sabah: 'Morning Azkar',
      masaa: 'Evening Azkar',
      explore: '370 Invocations',
      names: '99 Names of Allah',
      prophets: '25 Prophets',
      calendar: 'Hijri Calendar',
      tasbih: 'Digital Tasbih',
      tracker: 'Worship Tracker',
      blog: 'Blog & FAQ',
      assistant: 'Islamic AI',
    },
    ar: {
      daily: 'الرئيسية',
      quran: 'القرآن الكريم',
      sabah: 'أذكار الصباح',
      masaa: 'أذكار المساء',
      explore: '٣٧٠ دعاء وذكر',
      names: 'أسماء الله الحسنى',
      prophets: 'قصص الأنبياء',
      calendar: 'التقويم الهجري',
      tasbih: 'المسبحة الإلكترونية',
      tracker: 'المتابعة اليومية',
      blog: 'المدونة والأسئلة الشائعة',
      assistant: 'الباحث الشرعي',
    },
  }[lang];

  const links = Object.entries(labels)
    .map(([tab, label]) => `<a href="${buildPath(tab, lang, lang !== 'fr')}">${escapeHtml(label)}</a>`)
    .join(' · ');

  const langSwitch = [
    `<a href="${buildPath('daily', 'fr', false)}" hreflang="fr">Français</a>`,
    `<a href="${buildPath('daily', 'en', true)}" hreflang="en">English</a>`,
    `<a href="${buildPath('daily', 'ar', true)}" hreflang="ar">العربية</a>`,
  ].join(' · ');

  return `<nav aria-label="Navigation">${links}</nav><p>${langSwitch}</p>`;
}

function buildPageStaticBody(tab, lang, catalogs) {
  const meta = getRouteMeta(tab, lang);
  const about = ABOUT_CONTENT[lang] || ABOUT_CONTENT.fr;
  const suffix = lang === 'ar' ? 'Ar' : lang === 'en' ? 'En' : 'Fr';

  const sections = [
    `<header><h1>${escapeHtml(meta.h1)}</h1><p>${escapeHtml(meta.intro)}</p>${buildNavHtml(lang)}</header>`,
  ];

  if (tab === 'names') {
    const items = catalogs.names
      .map((n) => {
        const meaning = lang === 'ar' ? '' : ` — ${escapeHtml(n.transliteration)}: ${escapeHtml(lang === 'en' ? n.english : n.french)}`;
        return `<li><strong>${n.number}. <span lang="ar" dir="rtl">${escapeHtml(n.arabic)}</span></strong>${meaning}</li>`;
      })
      .join('');
    sections.push(`<section><h2>${escapeHtml(meta.h1)}</h2><ol>${items}</ol></section>`);
  } else if (tab === 'prophets') {
    const items = catalogs.prophets
      .map((p) => {
        const name = p[`name${suffix}`] || p.nameFr;
        const firstChapter = p.chapters?.[0];
        const summary = firstChapter ? firstChapter[`body${suffix}`] || firstChapter.bodyFr : '';
        return `<article><h3>${escapeHtml(name)} (${escapeHtml(p.nameAr)})</h3><p>${escapeHtml(summary)}</p></article>`;
      })
      .join('');
    sections.push(`<section><h2>${escapeHtml(meta.h1)}</h2>${items}</section>`);
  } else if (tab === 'sabah' || tab === 'masaa') {
    const filterKey = tab === 'sabah' ? 'sabah' : 'masaa';
    const matching = catalogs.duaas.filter((d) => {
      const cat = String(d.category || '').toLowerCase();
      return filterKey === 'sabah'
        ? d.isSabah || cat.includes('matin') || cat.includes('sabah')
        : d.isMasaa || cat.includes('soir') || cat.includes('masaa');
    });
    const preview = matching
      .slice(0, 12)
      .map((d) => {
        const text = lang === 'ar' ? '' : `<p>${escapeHtml(lang === 'en' ? d.english : d.french)}</p>`;
        return `<article><p lang="ar" dir="rtl">${escapeHtml(d.arabic)}</p>${text}</article>`;
      })
      .join('');
    sections.push(`<section><h2>${escapeHtml(meta.h1)}</h2>${preview}</section>`);
  } else if (tab === 'explore') {
    const categories = [...new Set(catalogs.duaas.map((d) => (lang === 'ar' ? d.categoryAr : d.category)).filter(Boolean))];
    const catItems = categories.map((c) => `<li>${escapeHtml(c)}</li>`).join('');
    sections.push(`<section><h2>${escapeHtml(meta.h1)}</h2><ul>${catItems}</ul></section>`);
  }

  // Always include concise About, Sources & FAQ on home (and concise summary on subpages)
  const highlightsHtml = about.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
  const sourcesHtml = about.sources.map((s) => `<li>${escapeHtml(s)}</li>`).join('');
  const faqHtml = about.faq
    .map((f) => `<details open><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`)
    .join('');

  if (tab === 'blog') {
    sections.push(
      `<section><h2>${escapeHtml(about.aboutTitle)}</h2><p>${escapeHtml(about.aboutBody)}</p><ul>${highlightsHtml}</ul></section>`,
      `<section><h2>${escapeHtml(about.sourcesTitle)}</h2><ul>${sourcesHtml}</ul><p>${escapeHtml(about.androidNote)} <a href="${GITHUB_URL}">${escapeHtml(about.githubLabel)}</a></p></section>`,
      `<section><h2>${escapeHtml(about.faqTitle)}</h2>${faqHtml}</section>`
    );
  } else {
    sections.push(
      `<footer><p>${escapeHtml(about.aboutBody)}</p><p><a href="${buildPath('blog', lang, lang !== 'fr')}">${escapeHtml(about.sectionTitle)}</a> · <a href="${GITHUB_URL}">${escapeHtml(about.githubLabel)}</a></p></footer>`
    );
  }

  return `<main style="max-width:760px;margin:0 auto;padding:24px 16px;font-family:Inter,system-ui,sans-serif;color:#301f13;background:#faf7f0">${sections.join('')}</main>`;
}

function renderHtmlForRoute(templateHtml, tab, lang, catalogs) {
  const meta = getRouteMeta(tab, lang);
  const extraItems =
    tab === 'names'
      ? catalogs.names.map((n) => (lang === 'ar' ? n.arabic : `${n.transliteration} (${n.arabic})`))
      : tab === 'prophets'
        ? catalogs.prophets.map((p) => p[lang === 'ar' ? 'nameAr' : lang === 'en' ? 'nameEn' : 'nameFr'])
        : null;

  const jsonLd = JSON.stringify(buildStructuredData(tab, lang, extraItems)).replace(/</g, '\\u003c');
  const alternateTags = Object.entries(meta.alternates)
    .map(([hreflang, href]) => `    <link rel="alternate" hreflang="${hreflang}" href="${href}" />`)
    .join('\n');
  const ogAltLocaleTags = meta.ogAlternateLocales
    .map((loc) => `    <meta property="og:locale:alternate" content="${loc}" />`)
    .join('\n');

  let html = templateHtml;
  html = html.replace(/<html\s+lang="[^"]*"\s+dir="[^"]*">/i, `<html lang="${meta.lang}" dir="${meta.dir}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${meta.canonicalUrl}" />`
  );
  html = html.replace(
    /(\s*<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/?>)+/i,
    `\n${alternateTags}`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${meta.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:locale" content="${meta.ogLocale}" />`
  );
  html = html.replace(
    /(\s*<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/?>)+/i,
    `\n${ogAltLocaleTags}`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${meta.canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<script\s+id="seo-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="seo-jsonld" type="application/ld+json">${jsonLd}</script>`
  );

  const staticBody = buildPageStaticBody(tab, lang, catalogs);
  html = html.replace(/<div\s+id="root">[\s\S]*?<\/div>/i, `<div id="root">${staticBody}</div>`);

  return html;
}

export function generateSitemapXml(lastmod = new Date().toISOString().slice(0, 10)) {
  const indexableTabs = Object.keys(ROUTE_SLUGS).filter((tab) => tab !== 'favorites');
  const priorities = {
    daily: '1.0',
    quran: '0.9',
    explore: '0.9',
    sabah: '0.9',
    masaa: '0.9',
    names: '0.8',
    prophets: '0.8',
    calendar: '0.7',
    tasbih: '0.7',
    tracker: '0.6',
    blog: '0.8',
    assistant: '0.8',
  };

  const urlBlocks = [];
  for (const tab of indexableTabs) {
    const metaFr = getRouteMeta(tab, 'fr');
    const alternates = metaFr.alternates;
    for (const lang of SUPPORTED_LANGS) {
      const loc = alternates[lang];
      const xhtmlLinks = Object.entries(alternates)
        .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`)
        .join('\n');
      const changefreq = tab === 'daily' || tab === 'calendar' ? 'daily' : 'weekly';
      urlBlocks.push(
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priorities[tab] || '0.7'}</priority>\n${xhtmlLinks}\n  </url>`
      );
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks.join('\n')}\n</urlset>\n`;
}

export function prerenderDist(distDir = path.join(ROOT_DIR, 'dist')) {
  const indexPath = path.join(distDir, 'index.html');
  const templateHtml = readFileSync(indexPath, 'utf8');

  const catalogs = {
    duaas: loadJson('src/catalog/duaas_library.json'),
    names: loadJson('src/catalog/asma_ul_husna.json'),
    prophets: loadJson('src/catalog/prophets_stories.json'),
  };

  const tabs = Object.keys(ROUTE_SLUGS);
  const generated = [];

  for (const tab of tabs) {
    for (const lang of SUPPORTED_LANGS) {
      const routePath = buildPath(tab, lang, lang !== 'fr');
      const outFile =
        routePath === '/'
          ? indexPath
          : path.join(distDir, `${routePath.replace(/^\/+/, '')}.html`);
      mkdirSync(path.dirname(outFile), { recursive: true });
      const html = renderHtmlForRoute(templateHtml, tab, lang, catalogs);
      writeFileSync(outFile, html, 'utf8');
      generated.push(outFile);
    }
  }

  // Also provide /fr alias pointing cleanly to the FR home page
  const frAliasFile = path.join(distDir, 'fr.html');
  writeFileSync(frAliasFile, renderHtmlForRoute(templateHtml, 'daily', 'fr', catalogs), 'utf8');
  generated.push(frAliasFile);

  // Write fresh sitemap.xml into dist/
  const sitemapXml = generateSitemapXml();
  writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  return generated;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const distDir = path.join(ROOT_DIR, 'dist');
  const publicSitemap = path.join(ROOT_DIR, 'public/sitemap.xml');
  writeFileSync(publicSitemap, generateSitemapXml(), 'utf8');
  const files = prerenderDist(distDir);
  console.log(`SEO/GEO pre-rendered ${files.length} HTML routes and updated sitemap.xml.`);
}
