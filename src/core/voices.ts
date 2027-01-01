/** Who the computer talks like. The same ten as in the other Fortune Machines, with its own voice and a straight one. The sums and what they mean are the same in all of them. */
import type { Kind } from './score';

export const VOICES = {
  house: { label: 'House voice', by: '' },
  straight: { label: 'Straight, no jokes', by: 'Told straight.' },
  pirate: { label: 'Pirate captain', by: 'Told by a pirate captain.' },
  bard: { label: 'Shakespearean player', by: 'Told by a Shakespearean player.' },
  bubble: { label: 'Bubblegum bestie', by: 'Told by a bubblegum bestie.' },
  professor: { label: 'Emeritus professor', by: 'Told by an emeritus professor.' },
  politician: { label: 'Campaigning politician', by: 'Told by a campaigning politician.' },
  noir: { label: 'Noir detective', by: 'Told by a noir detective.' },
  grandma: { label: 'Loving grandmother', by: 'Told by a loving grandmother.' },
  sportscaster: { label: 'Sports commentator', by: 'Told by a sports commentator.' },
  robot: { label: 'Extremely literal robot', by: 'Told by an extremely literal robot.' },
  dj: { label: 'Late-night cosmic DJ', by: 'Told by a late-night cosmic DJ.' },
};
export type Voice = keyof typeof VOICES;
export const voiced = (v: unknown): v is Voice => typeof v === 'string' && Object.hasOwn(VOICES, v);

/** A voice is a text file: what it says on the front, what it says to each sort of result, and remarks for after an answer. None of the remarks may give away what the chart says. */
export type Words = Record<Kind | 'front', string> & { noted: string[] };
export function parse(text: string): Words {
  const w: Record<string, string | string[]> = { noted: [] };
  for (const l of text.trim().split('\n')) {
    const i = l.indexOf(': '), k = l.slice(0, i), t = l.slice(i + 2).replaceAll("'", '’');
    if (k === 'noted') (w['noted'] as string[]).push(t); else w[k] = t;
  }
  return w as Words;
}
const files = import.meta.glob<string>('./voices/*.txt', { query: '?raw', import: 'default', eager: true });
const ALL = Object.fromEntries(Object.entries(files).map(([path, text]) => [path.slice(9, -4), parse(text)])) as Record<Voice, Words>;
export const words = (v: Voice) => ALL[v];
