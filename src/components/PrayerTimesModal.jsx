import React, { useState } from 'react';
import { Clock, MapPin, X, Navigation, CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export default function PrayerTimesModal({ onClose, prayerData, cityName, onLocate, lang = 'fr' }) {
  const [locating, setLocating] = useState(false);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  const handleLocateClick = async () => {
    setLocating(true);
    await onLocate();
    setLocating(false);
  };

  const times = prayerData?.times || {};
  const next = prayerData?.nextPrayer;

  const prayerNames = [
    { key: 'Fajr', labelFr: 'Fajr (Aube)', labelEn: 'Fajr (Dawn)' },
    { key: 'Chourouk', labelFr: 'Chourouk (Lever du soleil)', labelEn: 'Sunrise' },
    { key: 'Dhuhr', labelFr: 'Dhuhr (Midi)', labelEn: 'Dhuhr (Noon)' },
    { key: 'Asr', labelFr: 'Asr (Après-midi)', labelEn: 'Asr (Afternoon)' },
    { key: 'Maghrib', labelFr: 'Maghrib (Coucher)', labelEn: 'Maghrib (Sunset)' },
    { key: 'Isha', labelFr: 'Isha (Nuit)', labelEn: 'Isha (Night)' },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} className="modal-title" />
            <span className="modal-title">{lang === 'en' ? 'Prayer Times' : 'Horaires des Prières'}</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Location & GPS Bar */}
          <div style={{
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>
              <MapPin size={18} style={{ color: 'var(--text-primary)' }} />
              <span>{cityName || (lang === 'en' ? 'Detecting location...' : 'Détection de position...')}</span>
            </div>

            <button 
              className="btn-secondary" 
              onClick={handleLocateClick}
              disabled={locating}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem', gap: '0.35rem' }}
            >
              <Navigation size={14} className={locating ? 'spin' : ''} />
              {locating ? (lang === 'en' ? 'GPS...' : 'GPS...') : (lang === 'en' ? 'My Location' : 'Ma position')}
            </button>
          </div>

          {/* Next Prayer Highlight Card */}
          {next && (
            <div style={{
              background: '#161616',
              border: '1px solid #333333',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.2rem'
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {lang === 'en' ? 'Next Prayer' : 'Prochaine Prière'}
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {next.nameFr} — {next.time}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {lang === 'en' 
                  ? `in ${next.hoursLeft > 0 ? `${next.hoursLeft}h ` : ''}${next.minutesLeft} min`
                  : `dans ${next.hoursLeft > 0 ? `${next.hoursLeft}h ` : ''}${next.minutesLeft} min`}
              </div>
            </div>
          )}

          {/* Prayer List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {prayerNames.map((p) => {
              const isNext = next?.name === p.key;
              return (
                <div 
                  key={p.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: isNext ? 'rgba(255, 255, 255, 0.1)' : 'var(--bg-glass)',
                    border: isNext ? '1px solid var(--text-primary)' : '1px solid var(--border-subtle)',
                    fontWeight: isNext ? 700 : 500
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {isNext && <CheckCircle2 size={16} />}
                    <span>{lang === 'en' ? p.labelEn : p.labelFr}</span>
                  </div>
                  <span style={{ fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: 700 }}>
                    {times[p.key] || '--:--'}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            {lang === 'en' 
              ? 'Astronomical calculations adapted to your GPS location' 
              : 'Calculs astronomiques autonomes adaptés à vos coordonnées GPS'}
          </div>
        </div>
      </div>
    </div>
  );
}
