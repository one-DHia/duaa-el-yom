// Service de gestion du Coran certifié (Tanzil.net, Hamidullah FR, Saheeh EN, Tafsir Al-Muyassar)

const DB_NAME = 'DuaaElYomQuranDB';
const DB_VERSION = 2; // Incrémenté pour purger l'ancien cache avec Basmalah mal incluse

// ── Supprime les voyelles / diacritiques arabes pour comparaison ──
const DIACRITIC_RE = /[\u064B-\u065F\u0610-\u061A\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\uFE70-\uFE7F\u0640]/g;
const stripDiacritics = (s) => s.replace(DIACRITIC_RE, '').replace(/\s+/g, ' ').trim();

/**
 * Supprime la Basmalah du début du texte du premier verset pour toutes les sourates
 * sauf Al-Fatiha (1) où elle EST le verset 1, et At-Tawbah (9) qui n'en a pas.
 * L'algorithme est basé sur la recherche de "الرحيم" (fin de la Basmalah) sans diacritiques.
 */
function removeBismillahPrefix(text, surahNum) {
  if (Number(surahNum) === 1 || Number(surahNum) === 9) return text;

  const clean = stripDiacritics(text);

  // Vérifier que ça commence bien par la Basmalah (بسم الله...)
  if (!clean.startsWith('بسم') && !clean.startsWith('ب سم')) return text;

  // Trouver la fin de la Basmalah = "الرحيم"
  const RAHIM = 'الرحيم';
  const rahimIdx = clean.indexOf(RAHIM);
  if (rahimIdx === -1) return text;

  // Nombre de caractères non-diacritiques à sauter dans le texte original
  const skipCount = rahimIdx + RAHIM.length;

  // Trouver la position correspondante dans le texte original avec diacritiques
  let origPos = 0;
  let cleanCount = 0;
  while (origPos < text.length && cleanCount < skipCount) {
    if (!DIACRITIC_RE.test(text[origPos])) cleanCount++;
    origPos++;
  }

  const result = text.slice(origPos).trim();
  return result.length > 0 ? result : text;
}
const STORE_NAME = 'quranStore';

const API_UTHMANI = 'https://api.alquran.cloud/v1/quran/quran-uthmani';
const API_TRANSLATION_FR = 'https://api.alquran.cloud/v1/quran/fr.hamidullah';
const API_TRANSLATION_EN = 'https://api.alquran.cloud/v1/quran/en.sahih';
const API_TAFSIR_MUYASSAR = 'https://api.alquran.cloud/v1/quran/ar.muyassar';

// Initialisation IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB non supporté par votre navigateur'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

// Helper IndexedDB Get
async function dbGet(key) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

// Helper IndexedDB Put
async function dbPut(key, value) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => reject(e.target.error);
    });
  } catch (err) {
    console.error('Erreur dbPut:', err);
  }
}

// Vider tout le cache Coran (IndexedDB)
export async function clearQuranCache() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  } catch (err) {
    console.error('Erreur clearQuranCache:', err);
    return false;
  }
}

// Vérifier si le Coran complet est disponible en local
export async function isQuranDownloaded() {
  const data = await dbGet('full_quran_uthmani');
  return !!data;
}

// Télécharger et stocker le Coran complet (Arabe, Traductions FR/EN, Tafsir)
export async function downloadFullQuran(onProgress) {
  try {
    if (onProgress) onProgress(10);

    // 1. Telecharger Texte Arabe Uthmani
    const resUthmani = await fetch(API_UTHMANI);
    if (!resUthmani.ok) throw new Error('Erreur téléchargement texte Arabe');
    const dataUthmani = await resUthmani.json();
    await dbPut('full_quran_uthmani', dataUthmani.data.surahs);
    if (onProgress) onProgress(40);

    // 2. Telecharger Traduction Francaise (Hamidullah)
    const resFr = await fetch(API_TRANSLATION_FR);
    if (resFr.ok) {
      const dataFr = await resFr.json();
      await dbPut('full_quran_fr', dataFr.data.surahs);
    }
    if (onProgress) onProgress(65);

    // 3. Telecharger Traduction Anglaise (Saheeh International)
    const resEn = await fetch(API_TRANSLATION_EN);
    if (resEn.ok) {
      const dataEn = await resEn.json();
      await dbPut('full_quran_en', dataEn.data.surahs);
    }
    if (onProgress) onProgress(85);

    // 4. Telecharger Tafsir Al-Muyassar
    const resTafsir = await fetch(API_TAFSIR_MUYASSAR);
    if (resTafsir.ok) {
      const dataTafsir = await resTafsir.json();
      await dbPut('full_tafsir_muyassar', dataTafsir.data.surahs);
    }

    await dbPut('downloaded_at', new Date().toISOString());
    if (onProgress) onProgress(100);
    return true;
  } catch (error) {
    console.error('Erreur téléchargement complet du Coran:', error);
    throw error;
  }
}

