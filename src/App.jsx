import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import Header from './components/Header';
import Countdown8AM from './components/Countdown8AM';
import ErrorBoundary from './components/ErrorBoundary';
import DailyDuaaCard from './components/DailyDuaaCard';
import GooglePlayBanner from './components/GooglePlayBanner';
import { Welcome, LibraryPage, Navigation, Periods } from './components/Companion';
import DailyTab from './components/tabs/DailyTab';
import SabahTab from './components/tabs/SabahTab';
import MasaaTab from './components/tabs/MasaaTab';
import FavoritesTab from './components/tabs/FavoritesTab';

import { TRANSLATIONS } from './i18n/translations';
import { getDaily8AMDuaaInfo, getStaticCatalog } from './services/duaaService';
import { getHijriDate } from './services/hijriService';
import { getStreakData, recordRecitation } from './services/streakService';
import { parsePathname, buildPath, syncDocumentSeo } from './services/seoRouter';

const DuaaExplorer = lazy(() => import('./components/DuaaExplorer'));
const QuranReader = lazy(() => import('./components/QuranReader'));
const AboutSourcesFaq = lazy(() => import('./components/AboutSourcesFaq'));
const IslamicAiPage = lazy(() => import('./components/IslamicAiPage'));
const NotificationSettings = lazy(() => import('./components/NotificationSettings'));
const ShareModal = lazy(() => import('./components/ShareModal'));
const TasbihModal = lazy(() => import('./components/TasbihModal'));
const SupportModal = lazy(() => import('./components/SupportModal'));

function readStorage(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (_) {
    return fallback;
  }
}

function readJsonStorage(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (_) {
    return fallback;
  }
}

