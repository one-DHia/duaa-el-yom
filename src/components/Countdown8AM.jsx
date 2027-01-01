import React, { useState, useEffect } from 'react';
import { RefreshCw, Calendar, Flame } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export default function Countdown8AM({ nextRefreshAt, onRefresh, lang = 'fr', hijriData, streakData }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  useEffect(() => {
    function updateCountdown() {
      const targetTime = new Date(nextRefreshAt).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        if (onRefresh) onRefresh();
        return;
      }

      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds });
    }

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [nextRefreshAt, onRefresh]);

  const pad = (num) => String(num).padStart(2, '0');

  return (
    <div className="status-banner" style={{ flexDirection: 'column', gap: '0.65rem', alignItems: 'stretch' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div className="status-info">
          <div className="status-badge">
            <span className="pulse-dot"></span>
            <span>{t.nextDuaaAt8}</span>
          </div>
          <div className="status-time">
            {lang==='ar'?<bdi dir="ltr">{[timeLeft.hours,timeLeft.minutes,timeLeft.seconds].map(pad).join(':')}</bdi>:<>{pad(timeLeft.hours)}h {pad(timeLeft.minutes)}m {pad(timeLeft.seconds)}s</>}
          </div>
        </div>
        
        <button className="icon-btn" onClick={onRefresh} title={lang === 'ar' ? 'تحديث' : lang === 'en' ? 'Refresh' : 'Actualiser'} aria-label={lang === 'ar' ? 'تحديث' : lang === 'en' ? 'Refresh' : 'Actualiser'}>
          <RefreshCw size={16} />
        </button>
      </div>

      {(hijriData || streakData?.streak > 0) && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '0.5rem',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)'
        }}>
          {hijriData && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calendar size={13} />
              <span>{lang === 'ar' ? hijriData.formattedAr : lang === 'en' ? hijriData.formattedEn : hijriData.formattedFr}</span>
            </div>
          )}

          {streakData?.streak > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-primary)', fontWeight: 700 }}>
              <Flame size={13} fill="currentColor" />
              <span>{streakData.streak} {lang === 'ar' ? 'أيام متتالية' : lang === 'en' ? 'day streak' : 'j de suite'}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
