import { getAyahAudioUrl } from './quranService.js';

const DEFAULT_RECITER = 'Alafasy_128kbps';

const NAMED_SURAHS = [
  { pattern: /al-?fatiha/i, surah: 1, start: 1, end: 7 },
  { pattern: /al-?ikhlas/i, surah: 112, start: 1, end: 4 },
  { pattern: /al-?falaq/i, surah: 113, start: 1, end: 5 },
  { pattern: /an-?nas\b/i, surah: 114, start: 1, end: 6 },
];

/**
 * Parses a duaa's `source` string (e.g. "Coran 2:255", "Coran 43:13-14", "Sourate Al-Ikhlas")
 * and returns a list of EveryAyah MP3 URLs if it's a Quranic invocation.
 */
export function getQuranicAudioTracks(duaa, reciterId = DEFAULT_RECITER) {
  const source = String(duaa?.source || '');
  if (!source) return [];

  // Match "Coran 2:255" or "Coran 43:13-14" or "2:255"
  const rangeMatch = source.match(/(?:coran|quran|sourate)?\s*(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/i);
  if (rangeMatch) {
    const surah = Number(rangeMatch[1]);
    const start = Number(rangeMatch[2]);
    const end = rangeMatch[3] ? Number(rangeMatch[3]) : start;
    if (surah >= 1 && surah <= 114 && start >= 1 && end >= start && end - start <= 15) {
      const urls = [];
      for (let ayah = start; ayah <= end; ayah++) {
        urls.push(getAyahAudioUrl(surah, ayah, reciterId));
      }
      return urls;
    }
  }

  for (const item of NAMED_SURAHS) {
    if (item.pattern.test(source)) {
      const urls = [];
      for (let ayah = item.start; ayah <= item.end; ayah++) {
        urls.push(getAyahAudioUrl(item.surah, ayah, reciterId));
      }
      return urls;
    }
  }

  return [];
}

/**
 * Resolves the hybrid audio strategy for a given duaa:
 * 1. Quranic invocations -> real human recitation from EveryAyah (157/370 duaas).
 * 2. Other invocations -> pre-generated Neural TTS MP3 at `/audio/duaas/<id>.mp3` if present,
 *    with automatic fallback to browser speechSynthesis.
 */
export function resolveDuaaAudio(duaa, reciterId = DEFAULT_RECITER) {
  const quranTracks = getQuranicAudioTracks(duaa, reciterId);
  if (quranTracks.length > 0) {
    return {
      mode: 'human',
      tracks: quranTracks,
    };
  }

  if (duaa?.id) {
    return {
      mode: 'neural',
      tracks: [`/audio/duaas/${encodeURIComponent(duaa.id)}.mp3`],
    };
  }

  return {
    mode: 'tts',
    tracks: [],
  };
}
