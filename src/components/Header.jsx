import React from 'react';
import LanguagePicker from './LanguagePicker';
import { Moon, Sun, Bell, Heart, Hand, ScrollText } from 'lucide-react';

export default function Header({ 
  theme, 
  toggleTheme, 
  openNotifModal, 
  openTasbihModal,
  openSupportModal,
  onGoHome,
  lang, 
  toggleLang 
}) {

  const themeIcon = () => {
    if (theme === 'dark') return <Sun size={16} />;
    if (theme === 'sepia') return <ScrollText size={16} />;
    return <Moon size={16} />;
  };

  return (
    <header className="app-header">
      <a
        href={lang === 'fr' ? '/' : `/${lang}`}
        className="brand-logo"
        onClick={(e) => {
          if (!onGoHome || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onGoHome();
        }}
        style={{ textDecoration: 'none', color: 'inherit' }}
      >
        <div className="brand-logo-frame">
          <img src="/app-logo-80.webp" alt="" width="40" height="40" className="brand-logo-img" />
        </div>

        <div className="brand-text">
          <span className="brand-main-title">{lang==='ar'?'دعاء اليوم':'Duaa El Yom'}</span>
          <span className="brand-sub">{lang==='ar'?'السلام عليكم':lang==='fr'?'Que la paix soit sur vous':'Peace be upon you'}</span>
        </div>
      </a>

      <div className="header-actions">
        {/* Ko-fi Support Button */}
        <button
          className="icon-btn support-btn"
          onClick={openSupportModal}
          aria-label={lang === 'ar' ? 'دعم التطبيق' : lang === 'fr' ? 'Soutenir l\'application' : 'Support the App'}
          title={lang === 'ar' ? 'دعم التطبيق' : lang === 'fr' ? 'Soutenir l\'application' : 'Support the App'}
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(217,119,6,0.2))',
            borderColor: 'rgba(245,158,11,0.4)',
            color: '#f59e0b',
          }}
        >
          <Heart size={15} fill="currentColor" />
        </button>

        <button className="icon-btn" onClick={openTasbihModal} aria-label={lang==='ar'?'المسبحة':'Tasbih'} title={lang==='ar'?'المسبحة':'Tasbih • Chapelet'}>
          <Hand size={16} />
        </button>

        <LanguagePicker lang={lang} onChange={toggleLang}/>

        <button className="icon-btn" onClick={openNotifModal} aria-label={lang==='ar'?'التذكير':lang==='en'?'Reminder':'Rappel'} title={lang==='ar'?'التذكير':lang==='en'?'Reminder':'Rappel'}>
          <Bell size={16} />
        </button>

        <button className="icon-btn" onClick={toggleTheme} aria-label={lang==='ar'?'المظهر':lang==='en'?'Theme':'Thème'} title={lang==='ar'?'المظهر':lang==='en'?'Theme':'Thème'}>
          {themeIcon()}
        </button>
      </div>
    </header>
  );
}
