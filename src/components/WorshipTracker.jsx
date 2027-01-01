import React, { useState, useMemo } from 'react';
import {
  Check,
  Plus,
  Trash2,
  RotateCcw,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  BookOpen,
  Heart,
  ArrowUpRight,
  Flame,
} from 'lucide-react';
import { recordRecitation } from '../services/streakService';

const PRAYERS = [
  { id: 'fajr', icon: Sunrise, fr: 'Fajr', en: 'Fajr', ar: 'الفجر' },
  { id: 'dhuhr', icon: Sun, fr: 'Dhuhr', en: 'Dhuhr', ar: 'الظهر' },
  { id: 'asr', icon: Sun, fr: 'Asr', en: 'Asr', ar: 'العصر' },
  { id: 'maghrib', icon: Sunset, fr: 'Maghrib', en: 'Maghrib', ar: 'المغرب' },
  { id: 'isha', icon: Moon, fr: 'Isha', en: 'Isha', ar: 'العشاء' },
];

const WIRD = [
  { id: 'sabah', icon: Sunrise, fr: 'Adhkar du matin', en: 'Morning Adhkar', ar: 'أذكار الصباح', linkTab: 'sabah' },
  { id: 'masaa', icon: Moon, fr: 'Adhkar du soir', en: 'Evening Adhkar', ar: 'أذكار المساء', linkTab: 'masaa' },
  { id: 'quran', icon: BookOpen, fr: 'Lecture du Coran', en: 'Quran reading', ar: 'ورد القرآن الكريم', linkTab: 'quran' },
  { id: 'salawat', icon: Heart, fr: 'Salawat & Istighfar', en: 'Salawat & Istighfar', ar: 'الصلاة على النبي والاستغفار', linkTab: 'tasbih' },
];

const DEFAULT_IDS = [...PRAYERS, ...WIRD].map((item) => item.id);

function formatLocalKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function storageKeyFor(dateStr) {
  return `duaa-tracker-v2-${dateStr}`;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export default function WorshipTracker({ lang = 'fr', go }) {
  const ar = lang === 'ar';
  const en = lang === 'en';
  const todayStr = formatLocalKey(new Date());
  const todayKey = storageKeyFor(todayStr);

  const [checkedIds, setCheckedIds] = useState(() => readJson(todayKey, []));
  const [customTasks, setCustomTasks] = useState(() => readJson('duaa-tracker-custom', []));
  const [newTaskText, setNewTaskText] = useState('');

  const allTaskIds = useMemo(
    () => [...DEFAULT_IDS, ...customTasks.map((t) => t.id)],
    [customTasks]
  );

  const completedCount = allTaskIds.filter((id) => checkedIds.includes(id)).length;
  const totalCount = allTaskIds.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllDone = totalCount > 0 && completedCount === totalCount;

  // Last 7 days completion history
  const last7Days = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const keyStr = formatLocalKey(d);
      const saved = offset === 0 ? checkedIds : readJson(storageKeyFor(keyStr), []);
      const count = Array.isArray(saved) ? saved.length : 0;
      const ratio = totalCount > 0 ? Math.min(1, count / totalCount) : 0;
      const label = d.toLocaleDateString(lang === 'ar' ? 'ar' : lang === 'en' ? 'en' : 'fr', { weekday: 'narrow' });
      days.push({ keyStr, label, ratio, isToday: offset === 0, count });
    }
    return days;
  }, [checkedIds, totalCount, lang]);

  const toggleItem = (id) => {
    const willCheck = !checkedIds.includes(id);
    const next = willCheck ? [...checkedIds, id] : checkedIds.filter((x) => x !== id);
    setCheckedIds(next);
    writeJson(todayKey, next);
    if (willCheck) recordRecitation();
  };

  const handleAddCustomTask = (e) => {
    e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;
    const item = { id: `custom-${Date.now()}`, text };
    const next = [...customTasks, item];
    setCustomTasks(next);
    writeJson('duaa-tracker-custom', next);
    setNewTaskText('');
  };

  const handleDeleteCustomTask = (id) => {
    const nextTasks = customTasks.filter((t) => t.id !== id);
    setCustomTasks(nextTasks);
    writeJson('duaa-tracker-custom', nextTasks);
    if (checkedIds.includes(id)) {
      const nextChecked = checkedIds.filter((x) => x !== id);
      setCheckedIds(nextChecked);
      writeJson(todayKey, nextChecked);
    }
  };

  const handleResetToday = () => {
    setCheckedIds([]);
    writeJson(todayKey, []);
  };

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (percent / 100) * ringCircumference;

  const renderRow = ({ id, icon: Icon, label, linkTab, deletable }) => {
    const checked = checkedIds.includes(id);
    return (
      <div
        key={id}
        className={`tracker-row ${checked ? 'is-done' : ''}`}
      >
        <button
          type="button"
          className="tracker-row-main"
          onClick={() => toggleItem(id)}
          aria-pressed={checked}
        >
          <span className={`tracker-check ${checked ? 'checked' : ''}`} aria-hidden="true">
            {checked && <Check size={14} strokeWidth={3} />}
          </span>
          {Icon && (
            <span className="tracker-icon" aria-hidden="true">
              <Icon size={15} />
            </span>
          )}
          <span className="tracker-label">{label}</span>
        </button>

        {linkTab && go && (
          <button
            type="button"
            className="tracker-jump"
            onClick={() => go(linkTab)}
            aria-label={`${ar ? 'فتح' : en ? 'Open' : 'Ouvrir'} ${label}`}
            title={ar ? 'فتح' : en ? 'Open' : 'Ouvrir'}
          >
            <ArrowUpRight size={15} />
          </button>
        )}

        {deletable && (
          <button
            type="button"
            className="tracker-jump tracker-delete"
            onClick={() => handleDeleteCustomTask(id)}
            aria-label={ar ? 'حذف' : en ? 'Delete' : 'Supprimer'}
            title={ar ? 'حذف' : en ? 'Delete' : 'Supprimer'}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="tracker-wrap">
      {/* Summary & 7-Day Progress Card */}
      <div className="tracker-summary">
        <div className="tracker-summary-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="tracker-ring" aria-hidden="true">
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r={ringRadius} fill="none" stroke="var(--border-color)" strokeWidth="5" />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke={isAllDone ? '#10b981' : 'var(--accent)'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 32 32)"
                  style={{ transition: 'stroke-dashoffset 260ms var(--ease-out)' }}
                />
              </svg>
              <span className="tracker-ring-val">{percent}%</span>
            </div>

            <div>
              <div className="tracker-summary-title">
                {isAllDone ? (
                  <>
                    <Sparkles size={15} style={{ color: '#10b981' }} />
                    {ar ? 'ما شاء الله! أتممت يومك' : en ? "Masha'Allah! Day completed" : "Masha'Allah ! Journée accomplie"}
                  </>
                ) : (
                  <>
                    <Flame size={15} style={{ color: 'var(--accent)' }} />
                    {ar
                      ? `${completedCount} من ${totalCount} مكتمل اليوم`
                      : en
                        ? `${completedCount} of ${totalCount} completed today`
                        : `${completedCount} sur ${totalCount} accomplis aujourd’hui`}
                  </>
                )}
              </div>
              <div className="tracker-summary-sub">
                {new Date().toLocaleDateString(lang === 'ar' ? 'ar' : lang === 'en' ? 'en' : 'fr', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </div>
            </div>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              className="tracker-reset"
              onClick={handleResetToday}
              title={ar ? 'إعادة ضبط اليوم' : en ? 'Reset today' : 'Réinitialiser aujourd’hui'}
              aria-label={ar ? 'إعادة ضبط اليوم' : en ? 'Reset today' : 'Réinitialiser aujourd’hui'}
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>

        {/* 7-Day Activity Strip */}
        <div className="tracker-week" aria-label={ar ? 'آخر ٧ أيام' : en ? 'Last 7 days' : '7 derniers jours'}>
          {last7Days.map((day) => (
            <div key={day.keyStr} className={`tracker-day ${day.isToday ? 'is-today' : ''}`}>
              <div className="tracker-day-bar">
                <div
                  className="tracker-day-fill"
                  style={{
                    height: `${Math.max(day.ratio > 0 ? 18 : 0, Math.round(day.ratio * 100))}%`,
                    background: day.ratio >= 1 ? '#10b981' : 'var(--accent)',
                  }}
                />
              </div>
              <span>{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 1: 5 Daily Prayers */}
      <div className="tracker-card">
        <div className="tracker-card-head">
          <h3>{ar ? 'الصلوات الخمس' : en ? 'Five Daily Prayers' : 'Les 5 Prières'}</h3>
          <span className="tracker-pill">
            {PRAYERS.filter((p) => checkedIds.includes(p.id)).length}/{PRAYERS.length}
          </span>
        </div>
        <div className="tracker-list">
          {PRAYERS.map((p) => renderRow({ id: p.id, icon: p.icon, label: ar ? p.ar : en ? p.en : p.fr }))}
        </div>
      </div>

      {/* Section 2: Daily Adhkar & Quran */}
      <div className="tracker-card">
        <div className="tracker-card-head">
          <h3>{ar ? 'الأذكار والورد اليومي' : en ? 'Daily Adhkar & Quran' : 'Adhkar & Wird quotidien'}</h3>
          <span className="tracker-pill">
            {WIRD.filter((w) => checkedIds.includes(w.id)).length}/{WIRD.length}
          </span>
        </div>
        <div className="tracker-list">
          {WIRD.map((w) =>
            renderRow({
              id: w.id,
              icon: w.icon,
              label: ar ? w.ar : en ? w.en : w.fr,
              linkTab: w.linkTab,
            })
          )}
        </div>
      </div>

      {/* Section 3: Personal Goals / Custom To-Do */}
      <div className="tracker-card">
        <div className="tracker-card-head">
          <h3>{ar ? 'أهدافي الشخصية' : en ? 'Personal Daily Goals' : 'Mes objectifs personnels'}</h3>
          <span className="tracker-pill">
            {customTasks.filter((t) => checkedIds.includes(t.id)).length}/{customTasks.length}
          </span>
        </div>

        <form className="tracker-add-form" onSubmit={handleAddCustomTask}>
          <input
            type="text"
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            maxLength={80}
            placeholder={
              ar
                ? 'أضف هدفاً يومياً (مثل: قراءة سورة الملك، صدقة)...'
                : en
                  ? 'Add a daily goal (e.g. Read Surah Al-Mulk, charity)...'
                  : 'Ajouter un objectif (ex. Sourate Al-Mulk, sadaqa)...'
            }
          />
          <button type="submit" aria-label={ar ? 'إضافة' : en ? 'Add' : 'Ajouter'}>
            <Plus size={16} />
          </button>
        </form>

        {customTasks.length > 0 && (
          <div className="tracker-list" style={{ marginTop: '10px' }}>
            {customTasks.map((item) =>
              renderRow({ id: item.id, label: item.text, deletable: true })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
