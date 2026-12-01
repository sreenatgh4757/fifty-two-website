// Opening hours and the live "Open now" status, always in UK time whatever the phone's time zone.
// VERIFY the hours with the owner: they come from a third-party listing.

/** 0 = Sunday. `null` = closed all day. Hours are [open, close) in 24h. */
export const HOURS: Record<number, [number, number] | null> = {
  0: [9, 15], 1: null, 2: [9, 15], 3: [9, 15], 4: [9, 15], 5: [9, 21], 6: [9, 21],
};
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Week order for the hours list: Monday first, as UK listings do. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

export const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

/** Last Sunday of a month at 01:00 UTC, when UK clocks change. */
function lastSundayUtc(year: number, month: number) {
  const d = new Date(Date.UTC(year, month + 1, 0, 1));
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return d.getTime();
}

/**
 * Current day and decimal hour in Europe/London. Computed from the UK clock-change rule instead of
 * Intl time zones, because Intl time-zone support differs between Hermes builds.
 */
export function londonNow(now = new Date()) {
  const y = now.getUTCFullYear();
  const bst = now.getTime() >= lastSundayUtc(y, 2) && now.getTime() < lastSundayUtc(y, 9);
  const t = new Date(now.getTime() + (bst ? 3600_000 : 0));
  return { day: t.getUTCDay(), hour: t.getUTCHours() + t.getUTCMinutes() / 60 };
}

export type Status = { open: boolean; short: string; detail: string };

export function shopStatus(now = new Date()): Status {
  const { day, hour } = londonNow(now);
  const today = HOURS[day];
  if (today && hour >= today[0] && hour < today[1]) return { open: true, short: 'Open now', detail: `Open until ${hourLabel(today[1])}` };
  if (today && hour < today[0]) return { open: false, short: `Opens ${hourLabel(today[0])}`, detail: `Closed now, opens at ${hourLabel(today[0])} today` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7, h = HOURS[d];
    if (h) return { open: false, short: 'Closed', detail: `Closed now, opens ${i === 1 ? 'tomorrow' : DAY_NAMES[d]} at ${hourLabel(h[0])}` };
  }
  return { open: false, short: 'Closed', detail: '' };
}

export function greeting(now = new Date()) {
  const { hour } = londonNow(now);
  // Morning from 5am, afternoon from noon, evening from 5pm (and through the small hours).
  return hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening';
}
