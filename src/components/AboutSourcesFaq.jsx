import React from 'react';
import { BookOpen, ShieldCheck, HelpCircle, ExternalLink, ArrowLeft, ArrowRight } from 'lucide-react';
import { ABOUT_CONTENT, GITHUB_URL } from '../data/seoData';
import { buildPath } from '../services/seoRouter';
import GooglePlayBanner from './GooglePlayBanner';

const QUICK_LINKS = [
  ['quran', 'Coran (Hafs & Warsh)', 'Quran (Hafs & Warsh)', 'القرآن الكريم'],
  ['sabah', 'Adhkar du matin', 'Morning Azkar', 'أذكار الصباح'],
  ['masaa', 'Adhkar du soir', 'Evening Azkar', 'أذكار المساء'],
  ['explore', '370 Invocations', '370 Invocations', '٣٧٠ دعاء وذكر'],
  ['names', '99 Noms d’Allah', '99 Names of Allah', 'أسماء الله الحسنى'],
  ['prophets', '25 Prophètes', '25 Prophets', 'قصص الأنبياء'],
  ['calendar', 'Calendrier Hijri', 'Hijri Calendar', 'التقويم الهجري'],
  ['tasbih', 'Tasbih numérique', 'Digital Tasbih', 'المسبحة الإلكترونية'],
];

export default function AboutSourcesFaq({ lang = 'fr', go }) {
  const c = ABOUT_CONTENT[lang] || ABOUT_CONTENT.fr;
  const labelIdx = lang === 'ar' ? 3 : lang === 'en' ? 2 : 1;

  const handleLinkClick = (event, tab) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(tab);
  };

  return (
    <section className="seo-info" aria-labelledby="seo-info-heading">
      <button type="button" className="seo-back-btn" onClick={() => go('daily')}>
        {lang === 'ar' ? <ArrowRight size={15} aria-hidden="true" /> : <ArrowLeft size={15} aria-hidden="true" />}
        <span>{lang === 'ar' ? 'الرئيسية' : lang === 'en' ? 'Home' : 'Accueil'}</span>
      </button>
      <h1 id="seo-info-heading" className="seo-info-title">
        {c.sectionTitle}
      </h1>

      <div className="seo-info-grid">
        <article className="seo-card">
          <h3>
            <BookOpen size={17} aria-hidden="true" />
            {c.aboutTitle}
          </h3>
          <p>{c.aboutBody}</p>
          <ul className="seo-list">
            {c.highlights.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          <p className="seo-meta-note">
            {c.androidNote}{' '}
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="seo-ext-link">
              {c.githubLabel} <ExternalLink size={13} aria-hidden="true" />
            </a>
          </p>
        </article>

        <article className="seo-card">
          <h3>
            <ShieldCheck size={17} aria-hidden="true" />
            {c.sourcesTitle}
          </h3>
          <ul className="seo-list">
            {c.sources.map((src, i) => (
              <li key={i}>{src}</li>
            ))}
          </ul>

          <div className="seo-quick-links">
            <h4>{c.exploreLinksTitle}</h4>
            <nav aria-label={c.exploreLinksTitle}>
              {QUICK_LINKS.map((item) => {
                const tab = item[0];
                const href = buildPath(tab, lang, lang !== 'fr');
                return (
                  <a
                    key={tab}
                    href={href}
                    onClick={(e) => handleLinkClick(e, tab)}
                  >
                    {item[labelIdx]}
                  </a>
                );
              })}
            </nav>
          </div>
        </article>
      </div>

      <GooglePlayBanner lang={lang} variant="full" />

      <div className="seo-faq">
        <h3>
          <HelpCircle size={17} aria-hidden="true" />
          {c.faqTitle}
        </h3>
        <div className="seo-faq-list">
          {c.faq.map((item, idx) => (
            <details key={idx} open={idx === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
