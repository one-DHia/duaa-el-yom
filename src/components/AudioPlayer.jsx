import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Pause, Play, Repeat, Volume2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { resolveDuaaAudio } from '../services/duaaAudioService';

export default function AudioPlayer({ duaa, textArabic, lang = 'fr' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rate, setRate] = useState(1);
  const [loop, setLoop] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeMode, setActiveMode] = useState(null);

  const audioRef = useRef(null);
  const trackIdxRef = useRef(0);
  const loopRef = useRef(loop);
  const rateRef = useRef(rate);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;
  const ar = lang === 'ar';
  const en = lang === 'en';
  const arabicContent = duaa?.arabic || textArabic || '';

  const resolved = useMemo(() => resolveDuaaAudio(duaa), [duaa]);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    rateRef.current = rate;
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const stopAll = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.src = '';
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    trackIdxRef.current = 0;
    setIsPlaying(false);
    setIsLoading(false);
    setProgress(0);
  }, []);

  useEffect(() => () => stopAll(), [stopAll]);

  const playSpeechFallback = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !arabicContent) {
      setIsPlaying(false);
      setIsLoading(false);
      return;
    }
    window.speechSynthesis.cancel();
    setActiveMode('tts');
    setIsLoading(false);

    const utterance = new SpeechSynthesisUtterance(arabicContent);
    utterance.lang = 'ar-SA';
    utterance.rate = rateRef.current * 0.85;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes('ar'));
    if (arabicVoice) utterance.voice = arabicVoice;

    utterance.onend = () => {
      if (loopRef.current) {
        playSpeechFallback();
      } else {
        setIsPlaying(false);
        setProgress(0);
      }
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  }, [arabicContent]);

  const playTrackAt = useCallback(
    (index) => {
      const tracks = resolved.tracks;
      if (!tracks || index >= tracks.length) {
        if (loopRef.current && tracks.length > 0) {
          trackIdxRef.current = 0;
          playTrackAt(0);
        } else {
          setIsPlaying(false);
          setIsLoading(false);
          setProgress(0);
        }
        return;
      }

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      trackIdxRef.current = index;
      setActiveMode(resolved.mode);
      setIsLoading(true);

      audio.src = tracks[index];
      audio.playbackRate = rateRef.current;

      audio.oncanplay = () => setIsLoading(false);
      audio.ontimeupdate = () => {
        if (!audio.duration || Number.isNaN(audio.duration)) return;
        const trackProgress = audio.currentTime / audio.duration;
        const overall = ((index + trackProgress) / tracks.length) * 100;
        setProgress(Math.min(100, overall));
      };
      audio.onended = () => {
        playTrackAt(index + 1);
      };
      audio.onerror = () => {
        // Fallback seamlessly to browser TTS if neural MP3 isn't generated yet or offline
        setIsLoading(false);
        playSpeechFallback();
      };

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(() => {
          setIsLoading(false);
          playSpeechFallback();
        });
    },
    [resolved, playSpeechFallback]
  );

  const handlePlayPause = () => {
    if (isPlaying) {
      stopAll();
      return;
    }
    if (resolved.tracks.length > 0) {
      playTrackAt(0);
    } else {
      playSpeechFallback();
    }
  };

  const toggleRate = () => {
    setRate((prev) => (prev === 1 ? 0.75 : 1));
  };

  const badgeLabel = (() => {
    const mode = activeMode || resolved.mode;
    if (mode === 'human') {
      return ar ? 'تلاوة صوتية • العفاسي' : en ? 'Human voice • Alafasy' : 'Voix humaine • Alafasy';
    }
    if (mode === 'neural' && activeMode === 'neural') {
      return ar ? 'صوت عربي واقعي' : en ? 'Realistic Arabic voice' : 'Voix arabe réaliste';
    }
    return isPlaying ? t.audioSubtitlePlaying : t.audioSubtitleIdle;
  })();

  return (
    <div className="audio-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        <button
          className="play-btn"
          onClick={handlePlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          title={isPlaying ? 'Pause' : (ar ? 'استماع' : en ? 'Listen' : 'Écouter')}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
        </button>

        <div className="audio-info" style={{ minWidth: 0, flex: 1 }}>
          <span className="audio-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Volume2 size={14} aria-hidden="true" />
            {t.audioTitle}
          </span>
          <span className="audio-subtitle">
            {isLoading ? (ar ? 'جارٍ التحميل…' : en ? 'Loading audio...' : 'Chargement audio...') : badgeLabel}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
          <button
            type="button"
            onClick={toggleRate}
            className={`chip ${rate < 1 ? 'active' : ''}`}
            aria-label={ar ? 'سرعة القراءة' : en ? 'Playback speed' : 'Vitesse de lecture'}
            title={ar ? 'سرعة بطيئة للتعلم' : en ? 'Slow speed for learning' : 'Vitesse lente pour apprendre la prononciation'}
            style={{ fontSize: '0.72rem', padding: '0.22rem 0.5rem', minHeight: '28px' }}
          >
            {rate === 1 ? '1×' : '0.75×'}
          </button>

          <button
            type="button"
            onClick={() => setLoop((v) => !v)}
            className={`icon-btn ${loop ? 'active' : ''}`}
            aria-label={ar ? 'تكرار' : en ? 'Repeat' : 'Répéter en boucle'}
            aria-pressed={loop}
            title={ar ? 'تكرار' : en ? 'Loop' : 'Répéter en boucle'}
            style={{
              width: 30,
              height: 30,
              background: loop ? 'var(--accent-soft)' : undefined,
              color: loop ? 'var(--accent)' : undefined,
              borderColor: loop ? 'var(--accent)' : undefined,
            }}
          >
            <Repeat size={14} />
          </button>
        </div>
      </div>

      {isPlaying && progress > 0 && (
        <div
          aria-hidden="true"
          style={{
            width: '100%',
            height: '3px',
            borderRadius: '999px',
            background: 'var(--border-color)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'var(--accent, #d97706)',
              transition: 'width 0.15s linear',
            }}
          />
        </div>
      )}
    </div>
  );
}
