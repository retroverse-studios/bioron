import { describe, expect, it } from 'vitest';
import { answer, calendar, clean, open, pack, read, unpack, write, type Test } from '../src/core/diary';
import { example } from '../src/core/example';
import { kind, score, share, type Entry } from '../src/core/score';
import { parse, voiced, VOICES, words, type Voice } from '../src/core/voices';
import { at, fromIso, iso, mod, side, today, TOGETHER, WAVES } from '../src/core/waves';

const born = at(1977, 9, 11);

describe('the waves', () => {
  it('starts all three together again after 21,252 days', () => {
    expect(TOGETHER).toBe(21252);
    expect(iso(born + TOGETHER)).toBe('2035-11-18');
  });
  it('is up for half of a cycle and down for the other half', () => {
    for (const { period: p } of WAVES) {
      const s = Array.from({ length: p }, (_, r) => side(r, p));
      expect(s.filter((v) => v === 0)).toHaveLength(2);
      s.forEach((v, r) => { if (v) expect(v).toBe(Math.sign(Math.round(1e6 * Math.sin((2 * Math.PI * r) / p)))); });
    }
  });
  it('reads dates, and turns down ones there are not', () => {
    expect(fromIso('2024-02-29')).toBe(at(2024, 2, 29));
    for (const s of ['2023-02-29', '2023-13-01', '1899-12-31', '', 'x']) expect(fromIso(s)).toBeNull();
    expect(iso(today(new Date(2026, 11, 30, 23, 59)))).toBe('2026-12-30');
  });
});

describe('the score', () => {
  /** The slow way: every birthday, one after another. */
  const slow = (b: number, diary: Entry[]) => {
    const fit = (x: number) => diary.reduce((n, { day, said }) => n + WAVES.reduce((m, { period }, w) => m + said[w]! * side(mod(day - x, period), period), 0), 0);
    const mine = fit(b); let better = 0, level = 0, top = -Infinity;
    for (let k = 0; k < TOGETHER; k++) { const s = fit(b - k); if (s > mine) better++; else if (s === mine) level++; top = Math.max(top, s); }
    return { better, level, top, fit };
  };
  it('agrees with going through all 21,252 birthdays one at a time', () => {
    for (const [who, seed] of [['coin', 1], ['waves', 2], ['coin', 3]] as const) {
      const t = example(who, seed), s = score(t.born, t.days), o = slow(t.born, t.days);
      expect([s.better, s.level]).toEqual([o.better, o.level]);
      expect(o.fit(s.best)).toBe(o.top);
      expect(s.right - s.wrong).toBe(o.fit(t.born));
      s.waves.forEach((w) => { expect(w.place).toBeGreaterThan(0); expect(w.place).toBeLessThanOrEqual(w.of); });
    }
  });
  it('gives somebody the waves run a high place, and lets luck through no more than it should', () => {
    let caught = 0, fooled = 0, moody = 0;
    for (let i = 0; i < 400; i++) {
      const b = born + i * 53;
      const w = example('waves', i, b), c = example('coin', i + 9000, b);
      if (share(score(b, w.days)) <= 0.05) caught++;
      if (share(score(b, c.days)) <= 0.05) fooled++;
      // One good or bad spell after another, the same for all three. The diary does not change, and the birthday does.
      const spells = c.days.map((e, k) => ({ day: e.day, said: Array(3).fill(Math.sin(k / 4 + (i % 7)) > -0.3 ? 1 : -1) as Entry['said'] }));
      if (share(score(b, spells)) <= 0.05) moody++;
    }
    expect(caught / 400).toBeGreaterThan(0.95);
    expect(fooled / 400).toBeLessThan(0.09);
    expect(moody / 400).toBeLessThan(0.09);
  });
  it('has nothing to say about an empty diary, or one where every day was the same', () => {
    expect(kind(score(born, []))).toBe('none');
    const flat = example('coin', 1).days.map((e) => ({ day: e.day, said: [0, 0, 0] as Entry['said'] }));
    expect(kind(score(born, flat))).toBe('none');
  });
});

