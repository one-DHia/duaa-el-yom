import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Download, Share2, Copy, Check, Sparkles, Layers, Link2, MessageCircle, Send } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

const APP_URL = 'https://duaa-app.vercel.app';

const THEMES = {
  sepia: {
    labelFr: 'Sépia',
    labelEn: 'Sepia',
    labelAr: 'دافئ',
    swatch: '#e8d8bc',
    bgStops: ['#fbf6ec', '#f3e7d0', '#ead9ba'],
    glow: 'rgba(180, 83, 9, 0.08)',
    outerBorder: 'rgba(120, 72, 24, 0.22)',
    innerBorder: 'rgba(180, 83, 9, 0.4)',
    accent: '#9a5b13',
    arabic: '#2b1b0e',
    translit: '#6e563f',
    translation: '#3c2817',
    muted: 'rgba(72, 49, 28, 0.55)',
    previewBg: '#dfd1b8',
  },
  dark: {
    labelFr: 'Nuit',
    labelEn: 'Night',
    labelAr: 'داكن',
    swatch: '#111318',
    bgStops: ['#0f1218', '#090b0f', '#040507'],
    glow: 'rgba(245, 158, 11, 0.12)',
    outerBorder: 'rgba(255, 255, 255, 0.09)',
    innerBorder: 'rgba(245, 158, 11, 0.34)',
    accent: '#f59e0b',
    arabic: '#ffffff',
    translit: 'rgba(255, 255, 255, 0.66)',
    translation: '#f3f4f6',
    muted: 'rgba(255, 255, 255, 0.42)',
    previewBg: '#030303',
  },
  emerald: {
    labelFr: 'Émeraude',
    labelEn: 'Emerald',
    labelAr: 'زمردي',
    swatch: '#0a3327',
    bgStops: ['#062019', '#0b3328', '#041410'],
    glow: 'rgba(251, 191, 36, 0.11)',
    outerBorder: 'rgba(251, 191, 36, 0.22)',
    innerBorder: 'rgba(251, 191, 36, 0.45)',
    accent: '#fbbf24',
    arabic: '#ffffff',
    translit: 'rgba(236, 253, 245, 0.72)',
    translation: '#ecfdf5',
    muted: 'rgba(236, 253, 245, 0.48)',
    previewBg: '#03120d',
  },
  light: {
    labelFr: 'Clair',
    labelEn: 'Light',
    labelAr: 'فاتح',
    swatch: '#f9fafb',
    bgStops: ['#ffffff', '#f8fafc', '#f1f5f9'],
    glow: 'rgba(180, 83, 9, 0.05)',
    outerBorder: '#e2e8f0',
    innerBorder: 'rgba(180, 83, 9, 0.26)',
    accent: '#b45309',
    arabic: '#0f172a',
    translit: '#64748b',
    translation: '#1e293b',
    muted: '#94a3b8',
    previewBg: '#e2e8f0',
  },
};

const FORMATS = {
  square: { width: 1080, height: 1080, labelFr: 'Carré 1:1', labelEn: 'Square 1:1', labelAr: 'مربع 1:1' },
  story: { width: 1080, height: 1920, labelFr: 'Story 9:16', labelEn: 'Story 9:16', labelAr: 'ستوري 9:16' },
  wide: { width: 1200, height: 675, labelFr: 'Bannière 16:9', labelEn: 'Banner 16:9', labelAr: 'عريض 16:9' },
};

