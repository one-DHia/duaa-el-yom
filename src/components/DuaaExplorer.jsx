import React, { useState, useEffect, useMemo } from 'react';
import { Search, Dices, X } from 'lucide-react';
import DailyDuaaCard from './DailyDuaaCard';
import { TRANSLATIONS } from '../i18n/translations';

const PAGE_SIZE = 20;

export default function DuaaExplorer({
  duaas,
  categories,
  favorites,
  onToggleFavorite,
  onShare,
  showToast,
  lang = 'fr',
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [selectedSituation, setSelectedSituation] = useState(null);
  const [randomDuaa, setRandomDuaa] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;
  const ar = lang === 'ar';
  const en = lang === 'en';

  const situations = [
    { key: 'voyage', labelFr: 'Voyage', labelEn: 'Travel', labelAr: 'السفر', tag: 'voyage' },
    { key: 'sante', labelFr: 'Santé', labelEn: 'Health', labelAr: 'الصحة والمرض', tag: 'santé' },
    { key: 'examen', labelFr: 'Savoir & Travail', labelEn: 'Study & Work', labelAr: 'العلم والعمل', tag: 'examen' },
    { key: 'paix', labelFr: 'Sérénité', labelEn: 'Peace', labelAr: 'السكينة', tag: 'paix' },
    { key: 'pardon', labelFr: 'Pardon', labelEn: 'Forgiveness', labelAr: 'المغفرة', tag: 'pardon' },
  ];

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchTerm, selectedCategory, selectedSituation]);

  const handleRandomize = () => {
    if (!duaas || duaas.length === 0) return;
    const randomIndex = Math.floor(Math.random() * duaas.length);
    const selected = duaas[randomIndex];
    setRandomDuaa(selected);
    showToast(
      ar ? 'تم اختيار دعاء عشوائي' : en ? 'A Duaa was picked at random!' : 'Un Duaa a été pioché au hasard !'
    );
  };

  const normalize = (text) =>
    String(text || '')
      .replace(/[\p{M}ـ]/gu, '')
      .replace(/[أإآٱ]/g, 'ا')
      .toLowerCase();

  const filteredDuaas = useMemo(() => {
    const q = normalize(searchTerm.trim());
    return (duaas || []).filter((d) => {
      const matchesCat =
        selectedCategory === 'Tous' ||
        selectedCategory === 'All' ||
        d.category === selectedCategory ||
        d.categoryEn === selectedCategory;
      const matchesSit = !selectedSituation || d.tags?.some((tag) => tag.toLowerCase() === selectedSituation);
      const translationText = en && d.english ? d.english : d.french || '';
      const matchesSearch =
        !q ||
        translationText.toLowerCase().includes(q) ||
        (d.transliteration || '').toLowerCase().includes(q) ||
        normalize(d.arabic).includes(q) ||
        normalize(d.categoryAr).includes(q) ||
        (d.tags || []).some((tag) => tag.toLowerCase().includes(q));
      return matchesCat && matchesSit && matchesSearch;
    });
  }, [duaas, selectedCategory, selectedSituation, searchTerm, en]);

  const categoryLabels = useMemo(() => {
    const map = new Map();
    for (const d of duaas || []) {
      if (d.category && !map.has(d.category)) {
        map.set(d.category, { ar: d.categoryAr || d.category, en: d.categoryEn || d.category, fr: d.category });
      }
    }
    return map;
  }, [duaas]);

  const visibleDuaas = filteredDuaas.slice(0, visibleCount);
  const remaining = Math.max(0, filteredDuaas.length - visibleCount);

  return (
    <div className="search-container">
      {/* Top Controls */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <div className="search-input-wrapper" style={{ flex: 1, position: 'relative' }}>
          <Search className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingInlineEnd: searchTerm ? '2.2rem' : undefined }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label={ar ? 'مسح البحث' : en ? 'Clear search' : 'Effacer la recherche'}
              style={{
                position: 'absolute',
                insetInlineEnd: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'var(--accent-soft)',
                border: 'none',
                color: 'var(--text-secondary)',
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <button
          className="btn-primary"
          onClick={handleRandomize}
          style={{ padding: '0 0.85rem', whiteSpace: 'nowrap' }}
          title={t.randomBtn}
        >
          <Dices size={18} />
          <span style={{ fontSize: '0.82rem' }}>{t.randomBtn}</span>
        </button>
      </div>

      {/* Situations Filter Badges */}
      <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.2rem', scrollbarWidth: 'none' }}>
        {situations.map((sit) => (
          <button
            key={sit.key}
            onClick={() => setSelectedSituation(selectedSituation === sit.tag ? null : sit.tag)}
            className={`filter-chip ${selectedSituation === sit.tag ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', whiteSpace: 'nowrap', padding: '0.32rem 0.75rem' }}
          >
            {ar ? sit.labelAr : en ? sit.labelEn : sit.labelFr}
          </button>
        ))}
      </div>

      {/* Category Chips (fully localized FR / EN / AR) */}
      {categories && categories.length > 0 && (
        <div className="category-chips">
          {categories.map((cat, idx) => {
            const label =
              cat === 'Tous'
                ? ar
                  ? 'الكل'
                  : en
                    ? 'All'
                    : 'Tous'
                : categoryLabels.get(cat)?.[ar ? 'ar' : en ? 'en' : 'fr'] || cat;
            return (
              <button
                key={idx}
                className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Result Count Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.78rem',
          fontWeight: 600,
          color: 'var(--text-muted)',
        }}
      >
        <span>
          {ar
            ? `${filteredDuaas.length} دعاء وذكر`
            : en
              ? `${filteredDuaas.length} invocation${filteredDuaas.length > 1 ? 's' : ''}`
              : `${filteredDuaas.length} invocation${filteredDuaas.length > 1 ? 's' : ''}`}
        </span>
        {(selectedCategory !== 'Tous' || selectedSituation || searchTerm) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Tous');
              setSelectedSituation(null);
              setSearchTerm('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {ar ? 'إعادة ضبط الفلاتر' : en ? 'Reset filters' : 'Réinitialiser'}
          </button>
        )}
      </div>

      {randomDuaa && (
        <div style={{ marginBottom: '0.75rem' }}>
          <div
            style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Dices size={16} /> {t.randomTitle}
          </div>
          <DailyDuaaCard
            duaa={randomDuaa}
            isFavorite={favorites.includes(randomDuaa.id)}
            onToggleFavorite={onToggleFavorite}
            onShare={onShare}
            showToast={showToast}
            lang={lang}
          />
        </div>
      )}

      {/* Paginated Invocations List (20 at a time for instant 60fps render) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {visibleDuaas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
            {t.noResults}
          </div>
        ) : (
          <>
            {visibleDuaas.map((duaa) => (
              <DailyDuaaCard
                key={duaa.id}
                duaa={duaa}
                isFavorite={favorites.includes(duaa.id)}
                onToggleFavorite={onToggleFavorite}
                onShare={onShare}
                showToast={showToast}
                lang={lang}
              />
            ))}

            {remaining > 0 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                style={{ alignSelf: 'center', padding: '0.65rem 1.4rem', borderRadius: '999px' }}
              >
                {ar
                  ? `عرض المزيد (${remaining} متبقية)`
                  : en
                    ? `Show more (${remaining} remaining)`
                    : `Afficher plus (${remaining} restantes)`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
