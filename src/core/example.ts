/** Two made-up diaries, so that nobody has to wait a month to see how it ends. */
import type { Answer, Entry } from './score';
import type { Test } from './diary';
import { at, mod, side, WAVES } from './waves';

/** Numbers by chance, but the same ones every time for the same start. */
function chance(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export type Who = 'coin' | 'waves';
/** coin: tossed one for every answer. waves: the waves really do run this person, three days in four. */
export function example(who: Who, seed: number, born = at(1977, 9, 11), start = at(2026, 11, 1), length = 33): Test {
  const next = chance(seed), days: Entry[] = [];
  for (let i = 0; i < length; i++) {
    const day = start + i;
    const said = WAVES.map(({ period }) => {
      const wave = side(mod(day - born, period), period), toss: Answer = next() < 0.5 ? 1 : -1, dull = next() < 0.2, true3 = next() < 0.75;
      return dull ? 0 : who === 'coin' || !wave ? toss : true3 ? wave : (-wave as Answer);
    }) as Entry['said'];
    days.push({ day, said });
  }
  return { born, length, days, ended: true };
}
