import React from 'react';
import { Sun, Sunset, Compass, Heart, Sunrise, BookOpen } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export default function TabNav({ activeTab, setActiveTab, favoritesCount, lang = 'fr' }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  return (
    <nav className="bottom-nav">
      <button 
        className={`nav-item ${activeTab === 'daily' ? 'active' : ''}`}
        onClick={() => setActiveTab('daily')}
      >
        <Sun />
        <span>{t.tabDuaa8h}</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'quran' ? 'active' : ''}`}
        onClick={() => setActiveTab('quran')}
      >
        <BookOpen />
        <span>{t.tabQuran}</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'sabah' ? 'active' : ''}`}
        onClick={() => setActiveTab('sabah')}
      >
        <Sunrise />
        <span>{t.tabMatin}</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'masaa' ? 'active' : ''}`}
        onClick={() => setActiveTab('masaa')}
      >
        <Sunset />
        <span>{t.tabSoir}</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'explore' ? 'active' : ''}`}
        onClick={() => setActiveTab('explore')}
      >
        <Compass />
        <span>{t.tabExplore}</span>
      </button>

      <button 
        className={`nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
        onClick={() => setActiveTab('favorites')}
      >
        <div style={{ position: 'relative' }}>
          <Heart />
          {favoritesCount > 0 && (
            <span style={{
              position: 'absolute',
              top: -4,
              right: -8,
              background: 'var(--text-primary)',
              color: 'var(--bg-primary)',
              fontSize: '0.65rem',
              fontWeight: 800,
              width: 16,
              height: 16,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {favoritesCount}
            </span>
          )}
        </div>
        <span>{t.tabFavorites}</span>
      </button>
    </nav>
  );
}
