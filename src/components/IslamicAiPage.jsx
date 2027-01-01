import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  Scale,
} from 'lucide-react';

const SUGGESTIONS = {
  fr: [
    'Quel est le mérite des adhkar du matin et du soir ?',
    'Le hadith « Cherchez la science jusqu’en Chine » est-il authentique ?',
    'Que dit le Coran sur la patience dans l’épreuve ?',
    'Comment accomplir la prière de consultation (Istikhara) ?',
  ],
  en: [
    'What is the virtue of morning and evening Adhkar?',
    'Is the hadith "Seek knowledge even in China" authentic or weak?',
    'What does the Quran say about patience during hardship?',
    'How do I perform Salat al-Istikhara?',
  ],
  ar: [
    'ما فضل أذكار الصباح والمساء؟',
    'ما صحة حديث «اطلبوا العلم ولو في الصين»؟',
    'ماذا يقول القرآن عن الصبر عند الابتلاء؟',
    'كيف أصلّي صلاة الاستخارة؟',
  ],
};

const GRADE_STYLES = {
  sahih: { bg: 'rgba(16, 185, 129, 0.14)', color: '#10b981', border: 'rgba(16, 185, 129, 0.38)', labelFr: 'Sahih • Authentique', labelEn: 'Sahih • Authentic', labelAr: 'صحيح' },
  hasan: { bg: 'rgba(59, 130, 246, 0.14)', color: '#3b82f6', border: 'rgba(59, 130, 246, 0.38)', labelFr: 'Hasan • Bon', labelEn: 'Hasan • Good', labelAr: 'حسن' },
  daif: { bg: 'rgba(245, 158, 11, 0.15)', color: '#d97706', border: 'rgba(245, 158, 11, 0.4)', labelFr: 'Da‘if • Faible', labelEn: 'Da‘if • Weak', labelAr: 'ضعيف' },
  mawdu: { bg: 'rgba(239, 68, 68, 0.14)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.4)', labelFr: 'Mawdu‘ • Inventé', labelEn: 'Mawdu‘ • Fabricated', labelAr: 'موضوع' },
  unknown: { bg: 'var(--accent-soft)', color: 'var(--text-secondary)', border: 'var(--border-color)', labelFr: 'À vérifier', labelEn: 'Unverified', labelAr: 'يحتاج مراجعة' },
};

