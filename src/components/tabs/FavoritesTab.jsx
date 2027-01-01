import React from 'react';
import { Heart, Printer } from 'lucide-react';
import DailyDuaaCard from '../DailyDuaaCard';
import ZikrCard from '../ZikrCard';
import { TRANSLATIONS } from '../../i18n/translations';
import { generatePrintableBooklet } from '../../services/pdfService';

export default function FavoritesTab({ favoriteDuaas, favorites, onToggleFavorite, onShare, showToast, lang }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  const handleExportPdf = () => {
    if (favoriteDuaas.length === 0) return;
    const success = generatePrintableBooklet(
      favoriteDuaas,
      lang === 'ar' ? 'المفضلة • دعاء اليوم' : lang === 'en' ? 'My Favorites • Duaa El Yom' : 'Mes Favoris • Duaa El Yom',
      lang
    );
    if (success && showToast) showToast(lang==='ar'?'جارٍ إعداد الملف':lang === 'en' ? 'Generating PDF Booklet...' : 'Génération du livret PDF...');
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem'
      }}>
        <div style={{
          fontSize: '1.2rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Heart size={20} fill="var(--text-primary)" />
          {t.yourFavorites} ({favoriteDuaas.length})
        </div>

        {favoriteDuaas.length > 0 && (
          <button 
            className="btn-secondary"
            onClick={handleExportPdf}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', gap: '0.35rem' }}
            title={lang === 'ar' ? 'تصدير المفضلة PDF' : lang === 'en' ? 'Export favorites as printable PDF' : 'Exporter mes favoris en PDF / Livret Imprimable'}
          >
            <Printer size={14} />
            <span>PDF</span>
          </button>
        )}
      </div>

      {favoriteDuaas.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '3rem 1rem',
          color: 'var(--text-muted)',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          {t.noFavorites}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {favoriteDuaas.map(duaa => {
            const isZikr = typeof duaa.count === 'number';
            return isZikr ? (
              <ZikrCard
                key={duaa.id}
                zikr={duaa}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onShare={onShare}
                showToast={showToast}
                lang={lang}
              />
            ) : (
              <DailyDuaaCard
                key={duaa.id}
                duaa={duaa}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onShare={onShare}
                showToast={showToast}
                lang={lang}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
