import React, { useState, useEffect } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export default function AudioPlayer({ textArabic, lang = 'fr' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [supported, setSupported] = useState(true);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSupported(false);
    }
  }, []);

  const handlePlayPause = () => {
    if (!supported) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textArabic);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find(v => v.lang.includes('ar'));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  return (
    <div className="audio-bar">
      <button 
        className="play-btn" 
        onClick={handlePlayPause}
        title={isPlaying ? "Pause" : "Play Audio"}
      >
        {isPlaying ? <Pause size={20} /> : <Play size={20} style={{ marginLeft: 2 }} />}
      </button>

      <div className="audio-info">
        <span className="audio-title">{t.audioTitle}</span>
        <span className="audio-subtitle">
          {isPlaying ? t.audioSubtitlePlaying : t.audioSubtitleIdle}
        </span>
      </div>

      <div style={{ color: 'var(--accent-gold-light)' }}>
        <Sparkles size={18} />
      </div>
    </div>
  );
}