export default function IslamicAiPage({ lang = 'fr', go, showToast }) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [copiedIdx, setCopiedIdx] = useState(null);

  const ar = lang === 'ar';
  const en = lang === 'en';
  const suggestions = SUGGESTIONS[lang] || SUGGESTIONS.fr;

  const askQuestion = async (rawText) => {
    const q = String(rawText ?? question).trim();
    if (!q || loading) return;

    setError('');
    setLoading(true);
    setQuestion('');

    try {
      const res = await fetch('/api/islamic-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, lang }),
      });
      const json = await res.json();
      if (!res.ok || !json.data) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setHistory((prev) => [{ question: q, result: json.data, id: Date.now() }, ...prev]);
    } catch (_) {
      setHistory((prev) => [
        {
          question: q,
          id: Date.now(),
          result: {
            fallback: true,
            answer: ar
              ? 'المساعد الذكي غير متاح مؤقتاً حالياً. تحقّق من اتصالك بالإنترنت أو حاول مجدداً بعد قليل.'
              : en
                ? 'The AI assistant is temporarily unavailable right now. Please check your connection or try again in a moment.'
                : 'L’assistant IA est momentanément indisponible. Vérifiez votre connexion ou réessayez dans quelques instants.',
            quranProof: null,
            hadithProofs: [],
            note: '',
          },
        },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyResult = async (entry, idx) => {
    const { question: q, result } = entry;
    const parts = [q, '', result.answer];
    if (result.quranProof) {
      parts.push('', `${result.quranProof.arabic || ''}\n${result.quranProof.translation || ''} (${result.quranProof.reference})`);
    }
    if (result.hadithProofs?.length) {
      for (const h of result.hadithProofs) {
        parts.push('', `${h.translation || h.arabic} — ${h.source} [${h.gradeLabel || h.grade}]`);
      }
    }
    try {
      await navigator.clipboard.writeText(parts.join('\n').trim());
      setCopiedIdx(idx);
      if (showToast) showToast(ar ? 'تم نسخ الإجابة' : en ? 'Answer copied!' : 'Réponse copiée !');
      setTimeout(() => setCopiedIdx(null), 2000);
    } catch (_) {}
  };

  return (
    <section className="ai-page" aria-labelledby="ai-heading">
      <button type="button" className="seo-back-btn" onClick={() => go('daily')}>
        {ar ? <ArrowRight size={15} aria-hidden="true" /> : <ArrowLeft size={15} aria-hidden="true" />}
        <span>{ar ? 'الرئيسية' : en ? 'Home' : 'Accueil'}</span>
      </button>

      <header className="ai-hero">
        <div className="ai-hero-badge">
          <Sparkles size={14} aria-hidden="true" />
          <span>{ar ? 'الباحث الشرعي الذكي' : en ? 'Verified Islamic AI' : 'Assistant Islamique Sourcé'}</span>
        </div>
        <h1 id="ai-heading" className="ai-title">
          {ar
            ? 'اسأل مع الدليل من القرآن والحديث ودرجته'
            : en
              ? 'Ask with Quran & Hadith Proofs + Grading'
              : 'Posez une question avec preuve (Coran & Hadith)'}
        </h1>
        <p className="ai-subtitle">
          {ar
            ? 'كل إجابة مرفقة بالدليل من القرآن أو السنة مع بيان درجة الحديث (صحيح، حسن، ضعيف أو موضوع).'
            : en
              ? 'Every answer cites Quran or Sunnah proofs and specifies the hadith grade (Sahih, Hasan, Da‘if, or Mawdu‘).'
              : 'Chaque réponse cite une preuve du Coran ou de la Sunnah en précisant le degré du hadith (Sahih, Hasan, Da‘if ou Mawdu‘).'}
        </p>

        {/* Legend for Hadith Grades */}
        <div className="ai-legend">
          {['sahih', 'hasan', 'daif', 'mawdu'].map((g) => {
            const st = GRADE_STYLES[g];
            return (
              <span
                key={g}
                className="ai-grade-badge"
                style={{ background: st.bg, color: st.color, borderColor: st.border }}
              >
                {ar ? st.labelAr : en ? st.labelEn : st.labelFr}
              </span>
            );
          })}
        </div>
      </header>

      {/* Question Form */}
      <form
        className="ai-form"
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion();
        }}
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          disabled={loading}
          placeholder={
            ar
              ? 'اكتب سؤالك هنا (مثال: ما صحة حديث... أو ما دليل...)'
              : en
                ? 'Ask a question (e.g. Is this hadith authentic? What does the Quran say about...)'
                : 'Posez votre question (ex. Ce hadith est-il authentique ? Que dit le Coran sur...)'
          }
        />
        <button type="submit" disabled={loading || !question.trim()} aria-label={ar ? 'إرسال' : en ? 'Send' : 'Envoyer'}>
          <Send size={16} />
        </button>
      </form>

      {/* Suggested Starter Questions */}
      {history.length === 0 && !loading && (
        <div className="ai-suggestions">
          {suggestions.map((s, i) => (
            <button key={i} type="button" className="ai-suggestion-btn" onClick={() => askQuestion(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="ai-card ai-loading" role="status" aria-live="polite">
          <Sparkles size={18} className="spin" style={{ color: 'var(--accent)' }} />
          <span>
            {ar
              ? 'جارٍ البحث في الأدلة والتحقق من درجة الحديث…'
              : en
                ? 'Searching Quran & Hadith proofs and checking authenticity...'
                : 'Recherche des preuves (Coran & Hadith) et vérification du degré…'}
          </span>
        </div>
      )}

      {/* Error Notice */}
      {error && (
        <div className="ai-card ai-error" role="alert">
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Answers Feed */}
      <div className="ai-feed">
        {history.map((entry, idx) => {
          const { result } = entry;
          return (
            <article key={entry.id} className="ai-card">
              <div className="ai-card-top">
                <h2 className="ai-q">{entry.question}</h2>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleCopyResult(entry, idx)}
                  aria-label={ar ? 'نسخ' : en ? 'Copy' : 'Copier'}
                  style={{ width: 32, height: 32, minWidth: 32, minHeight: 32 }}
                >
                  {copiedIdx === idx ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
                </button>
              </div>

              <p className="ai-answer">{result.answer}</p>

              {/* Quran Proof */}
              {result.quranProof && (
                <div className="ai-proof ai-proof-quran">
                  <div className="ai-proof-head">
                    <span className="ai-proof-title">
                      <BookOpen size={14} aria-hidden="true" />
                      {ar ? 'الدليل من القرآن الكريم' : en ? 'Proof from the Holy Quran' : 'Preuve du Saint Coran'}
                    </span>
                    <span className="ai-ref-pill">{result.quranProof.reference}</span>
                  </div>
                  {result.quranProof.arabic && (
                    <div className="ai-proof-arabic" dir="rtl" lang="ar">
                      {result.quranProof.arabic}
                    </div>
                  )}
                  {!ar && result.quranProof.translation && (
                    <p className="ai-proof-text">« {result.quranProof.translation} »</p>
                  )}
                </div>
              )}

              {/* Hadith Proofs with Grading Badges */}
              {result.hadithProofs && result.hadithProofs.length > 0 && (
                <div className="ai-hadiths">
                  {result.hadithProofs.map((h, hIdx) => {
                    const gradeKey = GRADE_STYLES[h.grade] ? h.grade : 'unknown';
                    const st = GRADE_STYLES[gradeKey];
                    const gradeText = h.gradeLabel || (ar ? st.labelAr : en ? st.labelEn : st.labelFr);
                    return (
                      <div key={hIdx} className="ai-proof">
                        <div className="ai-proof-head">
                          <span className="ai-proof-title">
                            <ShieldCheck size={14} aria-hidden="true" />
                            {ar ? 'الدليل من السنة النبوية' : en ? 'Proof from the Sunnah' : 'Preuve de la Sunnah'}
                          </span>
                          <span
                            className="ai-grade-badge"
                            style={{ background: st.bg, color: st.color, borderColor: st.border }}
                          >
                            {gradeText}
                          </span>
                        </div>
                        {h.arabic && (
                          <div className="ai-proof-arabic" dir="rtl" lang="ar">
                            {h.arabic}
                          </div>
                        )}
                        {!ar && h.translation && <p className="ai-proof-text">« {h.translation} »</p>}
                        <div className="ai-proof-meta">
                          <span>{h.source}</span>
                          {h.scholar && <span>• {h.scholar}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {result.note && (
                <div className="ai-note">
                  <Scale size={13} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{result.note}</span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="ai-disclaimer">
        {ar
          ? 'تنبيه: هذا المساعد أداة للبحث والتعلم ولا يغني عن استفتاء العلماء وأهل الاختصاص في المسائل الشخصية.'
          : en
            ? 'Note: This assistant is a research tool and does not replace consulting a qualified scholar or imam for personal rulings.'
            : 'Rappel : cet assistant est un outil d’aide à la recherche et ne remplace pas l’avis d’un savant ou d’un imam qualifié pour une fatwa personnelle.'}
      </p>
    </section>
  );
}
