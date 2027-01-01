import React, { useState, useEffect } from 'react';
import { X, Coffee, ChevronRight, Star, Share2, Check } from 'lucide-react';

const KO_FI_URL = 'https://ko-fi.com/nbdhia';
const APP_URL = 'https://duaa-app.vercel.app/';

export default function SupportModal({ onClose, lang = 'fr' }) {
  const [amount, setAmount] = useState('');
  const [clicked, setClicked] = useState(false);
  const [sharedApp, setSharedApp] = useState(false);
  const isEn = lang === 'en';

  const handleShareApp = async () => {
    const shareData = {
      title: lang==='ar'?'دعاء اليوم':isEn ? 'DUAA — Islamic App' : 'DUAA — Application Islamique',
      text: lang==='ar'?'اكتشف تطبيق دعاء اليوم للأدعية والأذكار وقراءة القرآن':isEn
        ? 'Discover DUAA: Daily supplications at 8:00 AM, Morning & Evening Azkar, Holy Quran & Digital Tasbih ✨' 
        : 'Découvrez DUAA : Invocations quotidiennes à 8h00, Azkar du matin & du soir, Saint Coran et Tasbih numérique ✨',
      url: APP_URL
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (_) {}
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text}\n${APP_URL}`);
        setSharedApp(true);
        setTimeout(() => setSharedApp(false), 2500);
      } catch (_) {}
    }
  };

  const handleKofi = () => {
    setClicked(true);
    // Ko-fi accepts ?amount= in the URL
    const url = amount && !isNaN(amount) && Number(amount) > 0
      ? `${KO_FI_URL}?amount=${Number(amount)}`
      : KO_FI_URL;
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => setClicked(false), 2000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && amount) handleKofi();
  };

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang==='ar'?'دعم دعاء اليوم':isEn ? 'Support DUAA El Yom' : 'Soutenir DUAA El Yom'}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.82)',
        backdropFilter: 'blur(14px)',
        zIndex: 300,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        animation: 'fadeIn 0.2s ease-out',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: '24px 24px 0 0',
          width: '100%',
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '0 0 calc(1.5rem + env(safe-area-inset-bottom, 0px)) 0',
          boxShadow: '0 -16px 48px rgba(0,0,0,0.32)',
          position: 'relative',
          color: 'var(--text-primary)',
          animation: 'slideUp 0.25s cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        {/* Drag handle */}
        <div style={{
          width: 44, height: 5, background: 'var(--border-color)',
          borderRadius: 99, margin: '14px auto 0',
        }} />

        {/* Close */}
        <button onClick={onClose} aria-label="Close" style={{
          position: 'absolute', top: 16, insetInlineEnd: 16,
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-primary)', borderRadius: '50%',
          width: 36, height: 36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.2s',
        }}>
          <X size={18} />
        </button>

        {/* ── Hero ── */}
        <div style={{ textAlign: 'center', padding: '2rem 1.5rem 1.5rem' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--accent-soft)',
            border: '1.5px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.15rem',
          }}>
            <span style={{ fontSize: '1.9rem' }}>🤍</span>
          </div>

          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.55rem', fontWeight: 800,
            margin: '0 0 0.5rem',
            color: 'var(--text-primary)',
          }}>
            {lang==='ar'?'دعم دعاء اليوم':isEn ? 'Support DUAA El Yom' : 'Soutenir DUAA El Yom'}
          </h2>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.9rem', lineHeight: 1.7,
            maxWidth: 380, margin: '0 auto',
          }}>
            {lang==='ar'?'يساعد دعمك على تطوير التطبيق وإبقائه مجانيًا ومن دون إعلانات.':isEn
              ? 'This app is built and maintained by a single developer for the Muslim community. Your support keeps it free, ad-free and growing.'
              : 'Cette application est développée et maintenue par un seul développeur pour la communauté musulmane. Votre soutien la garde gratuite, sans pub et en évolution constante.'}
          </p>

          {/* Hadith */}
          <div style={{
            margin: '1.25rem auto 0', maxWidth: 400,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 16, padding: '1rem 1.25rem',
          }}>
            <p style={{
              fontFamily: "'Amiri', 'Scheherazade New', serif",
              fontSize: '1.25rem', direction: 'rtl', color: 'var(--accent)',
              marginBottom: '0.45rem', lineHeight: 1.9,
            }}>
              «مَن دَلَّ على خيرٍ فله مثلُ أجرِ فاعله»
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              {lang==='ar'?'رواه مسلم':isEn
                ? '"Whoever guides to good receives the same reward as the one who does it." — Muslim'
                : '«Celui qui guide vers le bien a une récompense identique à celui qui l\'accomplit.» — Muslim'}
            </p>
          </div>

          {/* Share App Action */}
          <button
            onClick={handleShareApp}
            style={{
              marginTop: '1rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              borderRadius: 99,
              padding: '0.55rem 1.1rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'border-color 0.16s ease',
            }}
          >
            {sharedApp ? <Check size={16} style={{ color: '#10b981' }} /> : <Share2 size={16} style={{ color: 'var(--accent)' }} />}
            {sharedApp 
              ? (lang==='ar'?'تم نسخ الرابط':isEn ? 'Link copied!' : 'Lien copié !')
              : (lang==='ar'?'شارك التطبيق مع أهلك وأصدقائك':isEn ? 'Share app with family & friends' : 'Partager l\'application avec vos proches')
            }
          </button>
        </div>


        {/* ── Free amount input ── */}
        <div style={{ padding: '0 1.5rem 1.25rem' }}>
          <p style={{
            fontSize: '0.75rem', fontWeight: 700,
            color: 'var(--text-muted)', textTransform: 'uppercase',
            letterSpacing: 0.8, marginBottom: '0.6rem',
          }}>
            {lang==='ar'?'اختر مبلغًا اختياريًا':isEn ? 'Choose your amount (optional)' : 'Choisissez votre montant (optionnel)'}
          </p>

          <div style={{ position: 'relative' }}>
            {/* Currency symbol */}
            <span style={{
              position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)',
              color: 'var(--accent)', fontWeight: 800, fontSize: '1.15rem', pointerEvents: 'none',
            }}>€</span>

            <input
              type="number"
              min="1"
              step="1"
              placeholder={lang==='ar'?'أدخل المبلغ':isEn ? 'Enter amount...' : 'Entrez un montant...'}
              value={amount}
              onChange={e => setAmount(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                width: '100%',
                background: 'var(--bg-card)',
                border: `1px solid ${amount ? 'var(--accent)' : 'var(--border-color)'}`,
                borderRadius: 14,
                padding: '0.9rem 1rem 0.9rem 2.6rem',
                color: 'var(--text-primary)',
                fontSize: '1.1rem',
                fontWeight: 700,
                outline: 'none',
                transition: 'border-color 0.2s ease',
              }}
            />

            {amount && (
              <button
                onClick={() => setAmount('')}
                aria-label="Clear"
                style={{
                  position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'var(--accent-soft)', border: 'none', color: 'var(--text-secondary)',
                  borderRadius: '50%', width: 28, height: 28,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: '0.8rem',
                }}
              >
                ✕
              </button>
            )}
          </div>

          {amount && !isNaN(amount) && Number(amount) > 0 && (
            <p style={{
              marginTop: '0.6rem', fontSize: '0.82rem',
              color: 'var(--accent)', textAlign: 'center', fontWeight: 600,
            }}>
              {lang==='ar'?`ستتبرع بمبلغ ${Number(amount).toFixed(2)} €`:isEn
                ? `You're about to donate €${Number(amount).toFixed(2)} on Ko-fi 🤍`
                : `Vous allez donner ${Number(amount).toFixed(2)}€ sur Ko-fi 🤍`}
            </p>
          )}
        </div>

        {/* ── Main CTA ── */}
        <div style={{ padding: '0 1.5rem' }}>
          <button
            onClick={handleKofi}
            style={{
              width: '100%',
              background: clicked
                ? 'linear-gradient(135deg, #10b981, #059669)'
                : 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: '#fff', border: 'none',
              borderRadius: 18, padding: '1rem 1.25rem',
              fontWeight: 800, fontSize: '1.05rem',
              cursor: 'pointer', transition: 'all 0.3s ease',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem',
              boxShadow: clicked
                ? '0 8px 25px rgba(16,185,129,0.4)'
                : '0 8px 30px rgba(245,158,11,0.4)',
              transform: clicked ? 'scale(0.98)' : 'scale(1)',
            }}
          >
            {clicked ? (
              <><Star size={20} /> {lang==='ar'?'جارٍ فتح Ko-fi':isEn ? 'Opening Ko-fi... ✨' : 'Ouverture de Ko-fi... ✨'}</>
            ) : (
              <><Coffee size={20} />
                {amount && Number(amount) > 0
                  ? (lang==='ar'?`تبرع عبر Ko-fi ${Number(amount).toFixed(2)} €`:isEn ? `Donate €${Number(amount).toFixed(2)} on Ko-fi` : `Donner ${Number(amount).toFixed(2)}€ sur Ko-fi`)
                  : (lang==='ar'?'الدعم عبر Ko-fi':isEn ? 'Support on Ko-fi' : 'Soutenir sur Ko-fi')
                }
                <ChevronRight size={18} />
              </>
            )}
          </button>

          <p style={{
            textAlign: 'center', marginTop: '0.85rem',
            fontSize: '0.77rem', color: 'rgba(255,255,255,0.3)',
          }}>
            {lang==='ar'?'شكرًا على دعمك 🤍':isEn
              ? 'Every contribution, big or small, is deeply appreciated 🤍'
              : 'Chaque contribution, grande ou petite, est profondément appréciée 🤍'}
          </p>
          <p style={{
            textAlign: 'center', marginTop: '0.3rem',
            fontFamily: "'Scheherazade New', serif",
            fontSize: '1rem', color: 'rgba(245,158,11,0.5)',
          }}>
            بارك الله فيكم
          </p>
        </div>

        <style>{`
          @keyframes slideUp {
            from { transform: translateY(50px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          input[type=number]::-webkit-inner-spin-button,
          input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
          input[type=number] { -moz-appearance: textfield; }
        `}</style>
      </div>
    </div>
  );
}
