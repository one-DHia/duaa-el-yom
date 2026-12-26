import React, { useState } from 'react';
import { Search, Dices, Printer } from 'lucide-react';
import DailyDuaaCard from './DailyDuaaCard';
import { TRANSLATIONS } from '../i18n/translations';
import { generatePrintableBooklet } from '../services/pdfService';

export default function DuaaExplorer({ 
  duaas, 
  categories, 
  favorites, 
  onToggleFavorite, 
  onShare, 
  showToast,
  lang = 'fr'
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [selectedSituation, setSelectedSituation] = useState(null);
  const [randomDuaa, setRandomDuaa] = useState(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  const situations = [
    { key: 'voyage', labelFr: '✈️ Voyage', labelEn: '✈️ Travel', tag: 'voyage' },
    { key: 'sante', labelFr: '🏥 Santé & Maladie', labelEn: '🏥 Health & Healing', tag: 'santé' },
    { key: 'examen', labelFr: '🎓 Examen & Travail', labelEn: '🎓 Exam & Work', tag: 'examen' },
    { key: 'paix', labelFr: '🕊️ Paix & Sérénité', labelEn: '🕊️ Peace & Calm', tag: 'paix' },
    { key: 'pardon', labelFr: '🤲 Pardon', labelEn: '🤲 Forgiveness', tag: 'pardon' },
  ];

  const handleRandomize = () => {
    if (!duaas || duaas.length === 0) return;
    const randomIndex = Math.floor(Math.random() * duaas.length);
    const selected = duaas[randomIndex];
    setRandomDuaa(selected);
    showToast(lang==='ar'?'تم اختيار دعاء عشوائي':lang === 'en' ? 'A Duaa was picked at random!' : 'Un Duaa a été pioché au hasard !');
  };

  const handlePrintPdf = () => {
    const listToPrint = filteredDuaas.length > 0 ? filteredDuaas : duaas;
    const success = generatePrintableBooklet(listToPrint, lang==='ar'?'مجموعة الأدعية':'Recueil d\'Invocations • DUAA Islamic App', lang);
    if (success && showToast) showToast(lang==='ar'?'جارٍ فتح معاينة الطباعة':lang === 'en' ? 'Opening PDF Print Preview...' : 'Ouverture de l\'impression PDF...');
  };

  const normalize = text => text.replace(/[\p{M}ـ]/gu,'').replace(/[أإآٱ]/g,'ا').toLowerCase();
  const q = normalize(searchTerm.trim());
  const filteredDuaas = (duaas || []).filter(d => {
    const matchesCat = selectedCategory === 'Tous' || selectedCategory === 'All' || d.category === selectedCategory || d.categoryEn === selectedCategory;
    const matchesSit = !selectedSituation || d.tags?.some(t => t.toLowerCase() === selectedSituation);
    const translationText = (lang === 'en' && d.english) ? d.english : d.french;
    const matchesSearch = !q || (
      translationText.toLowerCase().includes(q) ||
      d.transliteration.toLowerCase().includes(q) ||
      normalize(d.arabic).includes(q) || normalize(d.categoryAr).includes(q) ||
      d.tags.some(t => t.toLowerCase().includes(q))
    );
    return matchesCat && matchesSit && matchesSearch;
  });

  return (
    <div className="search-container">
      {/* Top Controls */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <div className="search-input-wrapper" style={{ flex: 1 }}>
          <Search className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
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

        <button 
          className="btn-secondary" 
          onClick={handlePrintPdf}
          style={{ padding: '0 0.75rem' }}
          title={lang==='ar'?'طباعة أو تصدير PDF':'Exporter / Imprimer PDF'}
        >
          <Printer size={18} />
        </button>
      </div>

      {/* Situations de Vie Filter Badges (Option K) */}
      <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.2rem' }}>
        {situations.map((sit) => (
          <button
            key={sit.key}
            onClick={() => setSelectedSituation(selectedSituation === sit.tag ? null : sit.tag)}
            className={`filter-chip ${selectedSituation === sit.tag ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', whiteSpace: 'nowrap', padding: '0.3rem 0.7rem' }}
          >
            {lang==='ar'?{voyage:'✈️ السفر',sante:'🏥 الصحة والمرض',examen:'🎓 الامتحان والعمل',paix:'🕊️ السكينة',pardon:'🤲 المغفرة'}[sit.key]:lang === 'en' ? sit.labelEn : sit.labelFr}
          </button>
        ))}
      </div>

      {/* Category Chips */}
      {categories && categories.length > 0 && (
        <div className="category-chips">
          {categories.map((cat, idx) => (
            <button
              key={idx}
              className={`chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {lang==='ar'?(cat==='Tous'?'الكل':duaas.find(d=>d.category===cat)?.categoryAr):cat}
            </button>
          ))}
        </div>
      )}

      {randomDuaa && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ 
            fontSize: '0.85rem', 
            fontWeight: 700, 
            color: 'var(--text-primary)', 
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}>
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {filteredDuaas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
            {t.noResults}
          </div>
        ) : (
          filteredDuaas.map(duaa => (
            <DailyDuaaCard
              key={duaa.id}
              duaa={duaa}
              isFavorite={favorites.includes(duaa.id)}
              onToggleFavorite={onToggleFavorite}
              onShare={onShare}
              showToast={showToast}
              lang={lang}
            />
          ))
        )}
      </div>
    </div>
  );
}
