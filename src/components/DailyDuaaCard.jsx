import React, { useState } from 'react';
import { Heart, Copy, Share2, Check, ShieldCheck } from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { TRANSLATIONS } from '../i18n/translations';

export default function DailyDuaaCard({ duaa, isFavorite, onToggleFavorite, onShare, showToast, lang = 'fr' }) {
  const [copied, setCopied] = useState(false);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  if (!duaa) return null;

  const translationText = (lang === 'en' && duaa.english) ? duaa.english : duaa.french;
  const categoryText = lang === 'ar' ? duaa.categoryAr : (lang === 'en' && duaa.categoryEn) ? duaa.categoryEn : duaa.category;
  const benefitText = lang === 'ar' ? null : (lang === 'en' && duaa.benefitEn) ? duaa.benefitEn : duaa.benefit;

  const handleCopy = () => {
    const textToCopy = lang==='ar'?duaa.arabic:`${duaa.arabic}\n\n${duaa.transliteration}\n\n"${translationText}"\n\n- ${t.appTitle} (8:00 AM)`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    if (showToast) showToast(t.copiedToast);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="duaa-card">
      <div className="duaa-card-header">
        <span className="category-tag">{categoryText}</span>

        <div className="duaa-card-actions">
          <button 
            className="icon-btn" 
            onClick={() => onToggleFavorite(duaa.id)}
            title={lang==='ar' ? (isFavorite?'حذف من المفضلة':'إضافة إلى المفضلة') : isFavorite ? "Remove favorite" : "Add favorite"}
            style={{ background: isFavorite ? 'var(--text-primary)' : undefined, color: isFavorite ? 'var(--bg-primary)' : undefined }}
          >
            <Heart size={18} fill={isFavorite ? 'var(--bg-primary)' : 'none'} />
          </button>

          <button 
            className="icon-btn" 
            onClick={handleCopy}
            title={t.copyText}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
          </button>

          <button 
            className="icon-btn" 
            onClick={() => onShare(duaa)}
            title={t.shareBtn}
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>

      <div className="arabic-text">
        {duaa.arabic}
      </div>

      {lang !== 'ar' && <>
      <div className="transliteration">
        {duaa.transliteration}
      </div>

      <div className="french-translation">
        "{translationText}"
      </div>
      </>}

      {benefitText && (
        <div className="benefit-box">
          <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>{t.benefitLabel}</strong> {benefitText}
          </div>
        </div>
      )}

      <AudioPlayer duaa={duaa} textArabic={duaa.arabic} lang={lang} />

      {lang!=='ar' && duaa.tags && duaa.tags.length > 0 && (
        <div className="tags-list">
          {duaa.tags.map((tag, idx) => (
            <span key={idx} className="tag-item">#{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
}
