import React, { useState } from 'react';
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
        ? 'Discover DUAA: Daily supplications at 8:00 AM, Morning & Evening Azkar, Holy Quran & Prayer times ✨' 
        : 'Découvrez DUAA : Invocations quotidiennes à 8h00, Azkar du matin & du soir, Saint Coran et horaires de prière ✨',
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

  return (
    <div
      onClick={onClose}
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
          background: 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 60%, #0b0f19 100%)',
          border: '1px solid rgba(245,158,11,0.28)',
          borderRadius: '28px 28px 0 0',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '0 0 calc(1.5rem + env(safe-area-inset-bottom, 0px)) 0',
          boxShadow: '0 -20px 60px rgba(0,0,0,0.7), 0 0 50px rgba(245,158,11,0.08)',
          position: 'relative',
          animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Drag handle */}
        <div style={{
          width: 44, height: 5, background: 'rgba(255,255,255,0.18)',
          borderRadius: 99, margin: '14px auto 0',
        }} />

        {/* Close */}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16,
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.12)',
          color: '#fff', borderRadius: '50%',
          width: 36, height: 36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.2s',
        }}>
          <X size={18} />
        </button>

        {/* ── Hero ── */}
        <div style={{ textAlign: 'center', padding: '2rem 1.5rem 1.5rem' }}>
          <div style={{
            width: 76, height: 76, borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(245,158,11,0.18), rgba(139,92,246,0.18))',
            border: '2px solid rgba(245,158,11,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem',
            boxShadow: '0 0 30px rgba(245,158,11,0.15)',
          }}>
            <span style={{ fontSize: '2rem' }}>🤍</span>
          </div>

          <h2 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: '1.7rem', fontWeight: 800,
            margin: '0 0 0.5rem',
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #d97706)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {lang==='ar'?'دعم دعاء اليوم':isEn ? 'Support DUAA El Yom' : 'Soutenir DUAA El Yom'}
          </h2>

          <p style={{
            color: 'rgba(255,255,255,0.65)',
            fontSize: '0.92rem', lineHeight: 1.75,
            maxWidth: 370, margin: '0 auto',
          }}>
            {lang==='ar'?'يساعد دعمك على تطوير التطبيق وإبقائه مجانيًا ومن دون إعلانات.':isEn
              ? 'This app is built and maintained by a single developer for the Muslim community. Your support keeps it free, ad-free and growing.'
              : 'Cette application est développée et maintenue par un seul développeur pour la communauté musulmane. Votre soutien la garde gratuite, sans pub et en évolution constante.'}
          </p>

          {/* Hadith */}
          <div style={{
            margin: '1.25rem auto 0', maxWidth: 380,
            background: 'rgba(245,158,11,0.07)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 16, padding: '1rem 1.25rem',
          }}>
            <p style={{
              fontFamily: "'Scheherazade New', serif",
              fontSize: '1.2rem', direction: 'rtl', color: '#fbbf24',
              marginBottom: '0.5rem', lineHeight: 2,
            }}>
              «مَن دَلَّ على خيرٍ فله مثلُ أجرِ فاعله»
            </p>
            <p style={{ fontSize: '0.77rem', color: 'rgba(255,255,255,0.45)', fontStyle: 'italic' }}>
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
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              color: '#ffffff',
              borderRadius: 99,
              padding: '0.55rem 1.1rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {sharedApp ? <Check size={16} style={{ color: '#10b981' }} /> : <Share2 size={16} style={{ color: '#f59e0b' }} />}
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
            color: 'rgba(255,255,255,0.38)', textTransform: 'uppercase',
            letterSpacing: 1, marginBottom: '0.65rem',
          }}>
            {lang==='ar'?'اختر مبلغًا اختياريًا':isEn ? '✏️ Choose your amount (optional)' : '✏️ Choisissez votre montant (optionnel)'}
          </p>

          <div style={{ position: 'relative' }}>
            {/* Currency symbol */}
            <span style={{
              position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)',
              color: '#f59e0b', fontWeight: 800, fontSize: '1.2rem', pointerEvents: 'none',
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
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${amount ? 'rgba(245,158,11,0.55)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 16,
                padding: '1rem 1rem 1rem 2.75rem',
                color: '#fff',
                fontSize: '1.2rem',
                fontWeight: 700,
                outline: 'none',
                transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
                boxShadow: amount ? '0 0 20px rgba(245,158,11,0.12)' : 'none',
              }}
            />

            {amount && (
              <button
                onClick={() => setAmount('')}
                style={{
                  position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.5)',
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
              color: 'rgba(245,158,11,0.75)', textAlign: 'center',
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
