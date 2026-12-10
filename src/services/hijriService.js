/**
 * Hijri (Islamic) Calendar Conversion Engine & Sunnah Fasting Days Detection
 */

const HIJRI_MONTHS_FR = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' ath-Thani",
  "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
];

const HIJRI_MONTHS_EN = [
  "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' ath-Thani",
  "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
];

const HIJRI_MONTHS_AR = [
  "محرم", "صفر", "ربيع الأول", "ربيع الثاني",
  "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"
];

export function getHijriDate(date = new Date()) {
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  let m = month + 1;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  let a = Math.floor(y / 100);
  let b = 2 - a + Math.floor(a / 4);

  let jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;

  let z = Math.floor(jd + 0.5);
  let i = Math.floor((z - 1867216.25) / 36524.25);
  let A = z + 1 + i - Math.floor(i / 4);
  let B = A + 1524;
  let C = Math.floor((B - 122.1) / 365.25);
  let D = Math.floor(365.25 * C);
  let E = Math.floor((B - D) / 30.6001);

  let dayG = B - D - Math.floor(30.6001 * E);
  let monthG = (E < 14) ? E - 1 : E - 13;
  let yearG = (monthG > 2) ? C - 4716 : C - 4715;

  let l = Math.floor(jd) - 1948440 + 10632;
  let n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  let j = (Math.floor((10985 - l) / 5316)) * (Math.floor((50 * l) / 17719)) + (Math.floor(l / 5670)) * (Math.floor((43 * l) / 15238));
  l = l - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;

  let monthH = Math.floor((24 * l) / 709);
  let dayH = l - Math.floor((709 * monthH) / 24);
  let yearH = 30 * n + j - 30;

  // Day of week (0 = Sunday, 1 = Monday, 4 = Thursday, 5 = Friday)
  const dayOfWeek = date.getDay();

  // Sunnah Fasting Detection
  const isMondayOrThursday = dayOfWeek === 1 || dayOfWeek === 4;
  const isWhiteDay = dayH === 13 || dayH === 14 || dayH === 15;
  const isRecommendedFast = isMondayOrThursday || isWhiteDay;

  let fastReasonFr = '';
  let fastReasonEn = '';
  if (isWhiteDay) {
    fastReasonFr = `Jour Blanc (${dayH}e jour du mois Hégirien)`;
    fastReasonEn = `White Day (${dayH}th day of Hijri month)`;
  } else if (isMondayOrThursday) {
    fastReasonFr = dayOfWeek === 1 ? 'Jeûne de la Sunnah (Lundi)' : 'Jeûne de la Sunnah (Jeudi)';
    fastReasonEn = dayOfWeek === 1 ? 'Sunnah Fasting (Monday)' : 'Sunnah Fasting (Thursday)';
  }

  return {
    day: dayH,
    month: monthH,
    monthNameFr: HIJRI_MONTHS_FR[monthH - 1] || 'Safar',
    monthNameEn: HIJRI_MONTHS_EN[monthH - 1] || 'Safar',
    monthNameAr: HIJRI_MONTHS_AR[monthH - 1] || 'صفر',
    year: yearH,
    formattedFr: `${dayH} ${HIJRI_MONTHS_FR[monthH - 1] || ''} ${yearH}`,
    formattedEn: `${dayH} ${HIJRI_MONTHS_EN[monthH - 1] || ''} ${yearH}`,
    formattedAr: `${dayH} ${HIJRI_MONTHS_AR[monthH - 1] || ''} ${yearH}`,
    isRecommendedFast,
    fastReasonFr,
    fastReasonEn,
    isFriday: dayOfWeek === 5
  };
}
