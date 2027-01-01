import React, { useState, useEffect } from 'react';
import { Bell, BellOff, X, Share, PlusSquare, Smartphone, Info } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export default function NotificationSettings({ onClose, showToast, lang = 'fr' }) {
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [hasNotifSupport, setHasNotifSupport] = useState(true);
  const [deniedPermission, setDeniedPermission] = useState(false);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  useEffect(() => {
    // Detect iOS device
    const userAgent = window.navigator.userAgent || '';
    const iosDevice = /iPhone|iPad|iPod/.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iosDevice);

    // Detect standalone PWA mode
    const standaloneMode = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(standaloneMode);

    // Check Notification API support
    const supported = 'Notification' in window;
    setHasNotifSupport(supported);

    const saved = localStorage.getItem('duaa_notif_8am');
    if (saved === 'true' && supported && Notification.permission === 'granted') {
      setNotifEnabled(true);
    } else if (supported && Notification.permission === 'denied') {
      setDeniedPermission(true);
    }
  }, []);

  const requestNotificationPermission = async () => {
    // If Notification API is unsupported or if on iOS in regular browser tab
    if (!hasNotifSupport || (isIOS && !isStandalone)) {
      // Keep modal open and show PWA step guide directly in UI instead of crude browser alert
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setNotifEnabled(true);
        setDeniedPermission(false);
        localStorage.setItem('duaa_notif_8am', 'true');
        showToast(lang==='ar'?'تم تفعيل التذكير اليومي':lang === 'en' ? 'Daily 8:00 AM reminder enabled!' : 'Rappel quotidien activé pour 8h00 du matin !');

        try {
          new Notification(t.appTitle, {
            body: t.notifModalDesc,
            icon: '/duaa-icon-192.png'
          });
        } catch (_) {}
      } else {
        setNotifEnabled(false);
        setDeniedPermission(true);
        localStorage.setItem('duaa_notif_8am', 'false');
      }
    } catch (_) {
      setHasNotifSupport(false);
    }
  };

  const disableNotifications = () => {
    setNotifEnabled(false);
    localStorage.setItem('duaa_notif_8am', 'false');
    showToast(lang==='ar'?'تم إيقاف التذكير':lang === 'en' ? 'Reminder disabled.' : 'Rappel quotidien désactivé.');
  };

  // Condition to show iOS / PWA Installation guide
  const showIosGuide = isIOS && !isStandalone;

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={t.notifModalTitle}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={20} className="modal-title" />
            <span className="modal-title">{t.notifModalTitle}</span>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {t.notifModalDesc}
          </p>

          {/* Status Box */}
          <div style={{
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: notifEnabled ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                color: notifEnabled ? 'var(--text-primary)' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-color)'
              }}>
                {notifEnabled ? <Bell size={18} /> : <BellOff size={18} />}
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  {t.statusLabel} {notifEnabled ? t.statusEnabled : t.statusDisabled}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {notifEnabled ? t.statusEnabledSub : t.statusDisabledSub}
                </div>
              </div>
            </div>
          </div>

          {/* iOS Safari Special Step-by-Step Card */}
          {showIosGuide && (
            <div style={{
              background: '#161616',
              border: '1px solid #333333',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.88rem' }}>
                <Smartphone size={18} />
                {t.iosPwaTitle}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                {t.iosPwaSubtitle}
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                  <Share size={15} style={{ color: 'var(--text-primary)' }} />
                  <span>{t.iosPwaStep1}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                  <PlusSquare size={15} style={{ color: 'var(--text-primary)' }} />
                  <span>{t.iosPwaStep2}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                  <Bell size={15} style={{ color: 'var(--text-primary)' }} />
                  <span>{t.iosPwaStep3}</span>
                </div>
              </div>
            </div>
          )}

          {/* Denied permission notice */}
          {deniedPermission && !showIosGuide && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)'
            }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                {lang==='ar'?'اسمح بالإشعارات من إعدادات المتصفح':lang === 'en'
                  ? 'Notifications are blocked by your browser settings. Please enable notifications for this site in your browser settings.'
                  : 'Les notifications sont bloquées par votre navigateur. Autorisez-les dans les paramètres de votre navigateur.'}
              </div>
            </div>
          )}

          {/* Action Button */}
          {notifEnabled ? (
            <button className="btn-secondary" onClick={disableNotifications} style={{ color: '#ef4444' }}>
              <BellOff size={18} /> {t.disableNotifBtn}
            </button>
          ) : !showIosGuide ? (
            <button className="btn-primary" onClick={requestNotificationPermission}>
              <Bell size={18} /> {t.enableNotifBtn}
            </button>
          ) : (
            <button className="btn-secondary" onClick={onClose}>
              {lang==='ar'?'فهمت':lang === 'en' ? 'Got it' : 'J\'ai compris'}
            </button>
          )}

          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            {t.notifDisclaimer}
          </div>
        </div>
      </div>
    </div>
  );
}
