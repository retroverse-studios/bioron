/** The test somebody is doing. It is kept in this browser's own storage and nowhere else. */
import type { Answer, Entry } from './score';
import { fromIso, iso } from './waves';

export const LENGTHS = [33, 66] as const;
export interface Test { born: number; length: number; days: Entry[]; ended: boolean }
export type Box = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export const KEY = 'bioron-test';

/** Anything might be in a file, or in the storage: keep only what is a test. */
export function clean(v: unknown): Test | null {
  const r = v as Record<string, unknown> | null;
  if (!r || typeof r !== 'object' || typeof r['born'] !== 'string' || !Array.isArray(r['days'])) return null;
  const born = fromIso(r['born']), length = LENGTHS.find((n) => n === r['length']);
  if (born === null || !length) return null;
  const days = new Map<number, Entry>();
  for (const x of r['days'] as unknown[]) {
    const [d, s] = Array.isArray(x) ? (x as unknown[]) : [], day = typeof d === 'string' ? fromIso(d) : null;
    if (day === null || day < born || typeof s !== 'string' || !/^[+=-]{3}$/.test(s)) continue;
    days.set(day, { day, said: [...s].map((c) => (c === '+' ? 1 : c === '-' ? -1 : 0)) as [Answer, Answer, Answer] });
  }
  const list = [...days.values()].sort((a, b) => a.day - b.day).slice(0, length);
  return { born, length, days: list, ended: r['ended'] === true || list.length >= length };
}
/** What is stored, and the file somebody can keep. A day is its date and three signs, as +=- for better, the same and worse. */
export const pack = (t: Test) => JSON.stringify({
  kind: 'bioron-test', version: 1, born: iso(t.born), length: t.length, ended: t.ended,
  days: t.days.map((e) => [iso(e.day), e.said.map((s) => (s > 0 ? '+' : s < 0 ? '-' : '=')).join('')]),
}, null, 1);
export function unpack(text: string): Test | null { try { return clean(JSON.parse(text)); } catch { return null; } }

export const read = (box: Box) => { try { return unpack(box.getItem(KEY) ?? ''); } catch { return null; } };
/** It throws if the browser will not store it. */
export const write = (box: Box, t: Test) => box.setItem(KEY, pack(t));

/** Today, or yesterday if it was missed. Further back than that is remembering, and memory likes a story. */
export function open(t: Test, now: number): number[] {
  if (t.ended) return [];
  const last = t.days.at(-1)?.day ?? now - 1;
  return [now - 1, now].filter((d) => d > last && d >= t.born);
}
export function answer(t: Test, day: number, said: Entry['said']): Test {
  const days = [...t.days.filter((e) => e.day !== day), { day, said }].sort((a, b) => a.day - b.day);
  return { ...t, days, ended: days.length >= t.length };
}

/** A calendar file that asks every evening. The page has no server, so it cannot. */
export function calendar(start: number, count: number, url: string): string {
  const d = iso(start).replaceAll('-', '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RetroVerse Studios//BIORON//EN', 'BEGIN:VEVENT', `UID:bioron-${d}@retroverse.studio`, `DTSTAMP:${d}T000000Z`,
    `DTSTART:${d}T200000`, 'DURATION:PT5M', `RRULE:FREQ=DAILY;COUNT=${count}`, 'SUMMARY:BIORON: three taps', `DESCRIPTION:How were your body\\, your feelings and your mind today? ${url}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:BIORON: three taps', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
