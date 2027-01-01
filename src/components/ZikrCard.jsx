import React, { useState } from 'react';
import { Heart, Copy, Share2, Check, ShieldCheck, RotateCcw } from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { TRANSLATIONS } from '../i18n/translations';

export default function ZikrCard({ zikr, isFavorite, onToggleFavorite, onShare, onRecite, showToast, lang = 'fr' }) {
  const [currentCount, setCurrentCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  const targetCount = zikr.count || 1;
  const isCompleted = currentCount >= targetCount;

  const translationText = (lang === 'en' && zikr.english) ? zikr.english : zikr.french;
  const categoryText = lang === 'ar' ? zikr.categoryAr : (lang === 'en' && zikr.categoryEn) ? zikr.categoryEn : zikr.category;
  const benefitText = lang === 'ar' ? null : (lang === 'en' && zikr.benefitEn) ? zikr.benefitEn : zikr.benefit;

  const handleIncrement = () => {
    if (currentCount < targetCount) {
      const next = currentCount + 1;
      setCurrentCount(next);
      if (onRecite) onRecite();
      if (next === targetCount && showToast) {
        showToast(t.completedTitle);
      }
    }
  };

  const handleReset = (e) => {
    e.stopPropagation();
    setCurrentCount(0);
  };

  const handleCopy = () => {
    const textToCopy = lang==='ar'?zikr.arabic:`${zikr.arabic}\n\n${zikr.transliteration}\n\n"${translationText}"\n\n- ${t.appTitle}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    if (showToast) showToast(t.copiedToast);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`duaa-card ${isCompleted ? 'completed-card' : ''}`} style={{
      borderColor: isCompleted ? 'var(--text-primary)' : undefined,
      boxShadow: isCompleted ? '0 0 20px rgba(255, 255, 255, 0.15)' : undefined
    }}>
      <div className="duaa-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="category-tag">{categoryText}</span>
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: 'var(--text-secondary)',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-color)',
            padding: '0.2rem 0.6rem',
            borderRadius: 'var(--radius-full)'
          }}>
            {t.repeatCount.replace('{count}', targetCount)}
          </span>
        </div>

        <div className="duaa-card-actions">
          <button 
            className="icon-btn" 
            onClick={() => onToggleFavorite(zikr.id)}
            title={lang==='ar' ? (isFavorite?'حذف من المفضلة':'إضافة إلى المفضلة') : isFavorite ? "Remove favorite" : "Add favorite"}
            style={{ background: isFavorite ? 'var(--text-primary)' : undefined, color: isFavorite ? 'var(--bg-primary)' : undefined }}
          >
            <Heart size={18} fill={isFavorite ? 'var(--bg-primary)' : 'none'} />
          </button>

          <button className="icon-btn" onClick={handleCopy} title={t.copyText}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
          </button>

          <button className="icon-btn" onClick={() => onShare(zikr)} title={t.shareBtn}>
            <Share2 size={18} />
          </button>
        </div>
      </div>

      <div className="arabic-text">
        {zikr.arabic}
      </div>

      {lang !== 'ar' && <>
      <div className="transliteration">
        {zikr.transliteration}
      </div>

      <div className="french-translation">
        "{translationText}"
      </div>
      </>}

      {benefitText && (
        <div className="benefit-box">
          <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>{t.vertuLabel}</strong> {benefitText}
          </div>
        </div>
      )}

      {/* Interactive Repetition Counter */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: isCompleted ? 'var(--bg-glass)' : 'var(--bg-glass)',
        border: `1px solid ${isCompleted ? 'var(--text-primary)' : 'var(--border-subtle)'}`,
        borderRadius: 'var(--radius-md)',
        padding: '0.75rem 1rem',
        cursor: isCompleted ? 'default' : 'pointer',
        transition: 'var(--transition)'
      }} onClick={handleIncrement}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: isCompleted ? 'var(--text-primary)' : 'var(--bg-glass)',
            border: `2px solid ${isCompleted ? 'var(--text-primary)' : 'var(--border-color)'}`,
            color: isCompleted ? 'var(--bg-primary)' : 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1rem',
            boxShadow: isCompleted ? '0 0 15px rgba(255,255,255,0.2)' : 'none'
          }}>
            {isCompleted ? <Check size={24} /> : `${currentCount}/${targetCount}`}
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {isCompleted ? t.completedTitle : t.counterTitle}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {isCompleted ? t.completedSubtitle.replace('{count}', targetCount) : t.counterSubtitle}
            </div>
          </div>
        </div>

        {currentCount > 0 && (
          <button 
            className="icon-btn" 
            onClick={handleReset}
            title={lang==='ar'?'تصفير العداد':'Reset counter'}
            style={{ width: 34, height: 34 }}
          >
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      <AudioPlayer duaa={zikr} textArabic={zikr.arabic} lang={lang} />
    </div>
  );
}
