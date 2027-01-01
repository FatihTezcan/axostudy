import { config } from './config.js';

/** Türkiye saatine göre YYYY-MM-DD. */
const DAY = new Intl.DateTimeFormat('sv-SE', { timeZone: config.timeZone });

export const today = (date = new Date()) => DAY.format(date);

export function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Verilen günün haftasının pazartesisi. */
export function weekStart(day = today()) {
  const weekday = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
  return addDays(day, -weekday);
}

/** Haftanın kaçıncı günü (pazartesi 1, pazar 7). */
export const dayOfWeek = (day = today()) => ((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
