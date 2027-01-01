import React, { useState, useEffect } from 'react';
import { X, RotateCcw, Volume2, VolumeX, Smartphone } from 'lucide-react';
import { recordRecitation } from '../services/streakService';

export default function TasbihModal({ onClose, showToast, lang = 'fr' }) {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [vibrate, setVibrate] = useState(true);
  const [sound, setSound] = useState(false);

  const handleTap = () => {
    const nextCount = count + 1;
    setCount(nextCount);

    // Record streak progress
    recordRecitation();

    // Haptic vibration feedback on mobile devices
    if (vibrate && navigator.vibrate) {
      if (nextCount % target === 0) {
        navigator.vibrate([100, 50, 100]); // Long double pulse on completion
      } else {
        navigator.vibrate(35); // Short crisp tap pulse
      }
    }

    if (nextCount === target) {
      if (showToast) showToast(lang==='ar' ? `أتممت ${target} تسبيحة` : lang === 'en' ? `Target of ${target} completed! ✨` : `Objectif de ${target} accompli ! ✨`);
    }
  };

  const handleReset = () => {
    setCount(0);
  };

  const progress = target > 0 ? Math.min(100, (count / target) * 100) : 0;
  const strokeDashoffset = 283 - (283 * progress) / 100;

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={lang==='ar'?'المسبحة الإلكترونية':'Tasbih'}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
        <div className="modal-header">
          <span className="modal-title">{lang==='ar'?'المسبحة الإلكترونية':'📿 Tasbih — Chapelet Numérique'}</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        {/* Goal Selectors */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', margin: '0.5rem 0 1.5rem 0' }}>
          {[33, 100, 0].map((tVal) => (
            <button
              key={tVal}
              onClick={() => { setTarget(tVal); setCount(0); }}
              className={`filter-chip ${target === tVal ? 'active' : ''}`}
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem' }}
            >
              {tVal === 0 ? (lang==='ar' ? 'حر' : lang === 'en' ? 'Free' : 'Libre') : `${tVal}x`}
            </button>
          ))}
        </div>

        {/* Circular Haptic Tap Target */}
        <div style={{ position: 'relative', width: 200, height: 200, margin: '0 auto 1.5rem auto' }}>
          <svg width="200" height="200" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="6"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--text-primary)"
              strokeWidth="6"
              strokeDasharray="283"
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dashoffset 0.2s ease' }}
            />
          </svg>

          <button
            onClick={handleTap}
            style={{
              position: 'absolute',
              top: '15px',
              left: '15px',
              width: '170px',
              height: '170px',
              borderRadius: '50%',
              background: 'var(--bg-glass)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              userSelect: 'none',
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            <span style={{ fontSize: '3.2rem', fontWeight: 800, lineHeight: 1 }}>{count}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              {target > 0 ? `/ ${target}` : (lang==='ar' ? 'تكرارات' : lang === 'en' ? 'Taps' : 'Répétitions')}
            </span>
          </button>
        </div>

        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          <button
            className="icon-btn"
            onClick={handleReset}
            title={lang==='ar'?'تصفير العداد':'Réinitialiser'}
            style={{ width: 42, height: 42, borderRadius: '50%', border: '1px solid var(--border-color)' }}
          >
            <RotateCcw size={18} />
          </button>

          <button
            className="icon-btn"
            onClick={() => setVibrate(!vibrate)}
            title={lang==='ar'?'الاهتزاز':'Vibration Haptique'}
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              border: '1px solid var(--border-color)',
              background: vibrate ? 'rgba(255, 255, 255, 0.15)' : undefined
            }}
          >
            <Smartphone size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
          {lang==='ar' ? 'اضغط داخل الدائرة للتسبيح' : lang === 'en' ? 'Tap anywhere inside the ring. Mobile haptic vibration enabled.' : 'Touchez le cercle pour compter. Vibration haptique activée.'}
        </p>
      </div>
    </div>
  );
}
