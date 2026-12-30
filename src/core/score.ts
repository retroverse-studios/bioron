/**
 * How well the computer did. A day has three answers, and each is better than usual, worse, or the same.
 * The computer says up or down. Where both say something, it is right or wrong.
 *
 * Counting the right ones is not enough. Good days come in runs, and so do the halves of a wave, so somebody
 * with one good fortnight can look like a miracle. The fair question is whether YOUR birthday does better
 * than the others. There are 21,252 sets of waves, one for each birthday there could be until they repeat.
 * The same diary is held against all of them. If the waves mean nothing, yours comes anywhere in the line.
 */
import { mod, side, TOGETHER, WAVES } from './waves';

export type Answer = -1 | 0 | 1;
export type Entry = { day: number; said: [Answer, Answer, Answer] };

export interface Wave { right: number; wrong: number; place: number; of: number }
export interface Score {
  days: number;
  right: number; wrong: number;
  /** How many of the 21,252 birthdays fit the diary better than this one, and how many just as well, with this one. */
  better: number; level: number;
  waves: [Wave, Wave, Wave];
  /** The birthday nearest to the real one of those that fit best. */
  best: number;
}

/** Right less wrong, for each day a wave might have started on. at[0] is the real birthday, and at[k] is k days earlier. */
function turns(born: number, diary: Entry[], w: number): number[] {
  const p = WAVES[w]!.period, out = new Array<number>(p).fill(0);
  for (const { day, said } of diary) {
    if (!said[w]) continue;
    for (let k = 0; k < p; k++) out[k]! += said[w]! * side(mod(day - born + k, p), p);
  }
  return out;
}

export function score(born: number, diary: Entry[]): Score {
  const all = WAVES.map((_, w) => turns(born, diary, w)) as [number[], number[], number[]], [a, b, c] = all;
  const mine = a[0]! + b[0]! + c[0]!;
  let better = 0, level = 0, top = -Infinity;
  for (const x of a) for (const y of b) for (const z of c) {
    const s = x + y + z;
    if (s > mine) better++; else if (s === mine) level++;
    if (s > top) top = s;
  }
  let best = born;
  for (let k = 0; k <= TOGETHER / 2; k++) {
    const fits = (d: number) => a[mod(d, 23)]! + b[mod(d, 28)]! + c[mod(d, 33)]! === top;
    if (fits(k)) { best = born - k; break; }
    if (fits(-k)) { best = born + k; break; }
  }
  const waves = all.map((t, w) => {
    const p = WAVES[w]!.period;
    let right = 0, wrong = 0;
    for (const { day, said } of diary) { const v = said[w]! * side(mod(day - born, p), p); if (v > 0) right++; else if (v < 0) wrong++; }
    return { right, wrong, place: 1 + t.filter((v) => v > t[0]!).length, of: p };
  }) as [Wave, Wave, Wave];
  return { days: diary.length, right: waves.reduce((n, w) => n + w.right, 0), wrong: waves.reduce((n, w) => n + w.wrong, 0), better, level, waves, best };
}

/** The share of all birthdays that fit at least as well. Luck alone gets to a twentieth or less one time in twenty. */
export const share = (s: Score) => (s.better + s.level) / TOGETHER;

export type Kind = 'none' | 'rare' | 'hint' | 'good' | 'poor' | 'upside';
export function kind(s: Score): Kind {
  if (s.right + s.wrong < 10) return 'none';
  const p = share(s);
  if (p <= 0.01) return 'rare';
  if (p <= 0.05) return 'hint';
  if (s.better / TOGETHER >= 0.95) return 'upside';
  return p <= 0.5 ? 'good' : 'poor';
}
