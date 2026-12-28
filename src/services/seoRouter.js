import {
  SITE_URL,
  GITHUB_URL,
  SUPPORTED_LANGS,
  OG_LOCALE_MAP,
  ROUTE_SLUGS,
  SLUG_TO_TAB,
  ROUTE_META,
  ABOUT_CONTENT,
} from '../data/seoData.js';

export function normalizePathname(pathname = '/') {
  const clean = String(pathname || '/').split('?')[0].split('#')[0];
  const trimmed = clean.replace(/^\/+|\/+$/g, '');
  return trimmed;
}

export function parsePathname(pathname = '/') {
  const trimmed = normalizePathname(pathname);
  if (!trimmed) {
    return { lang: null, tab: 'daily', hasLangPrefix: false };
  }

  const parts = trimmed.split('/');
  let lang = null;
  let hasLangPrefix = false;

  if (SUPPORTED_LANGS.includes(parts[0])) {
    lang = parts[0];
    hasLangPrefix = true;
    parts.shift();
  }

  const remainder = parts.join('/');
  const tab = SLUG_TO_TAB[remainder] || 'daily';
  return { lang, tab, hasLangPrefix };
}

export function buildPath(tab = 'daily', lang = 'fr', includeLangPrefix = lang !== 'fr') {
  const slug = ROUTE_SLUGS[tab] ?? '';
  const prefix = includeLangPrefix && SUPPORTED_LANGS.includes(lang) ? `/${lang}` : '';
  if (!slug) {
    return prefix || '/';
  }
  return `${prefix}/${slug}`;
}

export function buildCanonicalUrl(tab = 'daily', lang = 'fr', includeLangPrefix = lang !== 'fr') {
  return `${SITE_URL}${buildPath(tab, lang, includeLangPrefix)}`;
}

export function getAlternates(tab = 'daily') {
  const slug = ROUTE_SLUGS[tab] ?? '';
  const frUrl = slug ? `${SITE_URL}/${slug}` : `${SITE_URL}/`;
  const enUrl = slug ? `${SITE_URL}/en/${slug}` : `${SITE_URL}/en`;
  const arUrl = slug ? `${SITE_URL}/ar/${slug}` : `${SITE_URL}/ar`;
  return {
    fr: frUrl,
    en: enUrl,
    ar: arUrl,
    'x-default': frUrl,
  };
}

export function getRouteMeta(tab = 'daily', lang = 'fr') {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'fr';
  const entry = ROUTE_META[tab] || ROUTE_META.daily;
  const localized = entry[safeLang] || entry.fr;
  const canonicalUrl = buildCanonicalUrl(tab, safeLang, safeLang !== 'fr');
  const alternates = getAlternates(tab);

  return {
    tab,
    lang: safeLang,
    dir: safeLang === 'ar' ? 'rtl' : 'ltr',
    title: localized.title,
    description: localized.description,
    h1: localized.h1,
    intro: localized.intro,
    canonicalUrl,
    alternates,
    ogLocale: OG_LOCALE_MAP[safeLang] || 'fr_FR',
    ogAlternateLocales: SUPPORTED_LANGS.filter((l) => l !== safeLang).map((l) => OG_LOCALE_MAP[l]),
  };
}

export function buildStructuredData(tab = 'daily', lang = 'fr', extraItems = null) {
  const meta = getRouteMeta(tab, lang);
  const about = ABOUT_CONTENT[meta.lang] || ABOUT_CONTENT.fr;

  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Duaa El Yom',
      alternateName: ['DUAA Islamic App', 'دعاء اليوم'],
      inLanguage: ['fr', 'en', 'ar'],
      description: ROUTE_META.daily[meta.lang].description,
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'Duaa El Yom',
      alternateName: ['DUAA', 'دعاء اليوم'],
      url: `${SITE_URL}/`,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web, Android, iOS',
      browserRequirements: 'Requires a modern web browser (PWA supported)',
      inLanguage: ['fr', 'en', 'ar'],
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      featureList: about.highlights,
      author: {
        '@type': 'Person',
        name: 'one-DHia',
        url: 'https://github.com/one-DHia',
      },
      sameAs: [GITHUB_URL],
      image: `${SITE_URL}/og-banner.png`,
    },
  ];

  const homeLabel = meta.lang === 'ar' ? 'الرئيسية' : meta.lang === 'en' ? 'Home' : 'Accueil';
  const breadcrumbs = [
    {
      '@type': 'ListItem',
      position: 1,
      name: homeLabel,
      item: buildCanonicalUrl('daily', meta.lang, meta.lang !== 'fr'),
    },
  ];
  if (tab !== 'daily') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.h1,
      item: meta.canonicalUrl,
    });
  }
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs,
  });

  if (tab === 'daily') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: about.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  if (Array.isArray(extraItems) && extraItems.length > 0) {
    graph.push({
      '@type': 'ItemList',
      name: meta.h1,
      numberOfItems: extraItems.length,
      itemListElement: extraItems.map((name, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name,
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function upsertMeta(selector, attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href, extraAttrs = {}) {
  if (typeof document === 'undefined') return;
  const extraSelector = Object.entries(extraAttrs)
    .map(([k, v]) => `[${k}="${v}"]`)
    .join('');
  let el = document.head.querySelector(`link[rel="${rel}"]${extraSelector}`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    for (const [k, v] of Object.entries(extraAttrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function syncDocumentSeo(tab = 'daily', lang = 'fr') {
  if (typeof document === 'undefined') return;
  const meta = getRouteMeta(tab, lang);

  document.documentElement.lang = meta.lang;
  document.documentElement.dir = meta.dir;
  document.title = meta.title;

  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl);
  upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', meta.ogLocale);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  upsertMeta('meta[name="twitter:url"]', 'name', 'twitter:url', meta.canonicalUrl);

  upsertLink('canonical', meta.canonicalUrl);
  for (const [hreflang, href] of Object.entries(meta.alternates)) {
    upsertLink('alternate', href, { hreflang });
  }
}
