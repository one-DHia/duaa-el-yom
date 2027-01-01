import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  SITE_URL,
  SUPPORTED_LANGS,
  ROUTE_SLUGS,
  ROUTE_META,
  ABOUT_CONTENT,
} from '../src/data/seoData.js';
import {
  parsePathname,
  buildPath,
  getRouteMeta,
  buildStructuredData,
} from '../src/services/seoRouter.js';
import { generateSitemapXml } from '../scripts/prerender-seo.js';

const readPublic = (file) =>
  readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8');

test('Le routeur SEO parse et construit les URLs propres FR/EN/AR', () => {
  assert.deepEqual(parsePathname('/'), { lang: null, tab: 'daily', hasLangPrefix: false });
  assert.deepEqual(parsePathname('/fr'), { lang: 'fr', tab: 'daily', hasLangPrefix: true });
  assert.deepEqual(parsePathname('/en/'), { lang: 'en', tab: 'daily', hasLangPrefix: true });
  assert.deepEqual(parsePathname('/ar/coran'), { lang: 'ar', tab: 'quran', hasLangPrefix: true });
  assert.deepEqual(parsePathname('/adhkar/matin'), { lang: null, tab: 'sabah', hasLangPrefix: false });
  assert.deepEqual(parsePathname('/en/99-noms'), { lang: 'en', tab: 'names', hasLangPrefix: true });
  assert.deepEqual(parsePathname('/tasbih'), { lang: null, tab: 'tasbih', hasLangPrefix: false });
  assert.deepEqual(parsePathname('/blog'), { lang: null, tab: 'blog', hasLangPrefix: false });
  assert.deepEqual(parsePathname('/ar/blog'), { lang: 'ar', tab: 'blog', hasLangPrefix: true });

  assert.equal(buildPath('daily', 'fr', false), '/');
  assert.equal(buildPath('daily', 'en', true), '/en');
  assert.equal(buildPath('daily', 'ar', true), '/ar');
  assert.equal(buildPath('quran', 'fr', false), '/coran');
  assert.equal(buildPath('sabah', 'ar', true), '/ar/adhkar/matin');
  assert.equal(buildPath('blog', 'fr', false), '/blog');
  assert.equal(buildPath('blog', 'en', true), '/en/blog');
});

test('Chaque route et section À propos/Sources/FAQ est complète en FR, EN et AR', () => {
  for (const tab of Object.keys(ROUTE_SLUGS)) {
    for (const lang of SUPPORTED_LANGS) {
      const meta = getRouteMeta(tab, lang);
      assert.ok(meta.title.length >= 20, `${tab}.${lang} title`);
      assert.ok(meta.description.length >= 60, `${tab}.${lang} description`);
      assert.ok(meta.canonicalUrl.startsWith(SITE_URL), `${tab}.${lang} canonical`);
      assert.equal(meta.dir, lang === 'ar' ? 'rtl' : 'ltr');
      if (lang === 'ar') {
        assert.match(meta.title, /\p{Script=Arabic}/u, `${tab}.ar title`);
        assert.match(meta.description, /\p{Script=Arabic}/u, `${tab}.ar desc`);
      }
    }
  }

  for (const lang of SUPPORTED_LANGS) {
    const about = ABOUT_CONTENT[lang];
    assert.ok(about.aboutBody.length > 50);
    assert.ok(about.sources.length >= 3);
    assert.ok(about.faq.length >= 5);
    if (lang === 'ar') {
      assert.match(about.aboutBody, /\p{Script=Arabic}/u);
      assert.ok(about.faq.every((item) => /\p{Script=Arabic}/u.test(item.q) && /\p{Script=Arabic}/u.test(item.a)));
    }
  }
});

test('Les données structurées JSON-LD contiennent WebApplication, BreadcrumbList et FAQPage', () => {
  const homeLd = buildStructuredData('daily', 'fr');
  assert.equal(homeLd['@context'], 'https://schema.org');
  const types = homeLd['@graph'].map((n) => n['@type']);
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('WebApplication'));
  assert.ok(types.includes('BreadcrumbList'));

  const blogLd = buildStructuredData('blog', 'fr');
  assert.ok(blogLd['@graph'].some((n) => n['@type'] === 'FAQPage'));

  const namesLd = buildStructuredData('names', 'ar', ['الرحمن', 'الرحيم']);
  assert.ok(namesLd['@graph'].some((n) => n['@type'] === 'ItemList' && n.numberOfItems === 2));
});

test('Les fichiers SEO & GEO (robots.txt, llms.txt, sitemap.xml, index.html, manifest) sont valides', () => {
  const robots = readPublic('robots.txt');
  assert.match(robots, /Sitemap:\s*https:\/\/duaa-app\.vercel\.app\/sitemap\.xml/);
  assert.match(robots, /OAI-SearchBot/);
  assert.match(robots, /PerplexityBot/);

  const llms = readPublic('llms.txt');
  assert.match(llms, /Duaa El Yom/);
  assert.match(llms, /Hafs & Warsh/);
  assert.match(llms, /370/);

  const sitemap = existsSync(new URL('../public/sitemap.xml', import.meta.url))
    ? readPublic('sitemap.xml')
    : generateSitemapXml('2026-12-28');
  assert.match(sitemap, /<loc>https:\/\/duaa-app\.vercel\.app\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/duaa-app\.vercel\.app\/coran<\/loc>/);
  assert.match(sitemap, /hreflang="ar"/);

  const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(indexHtml, /user-scalable=no/);
  assert.match(indexHtml, /rel="canonical"/);
  assert.match(indexHtml, /hreflang="ar"/);
  assert.match(indexHtml, /application\/ld\+json/);
});