describe('the voices', () => {
  const all = Object.keys(VOICES) as Voice[], KINDS = ['front', 'none', 'rare', 'hint', 'good', 'poor', 'upside'] as const;
  it('have something of their own to say to every result, and eleven remarks', () => {
    const files = import.meta.glob<string>('../src/core/voices/*.txt', { query: '?raw', import: 'default', eager: true });
    expect(all).toHaveLength(12); expect(Object.keys(files)).toHaveLength(12);
    const every = all.flatMap((v) => { const w = parse(files[`../src/core/voices/${v}.txt`]!); expect(words(v)).toEqual(w); expect(Object.keys(w).sort()).toEqual([...KINDS, 'noted'].sort()); expect(w.noted, v).toHaveLength(11); return [...KINDS.map((k) => w[k]), ...w.noted]; });
    expect(new Set(every).size).toBe(12 * 18);
    for (const t of every) { expect(t).toMatch(/^[A-Z’].*[.!?]$/); expect(t).not.toMatch(/[—–|'"]|\s\s/); }
  });
  it('do not give away the chart after an answer', () => {
    for (const v of all) for (const t of words(v).noted) expect(t).not.toMatch(/\b(right|wrong|agree\w*|wave\w*|match\w*)\b/i);
  });
  it('are only these', () => { expect(voiced('pirate')).toBe(true); for (const v of ['', 'toString', null, 3]) expect(voiced(v)).toBe(false); });
});

describe('the diary', () => {
  const fresh = (): Test => ({ born, length: 33, days: [], ended: false });
  it('comes back from the storage and from a file as it was', () => {
    const m = new Map<string, string>(), box = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    const t = example('coin', 5);
    write(box, t);
    expect(read(box)).toEqual(t);
    expect(unpack(pack(t))).toEqual(t);
  });
  it('turns down what is not a diary, and drops days that are not days', () => {
    for (const s of ['', '{}', '[]', 'null', '{"born":"1977-09-11","length":5,"days":[]}', '{"born":"x","length":33,"days":[]}']) expect(unpack(s)).toBeNull();
    const t = clean({ born: '1977-09-11', length: 33, days: [['2026-01-02', '+=-'], ['2026-01-02', '+++'], ['2026-01-01', '---'], ['1970-01-01', '+++'], ['2026-02-30', '+++'], [1, 2], null, ['2026-01-03', '++']] });
    expect(t!.days.map((e) => [iso(e.day), ...e.said])).toEqual([['2026-01-01', -1, -1, -1], ['2026-01-02', 1, 1, 1]]);
  });
  it('asks about today, and yesterday if it was missed, and never twice', () => {
    const now = at(2026, 12, 30);
    let t = fresh();
    expect(open(t, now)).toEqual([now]);
    t = answer(t, now, [1, 0, -1]);
    expect(open(t, now)).toEqual([]);
    expect(open(t, now + 1)).toEqual([now + 1]);
    expect(open(t, now + 2)).toEqual([now + 1, now + 2]);
    expect(open(t, now + 9)).toEqual([now + 8, now + 9]);
    t = answer(t, now + 2, [0, 0, 0]);
    expect(open(t, now + 2)).toEqual([]);
  });
  it('ends when it is full', () => {
    let t = fresh();
    for (let i = 0; i < 33; i++) { expect(t.ended).toBe(false); t = answer(t, at(2026, 1, 1) + i, [1, 1, 1]); }
    expect(t.ended).toBe(true);
    expect(open(t, at(2026, 2, 3))).toEqual([]);
  });
  it('makes a calendar file with an evening for every day', () => {
    const c = calendar(at(2026, 12, 30), 33, 'https://bioron.retroverse.studio/');
    expect(c).toContain('DTSTART:20261230T200000\r\n');
    expect(c).toContain('COUNT=33');
  });
});
