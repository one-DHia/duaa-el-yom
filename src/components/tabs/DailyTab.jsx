import React from 'react';
import { Sun } from 'lucide-react';
import DailyDuaaCard from '../DailyDuaaCard';
import { TRANSLATIONS } from '../../i18n/translations';

export default function DailyTab({ dailyData, loading, favorites, onToggleFavorite, onShare, showToast, lang }) {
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
          <Sun size={22} />
          {t.duaaOfDayTitle}
        </h2>

        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {t.updatedEveryMorning}
        </span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
          {t.loading}
        </div>
      ) : dailyData ? (
        <DailyDuaaCard
          duaa={dailyData.data}
          isFavorite={favorites.includes(dailyData.data.id)}
          onToggleFavorite={onToggleFavorite}
          onShare={onShare}
          showToast={showToast}
          lang={lang}
        />
      ) : (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
          {t.loading}
        </div>
      )}
    </div>
  );
}
