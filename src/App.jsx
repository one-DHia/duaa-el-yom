import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Countdown8AM from './components/Countdown8AM';
import DuaaExplorer from './components/DuaaExplorer';
import NotificationSettings from './components/NotificationSettings';
import ShareModal from './components/ShareModal';
import TasbihModal from './components/TasbihModal';
import TabNav from './components/TabNav';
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

  // ── UI Modals State ──────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('daily');
  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState('fr');
  const [favorites, setFavorites] = useState([]);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showTasbihModal, setShowTasbihModal] = useState(false);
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
    const savedTheme = localStorage.getItem('duaa_theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    const savedLang = localStorage.getItem('duaa_lang') || 'fr';
    setLang(savedLang);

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
    showToast(themeNames[next]);
  };

  // ── Language toggle ───────────────────────────────────────────────────────────
  const toggleLang = () => {
    const next = lang === 'fr' ? 'en' : 'fr';
    setLang(next);
    localStorage.setItem('duaa_lang', next);
    showToast(next === 'en' ? 'Language switched to English' : 'Langue changée en Français');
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
    try {
      const res = await fetch('/api/duaa/daily');
      if (res.ok) {
        const json = await res.json();
        if (json.status === 'success') setDailyData(json);
      }
    } catch (_) {}
  }, []);

  // ── Favorites combined catalog ────────────────────────────────────────────────
  const combinedCatalog = [...allDuaas, ...azkarSabah, ...azkarMasaa];
  const favoriteDuaas = combinedCatalog.filter(d => favorites.includes(d.id));

  // ── Shared props for tabs ─────────────────────────────────────────────────────
  const sharedTabProps = { favorites, onToggleFavorite: toggleFavorite, onShare: setShareDuaa, showToast, lang };

  return (
    <div className="app-container">
      {toastMsg && <div className="toast-msg">{toastMsg}</div>}

      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        openNotifModal={() => setShowNotifModal(true)}
        openTasbihModal={() => setShowTasbihModal(true)}
        openSupportModal={() => setShowSupportModal(true)}
        lang={lang}
        toggleLang={toggleLang}
      />

      <main className="app-content">
        {dailyData && (
          <Countdown8AM
            nextRefreshAt={dailyData.meta.nextRefreshAt}
            onRefresh={fetchDailyDuaa}
            lang={lang}
            hijriData={hijriData}
            streakData={streakData}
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
          <DuaaExplorer duaas={allDuaas} categories={categories} {...sharedTabProps} />
        )}
        {activeTab === 'favorites' && (
          <FavoritesTab favoriteDuaas={favoriteDuaas} {...sharedTabProps} />
        )}
      </main>

      <TabNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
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
          onClose={() => setShowTasbihModal(false)}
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
