import React from 'react';
import { Sun } from 'lucide-react';
import DailyDuaaCard from '../DailyDuaaCard';
import deeds from '../../catalog/deeds.json';
import { TRANSLATIONS } from '../../i18n/translations';

function GoodDeed({day,lang}) {
  const en = lang === 'en';
  const friday = new Date(day + 'T12:00:00').getDay() === 5;
  const ordinary = deeds.filter(d => !d.fridaySpecial);
  const pool = friday ? [...deeds.filter(d => d.fridaySpecial), ...ordinary] : ordinary;
  const hash = [...day].reduce((n,c) => (31*n + c.charCodeAt(0)) & 0x7fffffff, 0);
  const deed = pool[hash % pool.length];
  const key = 'duaa-deed-' + day;
  const [done,setDone] = React.useState(() => localStorage.getItem(key)==='1');
  return <section className="library deed">
    <article>
      <small>{lang==='ar' ? 'عمل اليوم' : en ? 'Good deed of the day' : 'Bonne action du jour'}</small>
      <h3>{lang==='ar' ? deed.titleAr : en ? deed.titleEn : deed.titleFr}</h3>
      <p>{lang==='ar' ? deed.reminderAr : en ? deed.reminderEn : deed.reminderFr}</p>
      <label><input type="checkbox" checked={done} onChange={() => {
        localStorage.setItem(key,done ? '0' : '1');
        setDone(!done);
      }}/>{lang==='ar' ? 'أتممت العمل' : en ? 'Completed' : 'Action accomplie'}</label>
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
      {dailyData && <GoodDeed key={dailyData.meta.cycleDate} day={dailyData.meta.cycleDate} lang={lang}/>}
    </div>
  );
}
