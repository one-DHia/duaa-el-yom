import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Countdown8AM from './components/Countdown8AM';
import DuaaExplorer from './components/DuaaExplorer';
import NotificationSettings from './components/NotificationSettings';
import ShareModal from './components/ShareModal';
import TasbihModal from './components/TasbihModal';
import AboutSourcesFaq from './components/AboutSourcesFaq';
import {Welcome, LibraryPage, Navigation, Periods} from './components/Companion';
import DailyTab from './components/tabs/DailyTab';
import SabahTab from './components/tabs/SabahTab';
import MasaaTab from './components/tabs/MasaaTab';
import FavoritesTab from './components/tabs/FavoritesTab';
import QuranReader from './components/QuranReader';
import SupportModal from './components/SupportModal';

import { TRANSLATIONS } from './i18n/translations';
import { getDaily8AMDuaaInfo, getStaticCatalog } from './services/duaaService';
import { getHijriDate } from './services/hijriService';
import { getStreakData, recordRecitation } from './services/streakService';
import { parsePathname, buildPath, syncDocumentSeo } from './services/seoRouter';

export default function App() {
  // ── Instant Data State (0ms wait time) ───────────────────────────────────────
  const staticData = getStaticCatalog();

  const [dailyData, setDailyData] = useState(() => getDaily8AMDuaaInfo());
  const [allDuaas, setAllDuaas] = useState(staticData.duaas);
  const [azkarSabah, setAzkarSabah] = useState(staticData.azkarSabah);
  const [azkarMasaa, setAzkarMasaa] = useState(staticData.azkarMasaa);
  const [categories, setCategories] = useState(staticData.categories);
  const [loading, setLoading] = useState(false);

  // ── Services & Dynamic Features State ──────────────────────────────────────
  const [hijriData, setHijriData] = useState(() => getHijriDate());
  const [streakData, setStreakData] = useState(() => getStreakData());

  // ── UI Modals State (synced with URL) ───────────────────────────────────────
  const initialRoute = parsePathname(typeof window !== 'undefined' ? window.location.pathname : '/');
  const [activeTab, setActiveTab] = useState(
    initialRoute.tab === 'tasbih' ? 'daily' : initialRoute.tab
  );
  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState(() => {
    if (initialRoute.lang) return initialRoute.lang;
    const saved = localStorage.getItem('duaa_lang');
    return ['fr','en','ar'].includes(saved) ? saved : 'fr';
  });
  const [favorites, setFavorites] = useState([]);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showTasbihModal, setShowTasbihModal] = useState(initialRoute.tab === 'tasbih');
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [shareDuaa, setShareDuaa] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  // ── Register PWA Service Worker ─────────────────────────────────────────────
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  // ── Persist preferences ──────────────────────────────────────────────────────
  useEffect(() => {
    const savedTheme = localStorage.getItem('duaa_theme') || 'sepia';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);



    const savedFavs = JSON.parse(localStorage.getItem('duaa_favorites') || '[]');
    setFavorites(savedFavs);
  }, []);

  // ── Toast helper ─────────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  // ── Theme toggle (Dark -> Sepia -> Light) ──────────────────────────────────
  const toggleTheme = () => {
    const themeCycle = { dark: 'sepia', sepia: 'light', light: 'dark' };
    const next = themeCycle[theme] || 'dark';
    setTheme(next);
    localStorage.setItem('duaa_theme', next);
    document.documentElement.setAttribute('data-theme', next);
    const themeNames = { dark: 'Thème Nuit 🌙', sepia: 'Thème Sépia 📜', light: 'Thème Clair ☀️' };
    showToast(lang==='ar' ? {sepia:'المظهر الدافئ',light:'المظهر الفاتح',dark:'المظهر الداكن'}[next] : themeNames[next]);
  };

  // ── Language toggle ───────────────────────────────────────────────────────────
  const toggleLang = (next) => {
    setLang(next);
    localStorage.setItem('duaa_lang', next);
    const currentTab = showTasbihModal ? 'tasbih' : activeTab;
    const nextPath = buildPath(currentTab, next, next !== 'fr');
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ tab: currentTab, lang: next }, '', nextPath);
    }
    showToast(next === 'ar' ? 'تم اختيار العربية' : next === 'en' ? 'Language switched to English' : 'Langue changée en Français');
  };

  // ── Favorites toggle ─────────────────────────────────────────────────────────
  const toggleFavorite = useCallback((id) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      localStorage.setItem('duaa_favorites', JSON.stringify(next));
      showToast(prev.includes(id) ? t.removedFavToast : t.addedFavToast);
      return next;
    });

    // Track streak
    const updatedStreak = recordRecitation();
    setStreakData(updatedStreak);
  }, [t, showToast]);

  // ── Refresh 8 AM Duaa ────────────────────────────────────────────────────────
  const fetchDailyDuaa = useCallback(async () => {
    setDailyData(getDaily8AMDuaaInfo());
    setHijriData(getHijriDate());
  }, []);

  // ── Favorites combined catalog ────────────────────────────────────────────────
  const combinedCatalog = [...allDuaas, ...azkarSabah, ...azkarMasaa];
  const favoriteDuaas = combinedCatalog.filter(d => favorites.includes(d.id));

  // ── Shared props for tabs ─────────────────────────────────────────────────────
  const sharedTabProps = { favorites, onToggleFavorite: toggleFavorite, onShare: setShareDuaa, showToast, lang };
  const go = useCallback((tab) => {
    const nextPath = buildPath(tab, lang, lang !== 'fr');
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ tab, lang }, '', nextPath);
    }
    if (tab === 'tasbih') {
      setShowTasbihModal(true);
      return;
    }
    setShowTasbihModal(false);
    setActiveTab(tab);
    window.scrollTo(0, 0);
  }, [lang]);

  const closeTasbih = useCallback(() => {
    setShowTasbihModal(false);
    const nextPath = buildPath(activeTab, lang, lang !== 'fr');
    if (window.location.pathname !== nextPath) {
      window.history.replaceState({ tab: activeTab, lang }, '', nextPath);
    }
  }, [activeTab, lang]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePathname(window.location.pathname);
      if (parsed.lang) {
        setLang(parsed.lang);
        localStorage.setItem('duaa_lang', parsed.lang);
      }
      if (parsed.tab === 'tasbih') {
        setShowTasbihModal(true);
      } else {
        setShowTasbihModal(false);
        setActiveTab(parsed.tab);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    syncDocumentSeo(showTasbihModal ? 'tasbih' : activeTab, lang);
  }, [activeTab, showTasbihModal, lang]);

  return (
    <div className="app-container">
      {toastMsg && <div className="toast-msg">{toastMsg}</div>}

      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        openNotifModal={() => setShowNotifModal(true)}
        openTasbihModal={() => go('tasbih')}
        openSupportModal={() => setShowSupportModal(true)}
        onGoHome={() => go('daily')}
        lang={lang}
        toggleLang={toggleLang}
      />

      <main className="app-content">
        {activeTab === 'daily' && <Welcome lang={lang} date={hijriData} go={go} streak={streakData.streak} />}
        {['daily','explore','sabah','masaa'].includes(activeTab) && <Periods go={go} lang={lang}/>}
        {activeTab === 'daily' && dailyData && (
          <Countdown8AM
            nextRefreshAt={dailyData.meta.nextRefreshAt}
            onRefresh={fetchDailyDuaa}
            lang={lang}
          />
        )}

        {activeTab === 'daily' && (
          <DailyTab dailyData={dailyData} loading={loading} {...sharedTabProps} />
        )}
        {activeTab === 'quran' && (
          <QuranReader showToast={showToast} lang={lang} />
        )}
        {activeTab === 'sabah' && (
          <SabahTab azkarSabah={azkarSabah} {...sharedTabProps} />
        )}
        {activeTab === 'masaa' && (
          <MasaaTab azkarMasaa={azkarMasaa} {...sharedTabProps} />
        )}
        {activeTab === 'explore' && (
          <DuaaExplorer duaas={combinedCatalog} categories={[...new Set([...categories,...combinedCatalog.map(d=>d.category)])]} {...sharedTabProps} />
        )}
        {activeTab === 'favorites' && (
          <FavoritesTab favoriteDuaas={favoriteDuaas} {...sharedTabProps} />
        )}
        <LibraryPage tab={activeTab} lang={lang} date={hijriData} go={go} />
        {activeTab === 'daily' && <AboutSourcesFaq lang={lang} go={go} />}
      </main>

      <Navigation
        activeTab={activeTab}
        setActiveTab={go}
        favoritesCount={favorites.length}
        lang={lang}
      />

      {showNotifModal && (
        <NotificationSettings
          onClose={() => setShowNotifModal(false)}
          showToast={showToast}
          lang={lang}
        />
      )}

      {showTasbihModal && (
        <TasbihModal
          onClose={closeTasbih}
          showToast={showToast}
          lang={lang}
        />
      )}

      {shareDuaa && (
        <ShareModal
          duaa={shareDuaa}
          onClose={() => setShareDuaa(null)}
          showToast={showToast}
          lang={lang}
        />
      )}

      {showSupportModal && (
        <SupportModal
          onClose={() => setShowSupportModal(false)}
          lang={lang}
        />
      )}
    </div>
  );
}
