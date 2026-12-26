import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Download, Share2, Copy, Check, Sparkles, Layers } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

function wrapText(ctx, text, maxWidth) {
  if (!text) return [];
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (let word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth) {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

export default function ShareModal({ duaa, onClose, showToast, lang = 'fr' }) {
  const [format, setFormat] = useState('square'); // 'square' (1:1) or 'story' (9:16)
  const [themeStyle, setThemeStyle] = useState('dark'); // 'dark', 'emerald', 'light'
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);
  const canvasRef = useRef(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  // Lock background scrolling and handle Escape key
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !duaa) return;
    const ctx = canvas.getContext('2d');

    const width = 1080;
    const height = format === 'square' ? 1080 : 1920;

    canvas.width = width;
    canvas.height = height;

    // ── 1. Background Styling ──────────────────────────────────────────────────
    if (themeStyle === 'dark') {
      // Pure deep luxury dark
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#0c0e12');
      grad.addColorStop(0.5, '#07080a');
      grad.addColorStop(1, '#020304');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle Outer border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, width - 56, height - 56);

      // Inner elegant frame
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, width - 72, height - 72);
    } else if (themeStyle === 'emerald') {
      // Deep spiritual emerald
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#051813');
      grad.addColorStop(0.5, '#0a261e');
      grad.addColorStop(1, '#03100c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, width - 56, height - 56);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.strokeRect(36, 36, width - 72, height - 72);
    } else {
      // Clean luxury light / pearl
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#f3f4f6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, width - 56, height - 56);

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
      ctx.lineWidth = 1;
      ctx.strokeRect(36, 36, width - 72, height - 72);
    }

    const maxTextWidth = width - 180;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const isLight = themeStyle === 'light';

    // ── 2. Category & Header ──────────────────────────────────────────────────
    const catText = lang==='ar'?duaa.categoryAr:(lang === 'en' && duaa.categoryEn ? duaa.categoryEn : duaa.category || 'DUAA').toUpperCase();
    const catHeight = 32;
    const gapCatToArabic = format === 'square' ? 44 : 64;

    // ── 3. Arabic Lines ───────────────────────────────────────────────────────
    ctx.font = '700 46px Amiri, Scheherazade New, serif';
    const arabicLines = wrapText(ctx, duaa.arabic, maxTextWidth);
    const arabicLineHeight = 88;
    const arabicTotalHeight = arabicLines.length * arabicLineHeight;

    // ── 4. Transliteration Lines ──────────────────────────────────────────────
    ctx.font = 'italic 23px Inter, sans-serif';
    const transliterationLines = lang==='ar'?[]:wrapText(ctx, duaa.transliteration || '', maxTextWidth);
    const transliterationLineHeight = 38;
    const transliterationTotalHeight = transliterationLines.length > 0 ? transliterationLines.length * transliterationLineHeight : 0;
    const gapArabicToTrans = transliterationTotalHeight > 0 ? (format === 'square' ? 36 : 48) : 0;

    // ── 5. Translation Lines ──────────────────────────────────────────────────
    ctx.font = '500 27px Inter, sans-serif';
    const rawTranslation = lang === 'en' && duaa.english ? duaa.english : duaa.french;
    const translationText = `« ${rawTranslation} »`;
    const translationLines = lang==='ar'?[]:wrapText(ctx, translationText, maxTextWidth);
    const translationLineHeight = 46;
    const translationTotalHeight = translationLines.length * translationLineHeight;
    const gapTransToTranslation = format === 'square' ? 36 : 52;

    // ── Calculate Vertical Centering ─────────────────────────────────────────
    const totalBlockHeight =
      catHeight +
      gapCatToArabic +
      arabicTotalHeight +
      (transliterationTotalHeight > 0 ? gapArabicToTrans + transliterationTotalHeight : 0) +
      gapTransToTranslation +
      translationTotalHeight;

    const minTop = format === 'square' ? 100 : 220;
    let currentY = Math.max(minTop, (height - totalBlockHeight) / 2 - (format === 'square' ? 15 : 35));

    // ── Draw 1. Category Tag ─────────────────────────────────────────────────
    ctx.font = '700 21px Inter, sans-serif';
    ctx.fillStyle = isLight ? '#4b5563' : (themeStyle === 'emerald' ? '#fbbf24' : '#f59e0b');
    ctx.fillText(`✦  ${catText}  ✦`, width / 2, currentY);
    currentY += catHeight + gapCatToArabic;

    // ── Draw 2. Arabic Text ──────────────────────────────────────────────────
    ctx.font = '700 46px Amiri, Scheherazade New, serif';
    ctx.fillStyle = isLight ? '#111827' : '#ffffff';
    for (let line of arabicLines) {
      ctx.fillText(line, width / 2, currentY);
      currentY += arabicLineHeight;
    }

    // ── Draw 3. Transliteration Text ─────────────────────────────────────────
    if (transliterationLines.length > 0) {
      currentY += gapArabicToTrans;
      ctx.font = 'italic 23px Inter, sans-serif';
      ctx.fillStyle = isLight ? '#6b7280' : 'rgba(255, 255, 255, 0.65)';
      for (let line of transliterationLines) {
        ctx.fillText(line, width / 2, currentY);
        currentY += transliterationLineHeight;
      }
    }

    // ── Draw 4. Translation Text ─────────────────────────────────────────────
    currentY += gapTransToTranslation;
    ctx.font = '500 27px Inter, sans-serif';
    ctx.fillStyle = isLight ? '#1f2937' : '#f3f4f6';
    for (let line of translationLines) {
      ctx.fillText(line, width / 2, currentY);
      currentY += translationLineHeight;
    }

    // ── Draw Footer Watermark ────────────────────────────────────────────────
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 20px Inter, sans-serif';
    ctx.fillStyle = isLight ? '#9ca3af' : 'rgba(255, 255, 255, 0.38)';
    const footerY = height - (format === 'square' ? 65 : 120);
    ctx.fillText(t.watermarkText, width / 2, footerY);
  }, [duaa, format, themeStyle, lang]);

  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => drawCanvas());
    } else {
      drawCanvas();
    }
  }, [drawCanvas]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `duaa-${duaa.id || 'partage'}-${format}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    if (showToast) showToast(t.downloadToast);
  };

  const handleWebShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob(async (blob) => {
      if (blob && navigator.share && navigator.canShare && navigator.canShare({ files: [new File([blob], 'duaa.png', { type: 'image/png' })] })) {
        try {
          const file = new File([blob], 'duaa.png', { type: 'image/png' });
          await navigator.share({
            title: t.shareTitle,
            text: lang==='ar'?duaa.arabic:`${duaa.arabic}\n\n${duaa.transliteration ? duaa.transliteration + '\n\n' : ''}« ${lang === 'en' && duaa.english ? duaa.english : duaa.french} »\n\n— DUAA App (duaa-app.vercel.app)`,
            files: [file]
          });
        } catch (_) {}
      } else {
        handleDownload();
      }
    });
  };

  const handleCopyText = async () => {
    const text = lang==='ar'?duaa.arabic:`${duaa.arabic}\n\n${duaa.transliteration ? duaa.transliteration + '\n\n' : ''}« ${lang === 'en' && duaa.english ? duaa.english : duaa.french} »\n\n— DUAA App (duaa-app.vercel.app)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      if (showToast) showToast(t.copiedToast);
      setTimeout(() => setCopiedText(false), 2000);
    } catch (_) {}
  };

  const handleCopyImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob(async (blob) => {
      if (blob && navigator.clipboard && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          setCopiedImg(true);
          if (showToast) showToast(t.imageCopiedToast || t.copiedToast);
          setTimeout(() => setCopiedImg(false), 2000);
        } catch (_) {
          handleDownload();
        }
      } else {
        handleDownload();
      }
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={19} style={{ color: 'var(--text-primary)' }} />
            <span className="modal-title">{t.shareTitle}</span>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Format Selectors */}
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
            <button
              onClick={() => setFormat('square')}
              className={`filter-chip ${format === 'square' ? 'active' : ''}`}
            >
              {t.formatSquare}
            </button>
            <button
              onClick={() => setFormat('story')}
              className={`filter-chip ${format === 'story' ? 'active' : ''}`}
            >
              {t.formatStory}
            </button>
          </div>

          {/* Theme Style Selectors */}
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
            <button
              onClick={() => setThemeStyle('dark')}
              className={`chip ${themeStyle === 'dark' ? 'active' : ''}`}
              style={{ fontSize: '0.78rem' }}
            >
              {t.themeDark}
            </button>
            <button
              onClick={() => setThemeStyle('emerald')}
              className={`chip ${themeStyle === 'emerald' ? 'active' : ''}`}
              style={{ fontSize: '0.78rem' }}
            >
              {t.themeEmerald}
            </button>
            <button
              onClick={() => setThemeStyle('light')}
              className={`chip ${themeStyle === 'light' ? 'active' : ''}`}
              style={{ fontSize: '0.78rem' }}
            >
              {t.themeLight}
            </button>
          </div>

          {/* Live Card Canvas Preview */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: themeStyle === 'light' ? '#e5e7eb' : '#030303',
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem',
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4)',
              border: '1px solid var(--border-color)',
              minHeight: '260px',
              transition: 'background 0.2s ease',
            }}
          >
            <canvas
              ref={canvasRef}
              style={{
                maxWidth: '100%',
                maxHeight: format === 'square' ? '280px' : '360px',
                borderRadius: '8px',
                objectFit: 'contain',
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
              }}
            />
          </div>

          {/* Main Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <button className="btn-secondary" onClick={handleDownload} title={t.downloadImage}>
              <Download size={17} /> {t.downloadImage}
            </button>
            <button className="btn-primary" onClick={handleWebShare} title="Partager l'invocation">
              <Share2 size={17} /> {t.shareBtn}
            </button>
          </div>

          {/* Secondary Quick Copy Options */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <button className="btn-secondary" onClick={handleCopyText} style={{ fontSize: '0.8rem', padding: '0.55rem 0.75rem' }}>
              {copiedText ? <Check size={15} style={{ color: '#10b981' }} /> : <Copy size={15} />}
              {copiedText ? t.copiedToast : t.copyText}
            </button>
            <button className="btn-secondary" onClick={handleCopyImage} style={{ fontSize: '0.8rem', padding: '0.55rem 0.75rem' }}>
              {copiedImg ? <Check size={15} style={{ color: '#10b981' }} /> : <Layers size={15} />}
              {copiedImg ? t.imageCopiedToast : t.copyImage}
            </button>
          </div>

          {/* Share App Link */}
          <button
            onClick={async () => {
              const text = lang==='ar'?'تطبيق دعاء اليوم للأدعية والأذكار وقراءة القرآن':lang === 'en'
                ? 'Discover DUAA: Daily supplications at 8:00 AM, Morning & Evening Azkar, Holy Quran & Prayer times ✨'
                : 'Découvrez DUAA : Invocations quotidiennes à 8h00, Azkar du matin & du soir, Saint Coran et horaires de prière ✨';
              const url = 'https://duaa-app.vercel.app/';
              if (navigator.share) {
                try {
                  await navigator.share({ title: lang==='ar'?'دعاء اليوم':'Duaa El Yom', text, url });
                } catch (_) {}
              } else {
                try {
                  await navigator.clipboard.writeText(`${text}\n${url}`);
                  if (showToast) showToast(t.copiedToast);
                } catch (_) {}
              }
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '0.78rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.25rem',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <Share2 size={13} />
            <span>{lang==='ar'?'مشاركة رابط التطبيق':lang === 'en' ? 'Share App link (with social banner preview)' : 'Partager le lien de l\'application (avec bannière)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