export default function App() {
  // ── Instant Data State (0ms wait time) ───────────────────────────────────────
  const staticData = getStaticCatalog();

  const [dailyData, setDailyData] = useState(() => getDaily8AMDuaaInfo());
  const [allDuaas] = useState(staticData.duaas);
  const [azkarSabah] = useState(staticData.azkarSabah);
  const [azkarMasaa] = useState(staticData.azkarMasaa);
  const [categories] = useState(staticData.categories);
  const [loading] = useState(false);

  // ── Services & Dynamic Features State ──────────────────────────────────────
  const [hijriData, setHijriData] = useState(() => getHijriDate());
  const [streakData, setStreakData] = useState(() => getStreakData());

  // ── UI Modals State (synced with URL) ───────────────────────────────────────
  const initialRoute = parsePathname(typeof window !== 'undefined' ? window.location.pathname : '/');
  const [activeTab, setActiveTab] = useState(
    initialRoute.tab === 'tasbih' ? 'daily' : initialRoute.tab
  );
  const [theme, setTheme] = useState(() => readStorage('duaa_theme', 'sepia'));
  const [lang, setLang] = useState(() => {
    if (initialRoute.lang) return initialRoute.lang;
    const saved = readStorage('duaa_lang', 'fr');
    return ['fr', 'en', 'ar'].includes(saved) ? saved : 'fr';
  });
  const [favorites, setFavorites] = useState(() => readJsonStorage('duaa_favorites', []));
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showTasbihModal, setShowTasbihModal] = useState(initialRoute.tab === 'tasbih');
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [shareDuaa, setShareDuaa] = useState(null);
  const [sharedLinkDuaa, setSharedLinkDuaa] = useState(() => {
    if (typeof window === 'undefined') return null;
    const id = new URLSearchParams(window.location.search).get('duaa');
    if (!id) return null;
    const all = [...staticData.duaas, ...staticData.azkarSabah, ...staticData.azkarMasaa];
    return all.find((d) => d.id === id) || null;
  });
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimerRef = useRef(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  // ── Register PWA Service Worker (production only; unregister stale SW in dev) ──
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    } else {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => reg.unregister());
      }).catch(() => {});
      if ('caches' in window) {
        caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
      }
    }
  }, []);

  // ── Sync Theme Attribute ─────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // ── Daily 8:00 AM Notification Check & Scheduler ────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    const triggerIfDue = () => {
      if (readStorage('duaa_notif_8am', 'false') !== 'true') return;
      if (Notification.permission !== 'granted') return;
      const now = new Date();
      if (now.getHours() < 8) return;
      const info = getDaily8AMDuaaInfo(now);
      const lastCycle = readStorage('duaa_notif_last_cycle', '');
      if (lastCycle === info.meta.cycleDate) return;
      try {
        localStorage.setItem('duaa_notif_last_cycle', info.meta.cycleDate);
        new Notification(t.appTitle, {
          body: lang === 'ar'
            ? info.data.arabic
            : (lang === 'en' && info.data.english ? info.data.english : info.data.french),
          icon: '/duaa-icon-192.png',
        });
      } catch (_) {}
    };

    triggerIfDue();
    const info = getDaily8AMDuaaInfo();
    const delay = Math.min(Math.max(info.meta.timeRemainingMs + 1000, 5000), 2147483647);
    const timer = window.setTimeout(triggerIfDue, delay);
    const onVisible = () => {
      if (document.visibilityState === 'visible') triggerIfDue();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [lang, t.appTitle]);

  // ── Toast helper ─────────────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3000);
  }, []);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  // ── Theme toggle (Dark -> Sepia -> Light) ──────────────────────────────────
  const toggleTheme = () => {
    const themeCycle = { dark: 'sepia', sepia: 'light', light: 'dark' };
    const next = themeCycle[theme] || 'dark';
    setTheme(next);
    try { localStorage.setItem('duaa_theme', next); } catch (_) {}
    document.documentElement.setAttribute('data-theme', next);
    const themeNames = {
      fr: { dark: 'Thème Nuit 🌙', sepia: 'Thème Sépia 📜', light: 'Thème Clair ☀️' },
      en: { dark: 'Dark Theme 🌙', sepia: 'Sepia Theme 📜', light: 'Light Theme ☀️' },
      ar: { sepia: 'المظهر الدافئ', light: 'المظهر الفاتح', dark: 'المظهر الداكن' },
    };
    showToast((themeNames[lang] || themeNames.fr)[next]);
  };

  // ── Language toggle ───────────────────────────────────────────────────────────
  const toggleLang = (next) => {
    setLang(next);
    try { localStorage.setItem('duaa_lang', next); } catch (_) {}
    const currentTab = showTasbihModal ? 'tasbih' : activeTab;
    const nextPath = buildPath(currentTab, next, next !== 'fr');
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ tab: currentTab, lang: next }, '', nextPath);
    }
    showToast(next === 'ar' ? 'تم اختيار العربية' : next === 'en' ? 'Language switched to English' : 'Langue changée en Français');
  };

  // ── Streak recorder ──────────────────────────────────────────────────────────
  const handleRecordRecitation = useCallback(() => {
    const updatedStreak = recordRecitation();
    setStreakData(updatedStreak);
  }, []);

  // ── Favorites toggle ─────────────────────────────────────────────────────────
  const toggleFavorite = useCallback((id) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      try { localStorage.setItem('duaa_favorites', JSON.stringify(next)); } catch (_) {}
      showToast(prev.includes(id) ? t.removedFavToast : t.addedFavToast);
      return next;
    });

    handleRecordRecitation();
  }, [t, showToast, handleRecordRecitation]);

  // ── Refresh 8 AM Duaa ────────────────────────────────────────────────────────
  const fetchDailyDuaa = useCallback(async () => {
    setDailyData(getDaily8AMDuaaInfo());
    setHijriData(getHijriDate());
  }, []);

  // ── Favorites combined catalog ────────────────────────────────────────────────
  const combinedCatalog = [...allDuaas, ...azkarSabah, ...azkarMasaa];
  const favoriteDuaas = combinedCatalog.filter(d => favorites.includes(d.id));

  // ── Shared props for tabs ─────────────────────────────────────────────────────
  const sharedTabProps = {
    favorites,
    onToggleFavorite: toggleFavorite,
    onShare: setShareDuaa,
    onRecite: handleRecordRecitation,
    showToast,
    lang,
  };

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
    setStreakData(getStreakData());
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
        try { localStorage.setItem('duaa_lang', parsed.lang); } catch (_) {}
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

  const blogHref = buildPath('blog', lang, lang !== 'fr');

  return (
    <div className="app-container">
      {toastMsg && <div className="toast-msg" role="status" aria-live="polite">{toastMsg}</div>}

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
        {sharedLinkDuaa && (
          <section style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'دعاء مشارك معك' : lang === 'en' ? 'Shared invocation' : 'Invocation partagée'}
              </span>
              <button
                className="chip"
                onClick={() => {
                  setSharedLinkDuaa(null);
                  const cleanPath = buildPath(activeTab, lang, lang !== 'fr');
                  window.history.replaceState({ tab: activeTab, lang }, '', cleanPath);
                }}
                style={{ fontSize: '0.75rem' }}
              >
                {lang === 'ar' ? 'إغلاق' : lang === 'en' ? 'Dismiss' : 'Fermer'}
              </button>
            </div>
            <DailyDuaaCard
              duaa={sharedLinkDuaa}
              isFavorite={favorites.includes(sharedLinkDuaa.id)}
              onToggleFavorite={toggleFavorite}
              onShare={setShareDuaa}
              showToast={showToast}
              lang={lang}
            />
          </section>
        )}
        {activeTab === 'daily' && <Welcome lang={lang} date={hijriData} go={go} streak={streakData.streak} />}
        {['daily', 'explore', 'sabah', 'masaa'].includes(activeTab) && <Periods go={go} lang={lang} />}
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
        {activeTab === 'sabah' && (
          <SabahTab azkarSabah={azkarSabah} {...sharedTabProps} />
        )}
        {activeTab === 'masaa' && (
          <MasaaTab azkarMasaa={azkarMasaa} {...sharedTabProps} />
        )}
        {activeTab === 'favorites' && (
          <FavoritesTab favoriteDuaas={favoriteDuaas} {...sharedTabProps} />
        )}

        <ErrorBoundary key={activeTab} lang={lang}>
          <Suspense fallback={null}>
            {activeTab === 'quran' && (
              <QuranReader showToast={showToast} lang={lang} onShare={setShareDuaa} />
            )}
            {activeTab === 'explore' && (
              <DuaaExplorer
                duaas={combinedCatalog}
                categories={[...new Set([...categories, ...combinedCatalog.map(d => d.category)])]}
                {...sharedTabProps}
              />
            )}
            {activeTab === 'blog' && (
              <AboutSourcesFaq lang={lang} go={go} />
            )}
            {activeTab === 'assistant' && (
              <IslamicAiPage lang={lang} go={go} showToast={showToast} />
            )}
          </Suspense>
        </ErrorBoundary>

        <LibraryPage tab={activeTab} lang={lang} date={hijriData} go={go} />

        {activeTab === 'daily' && (
          <>
            <GooglePlayBanner lang={lang} variant="compact" className="home-play-banner" />
            <footer className="home-footer">
              <a
                href={blogHref}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  go('blog');
                }}
              >
                {lang === 'ar' ? 'المدونة، المصادر والأسئلة الشائعة' : lang === 'en' ? 'Blog, Sources & FAQ' : 'Blog, Sources & FAQ'}
              </a>
            </footer>
          </>
        )}
      </main>

      <Navigation
        activeTab={activeTab}
        setActiveTab={go}
        favoritesCount={favorites.length}
        lang={lang}
      />

      <ErrorBoundary lang={lang}>
        <Suspense fallback={null}>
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
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