function wrapText(ctx, text, maxWidth) {
  if (!text) return [];
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let currentLine = '';

  for (const word of words) {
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

function drawCornerOrnaments(ctx, width, height, color, margin = 44, size = 26) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  const corners = [
    [margin, margin, 1, 1],
    [width - margin, margin, -1, 1],
    [margin, height - margin, 1, -1],
    [width - margin, height - margin, -1, -1],
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * size, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + dx * 10, y + dy * 10, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export default function ShareModal({ duaa, onClose, showToast, lang = 'fr' }) {
  const [format, setFormat] = useState('square');
  const [themeStyle, setThemeStyle] = useState('sepia');
  const [cardLang, setCardLang] = useState(lang);
  const [showTranslit, setShowTranslit] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const canvasRef = useRef(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;
  const ar = lang === 'ar';
  const en = lang === 'en';
  const cardAr = cardLang === 'ar';
  const cardEn = cardLang === 'en';
  const cardT = TRANSLATIONS[cardLang] || TRANSLATIONS.fr;

  const shareUrl = duaa?.id
    ? `${APP_URL}${cardLang === 'fr' ? '/' : `/${cardLang}`}?duaa=${encodeURIComponent(duaa.id)}`
    : `${APP_URL}${cardLang === 'fr' ? '/' : `/${cardLang}`}`;

  const rawTranslation = cardEn && duaa?.english ? duaa.english : duaa?.french || '';

  const buildShareText = useCallback(() => {
    if (!duaa) return '';
    if (cardAr) {
      return `${duaa.arabic}\n\n— دعاء اليوم\n${shareUrl}`;
    }
    const parts = [duaa.arabic];
    if (showTranslit && duaa.transliteration) parts.push(duaa.transliteration);
    if (showTranslation && rawTranslation) parts.push(`« ${rawTranslation} »`);
    parts.push(`— Duaa El Yom\n${shareUrl}`);
    return parts.join('\n\n');
  }, [duaa, cardAr, showTranslit, showTranslation, rawTranslation, shareUrl]);

  // Lock background scrolling (both html & body) and handle Escape key
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !duaa) return;
    const ctx = canvas.getContext('2d');

    const { width, height } = FORMATS[format] || FORMATS.square;
    const palette = THEMES[themeStyle] || THEMES.sepia;

    canvas.width = width;
    canvas.height = height;

    // 1. Background gradient + subtle radial glow
    const grad = ctx.createLinearGradient(0, 0, width * 0.25, height);
    grad.addColorStop(0, palette.bgStops[0]);
    grad.addColorStop(0.5, palette.bgStops[1]);
    grad.addColorStop(1, palette.bgStops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const radial = ctx.createRadialGradient(
      width / 2,
      height * 0.42,
      20,
      width / 2,
      height * 0.42,
      Math.max(width, height) * 0.55
    );
    radial.addColorStop(0, palette.glow);
    radial.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);

    // 2. Double decorative frame + Islamic corner ornaments
    ctx.strokeStyle = palette.outerBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    ctx.strokeStyle = palette.innerBorder;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, width - 72, height - 72);

    drawCornerOrnaments(ctx, width, height, palette.accent, 48, format === 'wide' ? 20 : 28);

    const maxTextWidth = width - (format === 'wide' ? 200 : 180);
    const topSafe = format === 'wide' ? 80 : format === 'story' ? 190 : 105;
    const bottomSafe = format === 'wide' ? 95 : format === 'story' ? 190 : 115;
    const availableHeight = height - topSafe - bottomSafe;

    const catText = cardAr
      ? (duaa.categoryAr || 'دعاء اليوم')
      : (cardEn && duaa.categoryEn ? duaa.categoryEn : duaa.category || 'DUAA').toUpperCase();

    const includeTranslit = !cardAr && showTranslit && Boolean(duaa.transliteration);
    const includeTranslation = !cardAr && showTranslation && Boolean(rawTranslation);

    // 3. Auto-fit typography so long duaas never overflow the card
    let scale = format === 'wide' ? 0.84 : format === 'story' ? 1.06 : 1;
    let layout = null;

    for (let attempt = 0; attempt < 18; attempt++) {
      const catSize = Math.round(20 * scale);
      const arabicSize = Math.max(22, Math.round(46 * scale));
      const arabicLH = Math.round(arabicSize * 1.88);
      const translitSize = Math.max(15, Math.round(22 * scale));
      const translitLH = Math.round(translitSize * 1.58);
      const transSize = Math.max(16, Math.round(26 * scale));
      const transLH = Math.round(transSize * 1.6);

      ctx.font = `700 ${arabicSize}px Amiri, "Scheherazade New", serif`;
      const arabicLines = wrapText(ctx, duaa.arabic, maxTextWidth);

      ctx.font = `italic ${translitSize}px Inter, sans-serif`;
      const translitLines = includeTranslit ? wrapText(ctx, duaa.transliteration, maxTextWidth) : [];

      ctx.font = `500 ${transSize}px Inter, sans-serif`;
      const translationLines = includeTranslation ? wrapText(ctx, `« ${rawTranslation} »`, maxTextWidth) : [];

      const gapCat = Math.round(36 * scale);
      const dividerGap = (translitLines.length > 0 || translationLines.length > 0) ? Math.round(34 * scale) : 0;
      const gapTrans = translitLines.length > 0 && translationLines.length > 0 ? Math.round(24 * scale) : 0;

      const totalHeight =
        catSize +
        gapCat +
        arabicLines.length * arabicLH +
        dividerGap +
        translitLines.length * translitLH +
        gapTrans +
        translationLines.length * transLH;

      layout = {
        catSize,
        arabicSize,
        arabicLH,
        translitSize,
        translitLH,
        transSize,
        transLH,
        arabicLines,
        translitLines,
        translationLines,
        gapCat,
        dividerGap,
        gapTrans,
        totalHeight,
      };

      if (totalHeight <= availableHeight || scale <= 0.48) break;
      scale *= 0.91;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    let currentY = topSafe + Math.max(0, (availableHeight - layout.totalHeight) / 2);

    // 4. Category pill label
    ctx.font = `700 ${layout.catSize}px Inter, sans-serif`;
    ctx.fillStyle = palette.accent;
    ctx.fillText(`✦  ${catText}  ✦`, width / 2, currentY);
    currentY += layout.catSize + layout.gapCat;

    // 5. Arabic calligraphy
    ctx.font = `700 ${layout.arabicSize}px Amiri, "Scheherazade New", serif`;
    ctx.fillStyle = palette.arabic;
    for (const line of layout.arabicLines) {
      ctx.fillText(line, width / 2, currentY);
      currentY += layout.arabicLH;
    }

    // 6. Decorative divider
    if (layout.dividerGap > 0) {
      const divY = currentY + layout.dividerGap * 0.42;
      ctx.strokeStyle = palette.innerBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 110, divY);
      ctx.lineTo(width / 2 - 22, divY);
      ctx.moveTo(width / 2 + 22, divY);
      ctx.lineTo(width / 2 + 110, divY);
      ctx.stroke();

      ctx.font = '600 16px Inter, sans-serif';
      ctx.fillStyle = palette.accent;
      ctx.fillText('✦', width / 2, divY - 10);
      currentY += layout.dividerGap;
    }

    // 7. Transliteration
    if (layout.translitLines.length > 0) {
      ctx.font = `italic ${layout.translitSize}px Inter, sans-serif`;
      ctx.fillStyle = palette.translit;
      for (const line of layout.translitLines) {
        ctx.fillText(line, width / 2, currentY);
        currentY += layout.translitLH;
      }
      currentY += layout.gapTrans;
    }

    // 8. Translation
    if (layout.translationLines.length > 0) {
      ctx.font = `500 ${layout.transSize}px Inter, sans-serif`;
      ctx.fillStyle = palette.translation;
      for (const line of layout.translationLines) {
        ctx.fillText(line, width / 2, currentY);
        currentY += layout.transLH;
      }
    }

    // 9. Brand footer watermark
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${format === 'wide' ? 18 : 20}px Outfit, Inter, sans-serif`;
    ctx.fillStyle = palette.muted;
    const footerY = height - (format === 'wide' ? 48 : format === 'story' ? 110 : 60);
    ctx.fillText(cardT.watermarkText || 'DUAA EL YOM • duaa-app.vercel.app', width / 2, footerY);
  }, [duaa, format, themeStyle, showTranslit, showTranslation, cardAr, cardEn, rawTranslation, cardT.watermarkText]);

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
      const shareText = buildShareText();
      if (
        blob &&
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [new File([blob], 'duaa.png', { type: 'image/png' })] })
      ) {
        try {
          const file = new File([blob], 'duaa.png', { type: 'image/png' });
          await navigator.share({
            title: t.shareTitle,
            text: shareText,
            files: [file],
          });
          return;
        } catch (_) {}
      }
      if (navigator.share) {
        try {
          await navigator.share({ title: t.shareTitle, text: shareText, url: shareUrl });
          return;
        } catch (_) {}
      }
      handleDownload();
    });
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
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
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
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

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      if (showToast) showToast(ar ? 'تم نسخ الرابط' : en ? 'Link copied!' : 'Lien copié !');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (_) {}
  };

  const openSocial = (platform) => {
    const text = encodeURIComponent(buildShareText());
    const url = encodeURIComponent(shareUrl);
    const urls = {
      whatsapp: `https://wa.me/?text=${text}`,
      telegram: `https://t.me/share/url?url=${url}&text=${text}`,
      x: `https://twitter.com/intent/tweet?text=${text}`,
    };
    window.open(urls[platform], '_blank', 'noopener,noreferrer');
  };

  const activePalette = THEMES[themeStyle] || THEMES.sepia;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.shareTitle}
      style={{ overscrollBehavior: 'none', touchAction: 'none' }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '500px', maxHeight: '92vh', overflowY: 'auto', overscrollBehavior: 'contain', touchAction: 'pan-y' }}
      >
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Format Selectors */}
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {Object.entries(FORMATS).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setFormat(key)}
                className={`filter-chip ${format === key ? 'active' : ''}`}
                style={{ fontSize: '0.78rem' }}
              >
                {ar ? cfg.labelAr : en ? cfg.labelEn : cfg.labelFr}
              </button>
            ))}
          </div>

          {/* Theme Swatches */}
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {Object.entries(THEMES).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setThemeStyle(key)}
                className={`chip ${themeStyle === key ? 'active' : ''}`}
                style={{ fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: '50%',
                    background: cfg.swatch,
                    border: '1px solid rgba(128,128,128,0.45)',
                    display: 'inline-block',
                  }}
                />
                {ar ? cfg.labelAr : en ? cfg.labelEn : cfg.labelFr}
              </button>
            ))}
          </div>

          {/* Card Language Selector (FR / EN / AR) */}
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
            {[
              { id: 'fr', label: 'FR' },
              { id: 'en', label: 'EN' },
              { id: 'ar', label: 'العربية' },
            ].map((l) => (
              <button
                key={l.id}
                onClick={() => setCardLang(l.id)}
                className={`chip ${cardLang === l.id ? 'active' : ''}`}
                style={{ fontSize: '0.75rem', padding: '0.28rem 0.65rem' }}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Content Toggles (FR/EN card) */}
          {!cardAr && (duaa?.transliteration || rawTranslation) && (
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              {duaa?.transliteration && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={showTranslit} onChange={(e) => setShowTranslit(e.target.checked)} />
                  {en ? 'Transliteration' : 'Phonétique'}
                </label>
              )}
              {rawTranslation && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={showTranslation} onChange={(e) => setShowTranslation(e.target.checked)} />
                  {en ? 'Translation' : 'Traduction'}
                </label>
              )}
            </div>
          )}

          {/* Live Card Canvas Preview */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: activePalette.previewBg,
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem',
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.28)',
              border: '1px solid var(--border-color)',
              minHeight: '220px',
              transition: 'background 0.2s ease',
            }}
          >
            <canvas
              ref={canvasRef}
              style={{
                maxWidth: '100%',
                maxHeight: format === 'story' ? '330px' : format === 'wide' ? '220px' : '270px',
                borderRadius: '8px',
                objectFit: 'contain',
                boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
              }}
            />
          </div>

          {/* Primary Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
            <button className="btn-secondary" onClick={handleDownload}>
              <Download size={16} /> {t.downloadImage}
            </button>
            <button className="btn-primary" onClick={handleWebShare}>
              <Share2 size={16} /> {t.shareBtn}
            </button>
          </div>

          {/* Quick Copy Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <button className="btn-secondary" onClick={handleCopyText} style={{ fontSize: '0.76rem', padding: '0.5rem 0.45rem' }}>
              {copiedText ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
              {copiedText ? (ar ? 'تم' : 'OK') : (ar ? 'النص' : en ? 'Text' : 'Texte')}
            </button>
            <button className="btn-secondary" onClick={handleCopyImage} style={{ fontSize: '0.76rem', padding: '0.5rem 0.45rem' }}>
              {copiedImg ? <Check size={14} style={{ color: '#10b981' }} /> : <Layers size={14} />}
              {copiedImg ? (ar ? 'تم' : 'OK') : (ar ? 'الصورة' : en ? 'Image' : 'Image')}
            </button>
            <button className="btn-secondary" onClick={handleCopyLink} style={{ fontSize: '0.76rem', padding: '0.5rem 0.45rem' }}>
              {copiedLink ? <Check size={14} style={{ color: '#10b981' }} /> : <Link2 size={14} />}
              {copiedLink ? (ar ? 'تم' : 'OK') : (ar ? 'الرابط' : en ? 'Link' : 'Lien')}
            </button>
          </div>

          {/* 1-click Social Share Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <button
              onClick={() => openSocial('whatsapp')}
              className="btn-secondary"
              style={{ fontSize: '0.76rem', padding: '0.5rem 0.45rem' }}
              aria-label="WhatsApp"
            >
              <MessageCircle size={14} /> WhatsApp
            </button>
            <button
              onClick={() => openSocial('telegram')}
              className="btn-secondary"
              style={{ fontSize: '0.76rem', padding: '0.5rem 0.45rem' }}
              aria-label="Telegram"
            >
              <Send size={14} /> Telegram
            </button>
            <button
              onClick={() => openSocial('x')}
              className="btn-secondary"
              style={{ fontSize: '0.76rem', padding: '0.5rem 0.45rem' }}
              aria-label="X"
            >
              <Share2 size={14} /> X
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
