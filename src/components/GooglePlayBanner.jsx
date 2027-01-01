import React from 'react';
import { ExternalLink, Smartphone } from 'lucide-react';
import { GOOGLE_PLAY_URL } from '../data/seoData';

const COPY = {
  fr: {
    title: 'Application Android',
    badgeSoon: 'Bientôt sur Google Play',
    badgeLive: 'Disponible sur Google Play',
    subtitle: 'Coran hors-ligne, widget d’accueil et rappels quotidiens à 8h.',
    cta: 'Télécharger sur Google Play',
    highlights: [
      'Saint Coran complet (Hafs & Warsh) 100 % hors-ligne',
      'Widget d’écran d’accueil pour l’invocation du jour',
      'Rappels natifs à 8 h 00, sans publicité et sans compte',
    ],
  },
  en: {
    title: 'Android App',
    badgeSoon: 'Coming soon on Google Play',
    badgeLive: 'Available on Google Play',
    subtitle: 'Offline Quran, home screen widget, and daily 8:00 AM reminders.',
    cta: 'Get it on Google Play',
    highlights: [
      'Complete Holy Quran (Hafs & Warsh) 100% offline',
      'Home screen widget for the daily invocation',
      'Native 8:00 AM reminders, ad-free and no account required',
    ],
  },
  ar: {
    title: 'تطبيق أندرويد',
    badgeSoon: 'قريباً على Google Play',
    badgeLive: 'متوفر على Google Play',
    subtitle: 'القرآن دون إنترنت، ودجت للشاشة الرئيسية وتذكير يومي الساعة ٨ صباحاً.',
    cta: 'حمّل من Google Play',
    highlights: [
      'القرآن الكريم كاملاً (حفص وورش) يعمل دون إنترنت',
      'ودجت للشاشة الرئيسية لعرض دعاء اليوم',
      'تنبيهات يومية الساعة ٨ صباحاً بدون إعلانات أو تسجيل',
    ],
  },
};

function PlayStoreIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path fill="#34A853" d="M3.6 2.4c-.3.3-.5.8-.5 1.4v16.4c0 .6.2 1.1.5 1.4l.1.1 9.2-9.2v-.2L3.7 2.3l-.1.1z" />
      <path fill="#FBBC04" d="M16 15.6l-3.1-3.1v-.2L16 9.2l.1.1 3.6 2.1c1 .6 1 1.6 0 2.2l-3.6 2-.1 0z" />
      <path fill="#EA4335" d="M16.1 15.5L12.9 12.3 3.6 21.6c.4.4 1 .4 1.7 0l10.8-6.1z" />
      <path fill="#4285F4" d="M16.1 9.3L5.3 3.2c-.7-.4-1.3-.4-1.7 0l9.3 9.3 3.2-3.2z" />
    </svg>
  );
}

export default function GooglePlayBanner({ lang = 'fr', variant = 'compact', className = '' }) {
  const c = COPY[lang] || COPY.fr;
  const isLive = Boolean(GOOGLE_PLAY_URL);

  if (variant === 'full') {
    return (
      <article className="seo-card" style={{ marginTop: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '0.6rem' }}>
          <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlayStoreIcon size={20} />
            {c.title}
          </h3>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              background: isLive ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)',
              color: isLive ? '#10b981' : '#d97706',
              border: `1px solid ${isLive ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`,
            }}
          >
            <Smartphone size={13} aria-hidden="true" />
            {isLive ? c.badgeLive : c.badgeSoon}
          </span>
        </div>

        <p style={{ marginBottom: '0.75rem' }}>{c.subtitle}</p>
        <ul className="seo-list">
          {c.highlights.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>

        {isLive && (
          <div style={{ marginTop: '1rem' }}>
            <a
              href={GOOGLE_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ display: 'inline-flex', textDecoration: 'none' }}
            >
              <PlayStoreIcon size={18} />
              <span>{c.cta}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        )}
      </article>
    );
  }

  const Wrapper = isLive ? 'a' : 'div';
  const wrapperProps = isLive
    ? { href: GOOGLE_PLAY_URL, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={`play-banner ${className}`.trim()}
      aria-label={`${c.title} — ${isLive ? c.badgeLive : c.badgeSoon}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        flexWrap: 'wrap',
        padding: '0.85rem 1rem',
        borderRadius: 'var(--r-md, 14px)',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0, flex: 1 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            background: 'var(--accent-soft, rgba(245, 158, 11, 0.1))',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <PlayStoreIcon size={20} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {c.title}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            {c.subtitle}
          </div>
        </div>
      </div>

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.74rem',
          fontWeight: 700,
          padding: '0.32rem 0.72rem',
          borderRadius: '999px',
          background: isLive ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)',
          color: isLive ? '#10b981' : '#d97706',
          border: `1px solid ${isLive ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`,
          whiteSpace: 'nowrap',
        }}
      >
        {isLive ? c.cta : c.badgeSoon}
        {isLive && <ExternalLink size={12} aria-hidden="true" />}
      </span>
    </Wrapper>
  );
}