// Récupérer les ayat d'une sourate (Arabe + Traduction Fr / En si demandée)
export async function getSurahData(surahNumber, transLang = 'fr') {
  try {
    let surahUthmani = null;
    let surahTrans = null;

    // 1. Essayer depuis IndexedDB
    const fullUthmani = await dbGet('full_quran_uthmani');
    if (fullUthmani && Array.isArray(fullUthmani)) {
      surahUthmani = fullUthmani.find((s) => s.number === Number(surahNumber));
    }

    const storeKeyTrans = transLang === 'en' ? 'full_quran_en' : 'full_quran_fr';
    const fullTrans = await dbGet(storeKeyTrans);
    if (fullTrans && Array.isArray(fullTrans)) {
      surahTrans = fullTrans.find((s) => s.number === Number(surahNumber));
    }

    // 2. Fallback réseau si non trouvé en local
    if (!surahUthmani) {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`);
      if (res.ok) {
        const json = await res.json();
        surahUthmani = json.data;
      }
    }

    if (!surahTrans && transLang !== 'none') {
      const edition = transLang === 'en' ? 'en.sahih' : 'fr.hamidullah';
      const resT = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`);
      if (resT.ok) {
        const jsonT = await resT.json();
        surahTrans = jsonT.data;
      }
    }

    if (!surahUthmani) return null;

    // Combiner l'arabe et la traduction
    const ayahsCombined = surahUthmani.ayahs.map((ayah, idx) => {
      const isFirstAyah = idx === 0 && Number(surahNumber) !== 1;

      // Nettoyer la Basmalah du verset 1 (elle est affichée séparément en en-tête)
      const cleanArabicText = isFirstAyah
        ? removeBismillahPrefix(ayah.text, surahNumber)
        : ayah.text;

      let translationText = surahTrans && surahTrans.ayahs && surahTrans.ayahs[idx]
        ? surahTrans.ayahs[idx].text
        : null;

      if (isFirstAyah && translationText) {
        translationText = translationText
          .replace(/^(Au nom d[''']Allah,?[^.]*\.\s*|In the name of Allah,?[^.]*\.\s*|بِسۡمِ ٱللَّهِ[^]*?ٱلرَّحِیمِ\s*)/ui, '')
          .trim();
      }

      return {
        ...ayah,
        text: cleanArabicText,
        translation: translationText,
      };
    });

    return {
      ...surahUthmani,
      ayahs: ayahsCombined,
    };
  } catch (err) {
    console.error(`Erreur getSurahData ${surahNumber}:`, err);
    return null;
  }
}

// Récupérer le Tafsir Al-Muyassar d'un verset spécifique
export async function getAyahTafsir(surahNumber, ayahNumberInSurah) {
  try {
    // 1. Tenter depuis IndexedDB
    const fullTafsir = await dbGet('full_tafsir_muyassar');
    if (fullTafsir && Array.isArray(fullTafsir)) {
      const surahT = fullTafsir.find((s) => s.number === Number(surahNumber));
      if (surahT && surahT.ayahs) {
        const ayahT = surahT.ayahs.find((a) => a.numberInSurah === Number(ayahNumberInSurah));
        if (ayahT) return ayahT.text;
      }
    }

    // 2. Fallback réseau
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumberInSurah}/ar.muyassar`);
    if (res.ok) {
      const json = await res.json();
      return json.data ? json.data.text : null;
    }
    return null;
  } catch (err) {
    console.error(`Erreur getAyahTafsir ${surahNumber}:${ayahNumberInSurah}`, err);
    return null;
  }
}

// Récupérer le marque-page (Dernière lecture)
export function getQuranBookmark() {
  try {
    const saved = localStorage.getItem('duaa_quran_bookmark');
    return saved ? JSON.parse(saved) : null;
  } catch (_) {
    return null;
  }
}

// Sauvegarder un marque-page
export function saveQuranBookmark(surahNumber, ayahNumber, surahName) {
  try {
    const bookmark = {
      surahNumber,
      ayahNumber,
      surahName,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem('duaa_quran_bookmark', JSON.stringify(bookmark));
    return bookmark;
  } catch (_) {
    return null;
  }
}
