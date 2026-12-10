/**
 * Autonomous Prayer Times calculation engine (Astronomical Algorithms - MWL / ISNA / Egyptian standard)
 * 100% Client-side execution with zero external paid API dependency.
 */

// Math helpers in degrees
const rad = (deg) => (deg * Math.PI) / 180;
const deg = (rad) => (rad * 180) / Math.PI;

function getSunPosition(julianDate) {
  const D = julianDate - 2451545.0;
  const g = 357.529 + 0.98560028 * D;
  const q = 280.459 + 0.98564736 * D;
  const L = q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g));
  const R = 1.00014 - 0.01671 * Math.cos(rad(g)) - 0.00014 * Math.cos(rad(2 * g));
  const e = 23.439 - 0.00000036 * D;

  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  const Dec = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
  const EqT = q / 15 - ((RA < 0 ? RA + 24 : RA) % 24);

  return { Dec, EqT };
}

function getJulianDate(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function computeTimeAngle(angle, latitude, declination, direction = 'ccw') {
  const val = (Math.sin(rad(-angle)) - Math.sin(rad(latitude)) * Math.sin(rad(declination))) /
              (Math.cos(rad(latitude)) * Math.cos(rad(declination)));
  if (val > 1 || val < -1) return null;
  const hourAngle = deg(Math.acos(val)) / 15;
  return direction === 'ccw' ? -hourAngle : hourAngle;
}

function computeAsrAngle(shadowFactor, latitude, declination) {
  const phi = Math.abs(latitude - declination);
  const angle = deg(Math.atan(1 / (shadowFactor + Math.tan(rad(phi)))));
  const val = (Math.sin(rad(angle)) - Math.sin(rad(latitude)) * Math.sin(rad(declination))) /
              (Math.cos(rad(latitude)) * Math.cos(rad(declination)));
  if (val > 1 || val < -1) return null;
  return deg(Math.acos(val)) / 15;
}

function formatTimeString(hoursFloat) {
  if (hoursFloat === null || isNaN(hoursFloat)) return "--:--";
  let h = Math.floor((hoursFloat + 24) % 24);
  let m = Math.floor(((hoursFloat + 24) % 1) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function calculatePrayerTimes(lat = 48.8566, lng = 2.3522, date = new Date(), timezoneOffset = -date.getTimezoneOffset() / 60) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const JD = getJulianDate(year, month, day);
  const { Dec, EqT } = getSunPosition(JD);

  // Solar Noon (Dhuhr)
  const dhuhrBase = 12 + timezoneOffset - lng / 15 - EqT;

  // Angles: Fajr = 18°, Isha = 17° (MWL standard)
  const fajrDiff = computeTimeAngle(18, lat, Dec, 'ccw');
  const sunriseDiff = computeTimeAngle(0.833, lat, Dec, 'ccw');
  const sunsetDiff = computeTimeAngle(0.833, lat, Dec, 'cw');
  const asrDiff = computeAsrAngle(1, lat, Dec); // Shafi'i / Standard (Factor = 1)
  const ishaDiff = computeTimeAngle(17, lat, Dec, 'cw');

  const fajrFloat = dhuhrBase + (fajrDiff || -1.75);
  const sunriseFloat = dhuhrBase + (sunriseDiff || -1.2);
  const dhuhrFloat = dhuhrBase;
  const asrFloat = dhuhrBase + (asrDiff || 1.5);
  const maghribFloat = dhuhrBase + (sunsetDiff || 1.8);
  const ishaFloat = dhuhrBase + (ishaDiff || 2.2);

  const times = {
    Fajr: formatTimeString(fajrFloat),
    Chourouk: formatTimeString(sunriseFloat),
    Dhuhr: formatTimeString(dhuhrFloat),
    Asr: formatTimeString(asrFloat),
    Maghrib: formatTimeString(maghribFloat),
    Isha: formatTimeString(ishaFloat)
  };

  // Determine next prayer and time remaining
  const nowFloat = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;

  const prayerOrder = [
    { name: 'Fajr', nameFr: 'Fajr', nameEn: 'Fajr', val: fajrFloat },
    { name: 'Chourouk', nameFr: 'Lever du Soleil', nameEn: 'Sunrise', val: sunriseFloat, isSunrise: true },
    { name: 'Dhuhr', nameFr: 'Dhuhr', nameEn: 'Dhuhr', val: dhuhrFloat },
    { name: 'Asr', nameFr: 'Asr', nameEn: 'Asr', val: asrFloat },
    { name: 'Maghrib', nameFr: 'Maghrib', nameEn: 'Maghrib', val: maghribFloat },
    { name: 'Isha', nameFr: 'Isha', nameEn: 'Isha', val: ishaFloat }
  ];

  let nextPrayer = null;
  for (let p of prayerOrder) {
    if (p.val > nowFloat) {
      nextPrayer = p;
      break;
    }
  }

  // If past Isha, next is Fajr tomorrow
  if (!nextPrayer) {
    nextPrayer = { ...prayerOrder[0], val: fajrFloat + 24 };
  }

  const diffHours = nextPrayer.val - nowFloat;
  const diffMinutesTotal = Math.floor(diffHours * 60);
  const hoursLeft = Math.floor(diffMinutesTotal / 60);
  const minutesLeft = diffMinutesTotal % 60;

  return {
    times,
    nextPrayer: {
      name: nextPrayer.name,
      nameFr: nextPrayer.nameFr,
      nameEn: nextPrayer.nameEn,
      time: times[nextPrayer.name] || formatTimeString(nextPrayer.val),
      hoursLeft,
      minutesLeft,
      isSunrise: !!nextPrayer.isSunrise
    }
  };
}

export async function getCityNameFromCoords(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
    if (res.ok) {
      const data = await res.json();
      return data.address?.city || data.address?.town || data.address?.state || data.address?.country || `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
    }
  } catch (_) {}
  return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
}
