import React from 'react';
import { Moon, Sun, Bell, Heart } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export default function Header({ 
  theme, 
  toggleTheme, 
  openNotifModal, 
  openTasbihModal,
  openSupportModal,
  lang, 
  toggleLang 
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  const themeIcon = () => {
    if (theme === 'dark') return <Sun size={16} />;
    if (theme === 'sepia') return <span style={{ fontSize: '1rem', lineHeight: 1 }}>📜</span>;
    return <Moon size={16} />;
  };

  return (
    <header className="app-header">
      <div className="brand-logo">
        <div className="brand-logo-frame">
          <img src="/DUAA.png" alt="DUAA Logo" className="brand-logo-img" />
        </div>

        <div className="brand-text">
          <span className="brand-main-title">{t.appTitle}</span>
          <span className="brand-sub">{t.appTagline}</span>
        </div>
      </div>

      <div className="header-actions">
        {/* Ko-fi Support Button */}
        <button
          className="icon-btn support-btn"
          onClick={openSupportModal}
          title={lang === 'fr' ? 'Soutenir l\'application' : 'Support the App'}
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(217,119,6,0.2))',
            borderColor: 'rgba(245,158,11,0.4)',
            color: '#f59e0b',
          }}
        >
          <Heart size={15} fill="currentColor" />
        </button>

        <button className="icon-btn" onClick={openTasbihModal} title="Tasbih • Chapelet">
          <span style={{ fontSize: '0.95rem', lineHeight: 1 }}>📿</span>
        </button>

        <button 
          className="icon-btn lang-btn" 
          onClick={toggleLang} 
          title="Switch Language (FR / EN)"
        >
          <span>{lang === 'fr' ? 'EN' : 'FR'}</span>
        </button>

        <button className="icon-btn" onClick={openNotifModal} title="Rappel / Reminder">
          <Bell size={16} />
        </button>

        <button className="icon-btn" onClick={toggleTheme} title="Thème / Theme">
          {themeIcon()}
        </button>
      </div>
    </header>
  );
}
