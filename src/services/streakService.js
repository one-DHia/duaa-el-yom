/**
 * Streak Tracker & Achievement Badges Service
 */

const STREAK_STORAGE_KEY = 'duaa_streak_data';

export function getStreakData() {
  try {
    const saved = localStorage.getItem(STREAK_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  return {
    streak: 0,
    lastActiveDate: null,
    totalRecitations: 0,
    completedToday: false,
    badges: []
  };
}

function formatLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function recordRecitation() {
  const data = getStreakData();
  const now = new Date();
  const todayStr = formatLocalDate(now);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatLocalDate(yesterday);

  let newStreak = data.streak;
  let completedToday = data.completedToday;

  if (data.lastActiveDate === todayStr) {
    // Already active today, just increment total count
  } else if (data.lastActiveDate === yesterdayStr) {
    // Streak continues!
    newStreak += 1;
    completedToday = true;
  } else if (!data.lastActiveDate) {
    // First time
    newStreak = 1;
    completedToday = true;
  } else {
    // Streak reset if missed more than 1 day
    newStreak = 1;
    completedToday = true;
  }

  const newTotal = (data.totalRecitations || 0) + 1;

  // Badges unlocking logic
  const badges = data.badges || [];
  const checkAndAddBadge = (id, titleFr, titleEn, descFr, descEn, icon) => {
    if (!badges.some(b => b.id === id)) {
      badges.push({ id, titleFr, titleEn, descFr, descEn, icon, unlockedAt: new Date().toISOString() });
    }
  };

  if (newTotal >= 1) checkAndAddBadge('first_recitation', 'Premier Pas', 'First Step', 'Première invocation récitée', 'First supplication recited', '🌟');
  if (newStreak >= 3) checkAndAddBadge('streak_3', 'Constance 3 Jours', '3-Day Streak', '3 jours consécutifs de récitation', '3 consecutive days of recitation', '🔥');
  if (newStreak >= 7) checkAndAddBadge('streak_7', 'Fidèle 7 Jours', '7-Day Streak', 'Une semaine complète de spiritualité', 'A full week of spirituality', '🏆');
  if (newTotal >= 33) checkAndAddBadge('tasbih_master', 'Maître du Dhikr', 'Dhikr Master', '33 récitations accomplies', '33 recitations completed', '📿');

  const updated = {
    streak: newStreak,
    lastActiveDate: todayStr,
    totalRecitations: newTotal,
    completedToday,
    badges
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch (_) {}
  return updated;
}
