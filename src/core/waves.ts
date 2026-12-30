/**
 * The three waves, with the cartridge's sums. They start together on the day of birth, and all that matters
 * on a day is the days since, divided by each wave's length, and what is left over.
 * A date is a whole number here: days since 1 January 1970, as the browser counts them.
 */
export const WAVES = [
  { name: 'Body', period: 23 },
  { name: 'Feelings', period: 28 },
  { name: 'Mind', period: 33 },
] as const;
export const TOGETHER = 23 * 28 * 33;
const DAY = 86400000;

export const at = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / DAY;
export const FIRST = at(1900, 1, 1), LAST = at(2099, 12, 31);
export const mod = (a: number, b: number) => ((a % b) + b) % b;
export const iso = (t: number) => new Date(t * DAY).toISOString().slice(0, 10);
export function fromIso(s: string): number | null {
  if (!/^\d{4}-\d\d-\d\d$/.test(s)) return null;
  const t = Date.parse(s) / DAY;
  return Number.isInteger(t) && iso(t) === s && t >= FIRST && t <= LAST ? t : null;
}
/** The day it is where the person is, and not in Greenwich. */
export const today = (now = new Date()) => at(now.getFullYear(), now.getMonth() + 1, now.getDate());

const say = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }); return (t: number) => f.format(t * DAY); };
export const long = say({ day: 'numeric', month: 'long', year: 'numeric' });
export const short = say({ weekday: 'short', day: 'numeric', month: 'short' });

export const swing = (days: number, period: number) => Math.sin((2 * Math.PI * days) / period);
/** Which half a wave is in on day r of its cycle: 1 up, -1 down. 0 is a day it crosses, and it says nothing then. */
export function side(r: number, period: number): -1 | 0 | 1 {
  if (r === 0 || r === Math.floor((period + 1) / 2)) return 0;
  return r < period / 2 ? 1 : -1;
}
