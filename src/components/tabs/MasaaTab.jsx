import React from 'react';
import { Sunset } from 'lucide-react';
import ZikrCard from '../ZikrCard';
import { TRANSLATIONS } from '../../i18n/translations';

export default function MasaaTab({ azkarMasaa, favorites, onToggleFavorite, onShare, onRecite, showToast, lang }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  return (
    <div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.85rem'
      }}>
        <h2 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.25rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem'
        }}>
          <Sunset size={22} />
          {t.azkarMasaaTitle}
        </h2>

        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
          {azkarMasaa.length} {t.invocationsCount}
        </span>
      </div>

      {azkarMasaa.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
          {t.loading}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {azkarMasaa.map(zikr => (
            <ZikrCard
              key={zikr.id}
              zikr={zikr}
              isFavorite={favorites.includes(zikr.id)}
              onToggleFavorite={onToggleFavorite}
              onShare={onShare}
              onRecite={onRecite}
              showToast={showToast}
              lang={lang}
            />
          ))}
        </div>
      )}
    </div>
  );
}
