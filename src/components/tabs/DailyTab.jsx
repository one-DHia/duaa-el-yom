import React from 'react';
import { Sun, Share2 } from 'lucide-react';
import DailyDuaaCard from '../DailyDuaaCard';
import deeds from '../../catalog/deeds.json';
import { TRANSLATIONS } from '../../i18n/translations';

function GoodDeed({ day, lang, onShare }) {
  const en = lang === 'en';
  const ar = lang === 'ar';
  const friday = new Date(day + 'T12:00:00').getDay() === 5;
  const ordinary = deeds.filter(d => !d.fridaySpecial);
  const pool = friday ? [...deeds.filter(d => d.fridaySpecial), ...ordinary] : ordinary;
  const hash = [...day].reduce((n,c) => (31*n + c.charCodeAt(0)) & 0x7fffffff, 0);
  const deed = pool[hash % pool.length];
  const key = 'duaa-deed-' + day;
  const [done, setDone] = React.useState(() => {
    try { return localStorage.getItem(key) === '1'; } catch (_) { return false; }
  });

  const handleShareDeed = () => {
    if (!onShare) return;
    onShare({
      id: `deed-${day}`,
      arabic: `${deed.titleAr} — ${deed.reminderAr}`,
      transliteration: '',
      french: `${deed.titleFr} — ${deed.reminderFr}`,
      english: `${deed.titleEn} — ${deed.reminderEn}`,
      category: 'Bonne action du jour',
      categoryEn: 'Good deed of the day',
      categoryAr: 'عمل اليوم',
    });
  };

  return <section className="library deed">
    <article>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <small style={{ margin: 0 }}>{ar ? 'عمل اليوم' : en ? 'Good deed of the day' : 'Bonne action du jour'}</small>
        {onShare && (
          <button
            type="button"
            className="icon-btn"
            onClick={handleShareDeed}
            aria-label={ar ? 'مشاركة عمل اليوم' : en ? 'Share good deed of the day' : 'Partager la bonne action du jour'}
            title={ar ? 'مشاركة' : en ? 'Share' : 'Partager'}
            style={{ width: 32, height: 32, padding: 0, borderRadius: '50%' }}
          >
            <Share2 size={15} />
          </button>
        )}
      </div>
      <h3>{ar ? deed.titleAr : en ? deed.titleEn : deed.titleFr}</h3>
      <p>{ar ? deed.reminderAr : en ? deed.reminderEn : deed.reminderFr}</p>
      <label><input type="checkbox" checked={done} onChange={() => {
        try { localStorage.setItem(key, done ? '0' : '1'); } catch (_) {}
        setDone(!done);
      }}/>{ar ? 'أتممت العمل' : en ? 'Completed' : 'Action accomplie'}</label>
    </article>
  </section>;
}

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
      {dailyData && <GoodDeed key={dailyData.meta.cycleDate} day={dailyData.meta.cycleDate} lang={lang} onShare={onShare}/>}
    </div>
  );
}
