import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Download, CheckCircle, Search, Bookmark, ChevronLeft, ChevronRight, Type, Sparkles, Languages, Info, X, Play, Pause, Volume2, Share2, SlidersHorizontal } from 'lucide-react';
import { QURAN_SURAHS } from '../data/quranMetadata';
import { isQuranDownloaded, downloadFullQuran, getSurahData, getAyahTafsir, getQuranBookmark, saveQuranBookmark, clearQuranCache, QURAN_RECITERS, getAyahAudioUrl } from '../services/quranService';
import { recordRecitation } from '../services/streakService';

export default function QuranReader({ showToast, lang = 'fr', onShare }) {
  const ar = lang === 'ar';
  const en = lang === 'en';
  const [downloaded, setDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurahId, setSelectedSurahId] = useState(null);
  const [surahData, setSurahData] = useState(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [fontSize, setFontSize] = useState(24);
  const [transLang, setTransLang] = useState(ar ? 'none' : lang);
  const [riwaya, setRiwaya] = useState(() => {
    try {
      const saved = localStorage.getItem('duaa_quran_riwaya');
      return saved === 'warsh' ? 'warsh' : 'hafs';
    } catch (_) {
      return 'hafs';
    }
  });
  const [reciterId, setReciterId] = useState(() => {
    try {
      const saved = localStorage.getItem('duaa_quran_reciter');
      return QURAN_RECITERS.some((r) => r.id === saved) ? saved : QURAN_RECITERS[0].id;
    } catch (_) {
      return QURAN_RECITERS[0].id;
    }
  });
  const [playingAyah, setPlayingAyah] = useState(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showReaderSettings, setShowReaderSettings] = useState(false);
  const [bookmark, setBookmark] = useState(() => getQuranBookmark());
  const [activeAyah, setActiveAyah] = useState(null);

  // Etat pour le Tafsir Modal
  const [tafsirModalData, setTafsirModalData] = useState(null);
  const [loadingTafsir, setLoadingTafsir] = useState(false);

  const ayahRefs = useRef({});
  const audioRef = useRef(null);
  const prefetchedUrlsRef = useRef(new Set());
  const playbackSessionRef = useRef(0);

  const stopAudio = () => {
    playbackSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.src = '';
    }
    setPlayingAyah(null);
    setIsAudioPlaying(false);
  };

  useEffect(() => () => stopAudio(), []);

  const handleRiwayaChange = (nextRiwaya) => {
    setRiwaya(nextRiwaya);
    try { localStorage.setItem('duaa_quran_riwaya', nextRiwaya); } catch (_) {}
    if (nextRiwaya === 'warsh') {
      const warshReciter = QURAN_RECITERS.find((r) => r.riwaya === 'warsh');
      if (warshReciter) {
        setReciterId(warshReciter.id);
        try { localStorage.setItem('duaa_quran_reciter', warshReciter.id); } catch (_) {}
      }
    } else if (reciterId.includes('warsh')) {
      setReciterId(QURAN_RECITERS[0].id);
      try { localStorage.setItem('duaa_quran_reciter', QURAN_RECITERS[0].id); } catch (_) {}
    }
    stopAudio();
  };

  const handleReciterChange = (nextReciter) => {
    setReciterId(nextReciter);
    try { localStorage.setItem('duaa_quran_reciter', nextReciter); } catch (_) {}
    stopAudio();
  };

  const prefetchAyah = (surahNum, ayahNum, totalAyahs, reciter) => {
    if (ayahNum > totalAyahs) return;
    const url = getAyahAudioUrl(surahNum, ayahNum, reciter);
    if (prefetchedUrlsRef.current.has(url)) return;
    prefetchedUrlsRef.current.add(url);
    fetch(url, { mode: 'no-cors', cache: 'force-cache' }).catch(() => {});
  };

  const playAyahAudio = (ayahNumberInSurah, fromAutoAdvance = false, activeSession = null) => {
    if (!surahData) return;
    if (fromAutoAdvance && activeSession !== playbackSessionRef.current) return;
    if (!fromAutoAdvance && playingAyah === ayahNumberInSurah && isAudioPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
      return;
    }

    const session = fromAutoAdvance ? activeSession : ++playbackSessionRef.current;
    const surahNum = surahData.number;
    const totalAyahs = surahData.ayahs.length;
    const url = getAyahAudioUrl(surahNum, ayahNumberInSurah, reciterId);

    // Always reuse the single user-unlocked Audio element so browsers never block auto-advance
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'auto';
    }
    const audio = audioRef.current;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.src = url;
    audio.currentTime = 0;

    // Warm the browser HTTP cache for the next 2 verses in parallel
    prefetchAyah(surahNum, ayahNumberInSurah + 1, totalAyahs, reciterId);
    prefetchAyah(surahNum, ayahNumberInSurah + 2, totalAyahs, reciterId);

    setPlayingAyah(ayahNumberInSurah);
    setActiveAyah(ayahNumberInSurah);
    recordRecitation();
    const el = ayahRefs.current[ayahNumberInSurah];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const nextAyah = ayahNumberInSurah + 1;
    audio.onended = () => {
      if (playbackSessionRef.current !== session) return;
      if (nextAyah <= totalAyahs) {
        playAyahAudio(nextAyah, true, session);
      } else {
        setPlayingAyah(null);
        setIsAudioPlaying(false);
      }
    };
    audio.onerror = () => {
      if (playbackSessionRef.current !== session) return;
      setIsAudioPlaying(false);
      if (showToast) {
        showToast(ar ? 'تعذر تشغيل التلاوة الصوتية' : en ? 'Unable to play audio recitation.' : 'Impossible de lire la récitation audio.');
      }
    };
    audio
      .play()
      .then(() => {
        if (playbackSessionRef.current !== session) {
          audio.pause();
          return;
        }
        setIsAudioPlaying(true);
      })
      .catch(() => {
        if (playbackSessionRef.current === session) {
          setIsAudioPlaying(false);
        }
      });
  };

  useEffect(() => { setTransLang(lang === 'ar' ? 'none' : lang); }, [lang]);

  // Vérification initiale du statut hors-ligne
  useEffect(() => {
    isQuranDownloaded().then(setDownloaded);
  }, []);

  // Chargement de la sourate avec la traduction et la riwaya sélectionnées
  useEffect(() => {
    stopAudio();
    if (!selectedSurahId) {
      setSurahData(null);
      return;
    }
    let cancelled = false;
    setLoadingSurah(true);
    getSurahData(selectedSurahId, transLang, riwaya).then((data) => {
      if (cancelled) return;
      setSurahData(data);
      setLoadingSurah(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return () => { cancelled = true; };
  }, [selectedSurahId, transLang, riwaya]);

  // Télécharger le Coran complet (Arabe + Traductions Fr/En + Tafsir)
  const handleDownload = async () => {
    setDownloading(true);
    setDownloadProgress(10);
    try {
      await downloadFullQuran((progress) => setDownloadProgress(progress));
      setDownloaded(true);
      if (showToast) showToast(ar?'تم تنزيل القرآن للقراءة دون اتصال':en?'Holy Quran, translations & Tafsir downloaded (100% Offline)!':'Saint Coran, traductions & Tafsir téléchargés avec succès (100% Hors-ligne) !');
    } catch (err) {
      if (showToast) showToast(ar?'تعذر التنزيل، حاول مجددًا':en?'Download failed. Please try again.':'Erreur lors du téléchargement. Veuillez réessayer.');
    } finally {
      setDownloading(false);
    }
  };

  // Marquer un verset
  const handleBookmarkAyah = (surahNum, ayahNum, surahName) => {
    const newBm = saveQuranBookmark(surahNum, ayahNum, surahName);
    setBookmark(newBm);
    setActiveAyah(ayahNum);
    if (showToast) showToast(ar?`تم حفظ موضع القراءة عند الآية ${ayahNum}`:en?`Bookmark saved: ${surahName} (Verse ${ayahNum})`:`Marque-page : ${surahName} (Verset ${ayahNum})`);
  };

  // Vider le cache Coran
  const handleClearCache = async () => {
    if (!window.confirm(ar?'هل تريد حذف النسخة المحفوظة وإعادة تنزيل القرآن؟':en?'Clear offline Quran cache? You will need to download it again.':'Vider le cache ? Tu devras re-télécharger le Coran.')) return;
    await clearQuranCache();
    setDownloaded(false);
    setSelectedSurahId(null);
    setSurahData(null);
    if (showToast) showToast(ar?'تم حذف النسخة المحفوظة':en?'Cache cleared — ready for a fresh download':'Cache vidé — prêt pour un nouveau téléchargement');
  };

  // {ar?'متابعة':'Reprendre'} la lecture
  const handleResumeBookmark = () => {
    if (!bookmark) return;
    setSelectedSurahId(Number(bookmark.surahNumber));
    setActiveAyah(bookmark.ayahNumber);
  };

  // Ouvrir le Tafsir d'un verset
  const handleOpenTafsir = async (ayahNumberInSurah) => {
    if (!surahData) return;
    setLoadingTafsir(true);
    setTafsirModalData({
      surahName: surahData.name,
      englishName: surahData.englishName,
      surahNumber: surahData.number,
      ayahNumber: ayahNumberInSurah,
      text: ar?'جارٍ تحميل التفسير…':en?'Loading certified Tafsir Al-Muyassar...':'Chargement du Tafsir Al-Muyassar certifié...',
    });

    const tafsirText = await getAyahTafsir(surahData.number, ayahNumberInSurah);
    setTafsirModalData({
      surahName: surahData.name,
      englishName: surahData.englishName,
      surahNumber: surahData.number,
      ayahNumber: ayahNumberInSurah,
      text: tafsirText || (ar?'التفسير غير متاح لهذه الآية':en?'Explanation unavailable for this verse.':'Explication indisponible pour ce verset.'),
    });
    setLoadingTafsir(false);
  };

  // Filtrer les sourates
  const filteredSurahs = QURAN_SURAHS.filter((s) => {
    const q = searchQuery.toLowerCase().trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/\p{M}/gu,'');
    if (!q) return true;
    return (
      s.name.includes(q) ||
      s.englishName.toLowerCase().includes(q) ||
      s.englishNameTranslation.toLowerCase().includes(q) ||
      s.id.toString() === q
    );
  });

  return (
    <div className="quran-container" style={{ padding: '1rem', maxWidth: '900px', margin: '0 auto' }}>
      {/* En-tête Statut Hors-ligne (uniquement sur la liste des sourates) */}
      {!selectedSurahId && (
      <div className="quran-status-card" style={{
        background: 'var(--card-bg, rgba(255,255,255,0.05))',
        backdropFilter: 'blur(10px)',
        border: '1px solid var(--card-border, rgba(255,255,255,0.1))',
        borderRadius: '16px',
        padding: '1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              padding: '0.6rem',
              borderRadius: '12px',
              color: '#fff',
              display: 'flex'
            }}>
              <BookOpen size={24} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700' }}>{ar?'القرآن الكريم':en?'القرآن الكريم (Holy Quran)':'القرآن الكريم (Saint Coran)'}</h2>
              <span style={{ fontSize: '0.825rem', opacity: 0.8 }}>
                {ar ? 'رواية حفص وورش • التفسير الميسر • تلاوة صوتية' : 'Hafs & Warsh • Hamidullah (FR) / Saheeh (EN) • Tafsir & Audio'}
              </span>
            </div>
          </div>

          {downloaded ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                background: 'var(--accent-soft)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                padding: '0.4rem 0.85rem',
                borderRadius: '20px',
                fontSize: '0.82rem',
                fontWeight: '600'
              }}>
                <CheckCircle size={15} /> {ar?'متاح دون اتصال':en?'Offline ready':'Hors-ligne actif'}
              </div>
              <button
                onClick={handleClearCache}
                title={ar?'حذف النسخة وإعادة التنزيل':en?'Clear cache and re-download':'Vider le cache et re-télécharger'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: 'transparent',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { e.target.style.color = 'var(--text-primary)'; e.target.style.borderColor = 'var(--text-primary)'; }}
                onMouseLeave={e => { e.target.style.color = 'var(--text-muted)'; e.target.style.borderColor = 'var(--border-color)'; }}
              >
                {ar?'حذف النسخة المحفوظة':en?'🗑 Clear cache':'🗑 Vider le cache'}
              </button>
            </div>
          ) : (
            <button
              onClick={handleDownload}
              disabled={downloading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                border: 'none',
                padding: '0.55rem 1rem',
                borderRadius: '12px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: downloading ? 'not-allowed' : 'pointer'
              }}
            >
              <Download size={16} />
              {ar?(downloading?'جارٍ التنزيل… '+downloadProgress+'%':'تنزيل القرآن والترجمات والتفسير'):en?(downloading?`Downloading... ${downloadProgress}%`:'Download all (Quran, Translation & Tafsir)'):downloading ? `Téléchargement... ${downloadProgress}%` : 'Télécharger tout (Coran, Traduction & Tafsir)'}
            </button>
          )}
        </div>

        {downloading && (
          <div style={{ width: '100%', background: 'rgba(255,255,255,0.1)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${downloadProgress}%`, background: '#10b981', height: '100%', transition: 'width 0.3s ease' }} />
          </div>
        )}

        {/* Marque-page {ar?'متابعة':'Reprendre'} la lecture */}
        {bookmark && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justify: 'space-between',
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px dashed rgba(245, 158, 11, 0.4)',
            padding: '0.6rem 1rem',
            borderRadius: '10px',
            fontSize: '0.875rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b' }}>
              <Bookmark size={16} />
              <span>{ar?'آخر قراءة':en?'Last read':'Dernière lecture'} <strong>{ar?QURAN_SURAHS[bookmark.surahNumber-1]?.name:bookmark.surahName}</strong> ({ar?'الآية':en?'Verse':'Verset'} {bookmark.ayahNumber})</span>
            </div>
            <button
              onClick={handleResumeBookmark}
              style={{
                background: '#f59e0b',
                color: '#fff',
                border: 'none',
                padding: '0.25rem 0.65rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {ar?'متابعة':en?'Resume':'Reprendre'}
            </button>
          </div>
        )}
      </div>
      )}

      {/* VUE 1 : Liste des Sourates */}
      {!selectedSurahId ? (
        <div>
          {/* Barre de Recherche */}
          <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
            <input
              type="text"
              placeholder={ar?'ابحث باسم السورة أو رقمها…':en?'Search a surah (e.g. Al-Fatiha, Yasin, 36)...':'Rechercher une sourate (ex: Al-Fatiha, Yasin, البقرة, 36)...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 2.5rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border, rgba(255,255,255,0.15))',
                background: 'var(--card-bg, rgba(255,255,255,0.05))',
                color: 'inherit',
                fontSize: '0.95rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Grille des Sourates */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '0.85rem'
          }}>
            {filteredSurahs.map((surah) => (
              <div
                key={surah.id}
                onClick={() => setSelectedSurahId(surah.id)}
                className="surah-card"
                style={{
                  background: 'var(--card-bg, rgba(255,255,255,0.03))',
                  border: '1px solid var(--card-border, rgba(255,255,255,0.08))',
                  borderRadius: '14px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'space-between',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease, border-color 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'rgba(245, 158, 11, 0.12)',
                    color: '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'center',
                    fontWeight: '700',
                    fontSize: '0.9rem',
                    flexShrink: 0
                  }}>
                    <span style={{ margin: 'auto' }}>{surah.id}</span>
                  </div>

                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '600' }}>{ar?surah.name:surah.englishName}</h3>
                    <div style={{ fontSize: '0.775rem', opacity: 0.75 }}>
                      {ar?'عدد الآيات '+surah.numberOfAyahs:<>{surah.englishNameTranslation} • {surah.numberOfAyahs} {en ? 'verses' : 'versets'}</>}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Traditional Arabic, Amiri, serif', fontSize: '1.4rem', color: '#f59e0b', fontWeight: 'bold' }}>
                    {!ar && surah.name}
                  </div>
                  <span style={{ fontSize: '0.7rem', opacity: 0.5, textTransform: 'uppercase' }}>
                    {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* VUE 2 : Lecteur de Sourate */
        <div>
          {/* Barre d'outils minimaliste (1 seule ligne) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            background: 'var(--bg-card)',
            padding: '0.55rem 0.75rem',
            borderRadius: '14px',
            marginBottom: showReaderSettings ? '0.6rem' : '1.1rem',
            border: '1px solid var(--border-color)'
          }}>
            <button
              onClick={() => { setShowReaderSettings(false); setSelectedSurahId(null); }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                background: 'var(--accent-soft)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                padding: '0.4rem 0.75rem',
                borderRadius: '999px',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 600
              }}
            >
              <ChevronLeft size={16} /> {ar?'السور':en?'Surahs':'Sourates'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              {/* Lecture / Pause */}
              <button
                onClick={() => (isAudioPlaying ? stopAudio() : playAyahAudio(playingAyah || activeAyah || 1))}
                aria-label={isAudioPlaying ? 'Pause' : 'Play'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: isAudioPlaying ? '#ef4444' : '#f59e0b',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.4rem 0.85rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isAudioPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{isAudioPlaying ? (ar ? 'إيقاف' : 'Stop') : (ar ? 'استماع' : en ? 'Listen' : 'Écouter')}</span>
              </button>

              {/* Bouton Options (Riwaya, Récitateur, Traduction, Taille) */}
              <button
                onClick={() => setShowReaderSettings((v) => !v)}
                aria-expanded={showReaderSettings}
                aria-label={ar ? 'إعدادات القراءة' : en ? 'Reading settings' : 'Options de lecture'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: showReaderSettings ? 'var(--accent-soft)' : 'transparent',
                  color: showReaderSettings ? 'var(--accent)' : 'var(--text-primary)',
                  border: `1px solid ${showReaderSettings ? 'var(--accent)' : 'var(--border-color)'}`,
                  borderRadius: '999px',
                  padding: '0.4rem 0.7rem',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <SlidersHorizontal size={14} />
                <span>{riwaya === 'warsh' ? (ar ? 'ورش' : 'Warsh') : (ar ? 'حفص' : 'Hafs')}</span>
              </button>

              {/* Sourate Prec / Suiv */}
              <button
                disabled={selectedSurahId <= 1}
                onClick={() => setSelectedSurahId((id) => id - 1)}
                aria-label={ar ? 'السورة السابقة' : en ? 'Previous surah' : 'Sourate précédente'}
                className="icon-btn"
                style={{ width: 32, height: 32, opacity: selectedSurahId <= 1 ? 0.35 : 1 }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={selectedSurahId >= 114}
                onClick={() => setSelectedSurahId((id) => id + 1)}
                aria-label={ar ? 'السورة التالية' : en ? 'Next surah' : 'Sourate suivante'}
                className="icon-btn"
                style={{ width: 32, height: 32, opacity: selectedSurahId >= 114 ? 0.35 : 1 }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Panneau d'options repliable (propre, rien n'est tronqué) */}
          {showReaderSettings && (
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '14px',
              padding: '0.9rem 1rem',
              marginBottom: '1.1rem',
              display: 'grid',
              gap: '0.75rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {ar ? 'الرواية' : en ? 'Reading (Riwaya)' : 'Lecture (Riwaya)'}
                </span>
                <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--bg-primary)', padding: '0.2rem', borderRadius: '999px', border: '1px solid var(--border-color)' }}>
                  {['hafs', 'warsh'].map((r) => (
                    <button
                      key={r}
                      onClick={() => handleRiwayaChange(r)}
                      style={{
                        background: riwaya === r ? 'var(--text-primary)' : 'transparent',
                        color: riwaya === r ? 'var(--bg-primary)' : 'var(--text-secondary)',
                        border: 'none',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {r === 'hafs' ? (ar ? 'حفص' : 'Hafs') : (ar ? 'ورش' : 'Warsh')}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Volume2 size={14} /> {ar ? 'القارئ' : en ? 'Reciter' : 'Récitateur'}
                </label>
                <select
                  value={reciterId}
                  onChange={(e) => handleReciterChange(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    padding: '0.5rem 0.7rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {QURAN_RECITERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {ar ? r.nameAr : en ? r.nameEn : r.nameFr}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Languages size={14} /> {ar ? 'الترجمة' : en ? 'Translation' : 'Traduction'}
                </label>
                <select
                  value={transLang}
                  onChange={(e) => setTransLang(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    padding: '0.5rem 0.7rem',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <option value="fr">{ar ? 'ترجمة فرنسية' : '🇫🇷 Français (Hamidullah)'}</option>
                  <option value="en">{ar ? 'ترجمة إنجليزية' : '🇬🇧 English (Saheeh)'}</option>
                  <option value="none">{ar ? 'العربية فقط' : en ? '🇸🇦 Arabic only' : '🇸🇦 Arabe uniquement'}</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Type size={14} /> {ar ? 'حجم الخط' : en ? 'Font size' : 'Taille du texte'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <button
                    onClick={() => setFontSize((prev) => Math.max(18, prev - 2))}
                    className="chip"
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}
                  >
                    A-
                  </button>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, minWidth: '36px', textAlign: 'center' }}>{fontSize}px</span>
                  <button
                    onClick={() => setFontSize((prev) => Math.min(42, prev + 2))}
                    className="chip"
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}
                  >
                    A+
                  </button>
                </div>
              </div>
            </div>
          )}

          {loadingSurah ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', opacity: 0.7 }}>
              <Sparkles className="spin" size={32} style={{ color: '#f59e0b' }} />
              <p>{ar?'جارٍ تحميل السورة…':en?'Loading surah and certified translations...':'Chargement de la sourate et des traductions certifiées...'}</p>
            </div>
          ) : surahData ? (
            <div style={{
              background: 'var(--card-bg, rgba(255,255,255,0.03))',
              border: '1px solid var(--card-border, rgba(255,255,255,0.08))',
              borderRadius: '16px',
              padding: '2rem 1.5rem'
            }}>
              {/* En-tete Sourate */}
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontFamily: 'Traditional Arabic, Amiri, serif', fontSize: '2.5rem', color: 'var(--text-primary)', margin: '0 0 0.3rem 0' }}>
                  {surahData.name}
                </h1>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {ar?'عدد الآيات '+surahData.ayahs.length:<>{surahData.englishName} ({surahData.englishNameTranslation}) • {surahData.ayahs.length} {lang === 'en' ? 'verses' : 'versets'}</>}
                </div>
              </div>

              {/* ── Basmalah ── en-tête décoratif, hors numérotation des versets ── */}
              {surahData.number !== 9 && surahData.number !== 1 && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  margin: '0.5rem 0 2rem 0',
                  padding: '1rem 1.5rem',
                  borderTop: '1px solid var(--border-color)',
                  borderBottom: '1px solid var(--border-color)',
                  position: 'relative',
                }}>
                  {/* Ornements latéraux */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '0.75rem',
                    transform: 'translateY(-50%)',
                    opacity: 0.25,
                    fontSize: '1rem',
                    fontFamily: 'serif',
                  }}>﴾</div>
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    right: '0.75rem',
                    transform: 'translateY(-50%)',
                    opacity: 0.25,
                    fontSize: '1rem',
                    fontFamily: 'serif',
                  }}>﴿</div>

                  {/* Texte de la Basmalah */}
                  <div style={{
                    fontFamily: 'Scheherazade New, Amiri, Traditional Arabic, serif',
                    fontSize: `${fontSize + 2}px`,
                    color: 'var(--text-primary)',
                    direction: 'rtl',
                    lineHeight: '2',
                    letterSpacing: '0.02em',
                    opacity: 0.88,
                  }}>
                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                  </div>

                  {/* Label explicite (non-verset) */}
                  <div style={{
                    fontSize: '0.65rem',
                    color: 'var(--text-muted)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                  }}>
                    {ar?'بسملة غير مرقّمة':en?'Basmalah · unnumbered':'Basmalah · non numérotée'}
                  </div>
                </div>
              )}

              {/* ── Texte continu style Mushaf ── */}
              <div style={{
                direction: 'rtl',
                textAlign: 'justify',
                fontFamily: 'Amiri, Scheherazade New, Traditional Arabic, serif',
                fontSize: `${fontSize}px`,
                lineHeight: '2.8',
                color: 'var(--text-arabic, var(--text-primary))',
                padding: '0 0.5rem',
              }}>
                {surahData.ayahs.map((ayah) => (
                  <span key={ayah.numberInSurah} ref={(el) => (ayahRefs.current[ayah.numberInSurah] = el)}>
                    <span
                      style={{
                        background: activeAyah === ayah.numberInSurah ? 'var(--accent-soft)' : 'transparent',
                        borderRadius: '4px',
                        padding: '0 2px',
                        transition: 'background 0.2s ease',
                      }}
                    >
                      {ayah.text}
                    </span>
                    {/* Numéro de verset en cercle cliquable — Bookmark + Tafsir */}
                    <span
                      title={ar?`الآية ${ayah.numberInSurah}`:en?`Verse ${ayah.numberInSurah} — Click for actions`:`Verset ${ayah.numberInSurah} — Cliquer pour actions`}
                      onClick={() => setActiveAyah(prev => prev === ayah.numberInSurah ? null : ayah.numberInSurah)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '1.8em',
                        height: '1.8em',
                        borderRadius: '50%',
                        border: `1px solid ${activeAyah === ayah.numberInSurah ? 'var(--text-primary)' : 'var(--border-color)'}`,
                        background: activeAyah === ayah.numberInSurah ? 'var(--text-primary)' : 'var(--bg-glass, rgba(0,0,0,0.03))',
                        color: activeAyah === ayah.numberInSurah ? 'var(--bg-primary)' : 'var(--text-secondary)',
                        fontSize: '0.55em',
                        fontWeight: 700,
                        cursor: 'pointer',
                        margin: '0 0.35em',
                        verticalAlign: 'middle',
                        transition: 'all 0.2s ease',
                        flexShrink: 0,
                        direction: 'ltr',
                        fontFamily: "'Outfit', sans-serif",
                        userSelect: 'none',
                      }}
                    >
                      {ayah.numberInSurah}
                    </span>
                    {/* Actions Marque-page & Tafsir au clic sur le numéro */}
                    {activeAyah === ayah.numberInSurah && (
                      <span
                        style={{
                          display: 'inline-flex',
                          gap: '0.35rem',
                          verticalAlign: 'middle',
                          direction: 'ltr',
                        }}
                      >
                        <button
                          onClick={(e) => { e.stopPropagation(); playAyahAudio(ayah.numberInSurah); }}
                          style={{
                            background: playingAyah === ayah.numberInSurah && isAudioPlaying ? '#ef4444' : '#f59e0b',
                            border: 'none',
                            color: '#fff',
                            borderRadius: 6,
                            padding: '0.15rem 0.45rem',
                            fontSize: '0.5em',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            fontFamily: "'Outfit', sans-serif",
                          }}
                        >
                          {playingAyah === ayah.numberInSurah && isAudioPlaying ? <Pause size={10} /> : <Play size={10} />} {ar ? 'استماع' : 'Audio'}
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleBookmarkAyah(surahData.number, ayah.numberInSurah, surahData.englishName); }}
                          style={{
                            background: 'var(--text-primary)',
                            border: 'none',
                            color: 'var(--bg-primary)',
                            borderRadius: 6,
                            padding: '0.15rem 0.45rem',
                            fontSize: '0.5em',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            fontFamily: "'Outfit', sans-serif",
                          }}
                        >
                          <Bookmark size={10} /> {ar?'حفظ':en?'Bookmark':'Marquer'}
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleOpenTafsir(ayah.numberInSurah); }}
                          style={{
                            background: 'var(--accent-soft)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            borderRadius: 6,
                            padding: '0.15rem 0.45rem',
                            fontSize: '0.5em',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            fontFamily: "'Outfit', sans-serif",
                          }}
                        >
                          <Info size={10} /> {ar?'التفسير':'Tafsir'}
                        </button>
                        {onShare && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onShare({
                                id: `quran-${surahData.number}-${ayah.numberInSurah}`,
                                arabic: ayah.text,
                                french: ayah.translation || '',
                                english: ayah.translation || '',
                                category: `${surahData.englishName} (${surahData.number}:${ayah.numberInSurah})`,
                                categoryEn: `${surahData.englishName} (${surahData.number}:${ayah.numberInSurah})`,
                                categoryAr: `${surahData.name} • الآية ${ayah.numberInSurah}`,
                              });
                            }}
                            style={{
                              background: 'var(--accent-soft)',
                              border: '1px solid var(--border-color)',
                              color: 'var(--text-primary)',
                              borderRadius: 6,
                              padding: '0.15rem 0.45rem',
                              fontSize: '0.5em',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                              fontFamily: "'Outfit', sans-serif",
                            }}
                          >
                            <Share2 size={10} /> {ar ? 'مشاركة' : lang === 'en' ? 'Share' : 'Partager'}
                          </button>
                        )}
                      </span>
                    )}
                  </span>
                ))}
              </div>

              {/* ── Traductions sous le texte ── */}
              {transLang !== 'none' && (
                <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: '1rem' }}>
                    {transLang === 'fr' ? '🇫🇷 Traduction — Hamidullah' : '🇬🇧 Translation — Saheeh International'}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {surahData.ayahs.map((ayah) => ayah.translation ? (
                      <div key={ayah.numberInSurah} style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                        <span style={{
                          flexShrink: 0,
                          background: 'var(--accent-soft)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-color)',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: 6,
                          marginTop: '0.15rem',
                        }}>{ayah.numberInSurah}</span>
                        <p style={{
                          margin: 0,
                          fontSize: `${Math.max(13, fontSize - 9)}px`,
                          lineHeight: '1.75',
                          color: 'var(--text-secondary)',
                          fontStyle: 'italic',
                        }}>{ayah.translation}</p>
                      </div>
                    ) : null)}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p style={{ textAlign: 'center', opacity: 0.7 }}>{ar?'تعذر تحميل السورة.':'Impossible de charger cette sourate.'}</p>
          )}
        </div>
      )}

      {/* MODAL TAFSIR AL-MUYASSAR */}
      {tafsirModalData && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem'
        }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '20px',
            maxWidth: '620px',
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-hover)',
            position: 'relative',
            color: 'var(--text-primary)'
          }}>
            <button
              onClick={() => setTafsirModalData(null)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'var(--accent-soft)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              <Info size={18} />
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>
                {ar?'التفسير الميسر':'Tafsir Al-Muyassar (التفسير الميسر)'}
              </h3>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              {ar?tafsirModalData.surahName+' • الآية':en?<>Surah {tafsirModalData.englishName} ({tafsirModalData.surahName}) • Verse</>:<>Sourate {tafsirModalData.englishName} ({tafsirModalData.surahName}) • Verset</>} {tafsirModalData.ayahNumber}
            </div>

            {loadingTafsir ? (
              <div style={{ textAlign: 'center', padding: '2rem 0', opacity: 0.7 }}>
                <Sparkles className="spin" size={24} style={{ color: 'var(--text-primary)' }} />
                <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>{ar ? 'جارٍ تحميل التفسير…' : en ? 'Loading official explanation...' : 'Chargement de l\'explication officielle...'}</p>
              </div>
            ) : (
              <div style={{
                background: 'var(--accent-soft)',
                border: '1px solid var(--border-color)',
                borderRadius: '14px',
                padding: '1.25rem',
                direction: 'rtl',
                textAlign: 'justify',
                fontFamily: 'Amiri, Scheherazade New, Traditional Arabic, serif',
                fontSize: '1.3rem',
                lineHeight: '2.2',
                color: 'var(--text-arabic, var(--text-primary))'
              }}>
                {tafsirModalData.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mini-lecteur Audio Coran persistant */}
      {playingAyah !== null && surahData && (
        <div
          role="region"
          aria-label={ar ? 'مشغل التلاوة' : lang === 'en' ? 'Quran audio player' : 'Lecteur audio du Coran'}
          style={{
            position: 'fixed',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))',
            width: 'calc(100% - 2rem)',
            maxWidth: '640px',
            background: 'var(--bg-primary, #121212)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '0.65rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
            zIndex: 120,
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {ar ? `${surahData.name} • الآية ${playingAyah}` : `${surahData.englishName} • ${lang === 'en' ? 'Verse' : 'Verset'} ${playingAyah}/${surahData.ayahs.length}`}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {(() => {
                const rec = QURAN_RECITERS.find((r) => r.id === reciterId) || QURAN_RECITERS[0];
                return ar ? rec.nameAr : lang === 'en' ? rec.nameEn : rec.nameFr;
              })()}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
            <button
              className="icon-btn"
              disabled={playingAyah <= 1}
              onClick={() => playAyahAudio(playingAyah - 1)}
              aria-label={ar ? 'الآية السابقة' : lang === 'en' ? 'Previous verse' : 'Verset précédent'}
              style={{ width: 32, height: 32, opacity: playingAyah <= 1 ? 0.4 : 1 }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => {
                if (isAudioPlaying && audioRef.current) {
                  audioRef.current.pause();
                  setIsAudioPlaying(false);
                } else if (audioRef.current && audioRef.current.src) {
                  audioRef.current.play().then(() => setIsAudioPlaying(true)).catch(() => {});
                } else {
                  playAyahAudio(playingAyah);
                }
              }}
              aria-label={isAudioPlaying ? 'Pause' : 'Play'}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: 'none',
                background: '#f59e0b',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {isAudioPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              className="icon-btn"
              disabled={playingAyah >= surahData.ayahs.length}
              onClick={() => playAyahAudio(playingAyah + 1)}
              aria-label={ar ? 'الآية التالية' : lang === 'en' ? 'Next verse' : 'Verset suivant'}
              style={{ width: 32, height: 32, opacity: playingAyah >= surahData.ayahs.length ? 0.4 : 1 }}
            >
              <ChevronRight size={16} />
            </button>
            <button
              className="icon-btn"
              onClick={stopAudio}
              aria-label={ar ? 'إيقاف' : 'Close'}
              style={{ width: 32, height: 32 }}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
