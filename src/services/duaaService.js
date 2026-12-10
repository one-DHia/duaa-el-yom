import { DUAAS_DATA } from '../../server/duaasData.js';
import { AZKAR_SABAH, AZKAR_MASAA } from '../../server/azkarData.js';

/**
 * Calculates the effective 8 AM date key and next refresh time deterministically on client or server.
 * Day cycle runs from 08:00:00 to 07:59:59 next day.
 */
export function getDaily8AMDuaaInfo(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();
  const hours = now.getHours();

  // Determine effective date for the 8am cycle
  let cycleDate = new Date(year, month, date);
  if (hours < 8) {
    cycleDate.setDate(cycleDate.getDate() - 1);
  }

  const cycleDateStr = `${cycleDate.getFullYear()}-${String(cycleDate.getMonth() + 1).padStart(2, '0')}-${String(cycleDate.getDate()).padStart(2, '0')}`;

  // Next 8 AM target
  let next8AM = new Date(year, month, date, 8, 0, 0, 0);
  if (now >= next8AM) {
    next8AM.setDate(next8AM.getDate() + 1);
  }

  const timeRemainingMs = Math.max(0, next8AM.getTime() - now.getTime());

  // Deterministic seed based on cycleDateStr
  let hash = 0;
  for (let i = 0; i < cycleDateStr.length; i++) {
    hash = (hash << 5) - hash + cycleDateStr.charCodeAt(i);
    hash |= 0;
  }

  const index = Math.abs(hash) % DUAAS_DATA.length;
  const dailyDuaa = DUAAS_DATA[index];

  return {
    status: 'success',
    data: dailyDuaa,
    meta: {
      cycleDate: cycleDateStr,
      nextRefreshAt: next8AM.toISOString(),
      timeRemainingMs,
      totalPoolSize: DUAAS_DATA.length
    }
  };
}

export function getStaticCatalog() {
  const categories = ['Tous', ...new Set(DUAAS_DATA.map(d => d.category))];
  return {
    duaas: DUAAS_DATA,
    azkarSabah: AZKAR_SABAH,
    azkarMasaa: AZKAR_MASAA,
    categories
  };
}
