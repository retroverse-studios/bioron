import type { Test } from '../core/diary';
import type { Answer } from '../core/score';
import { mod, short, side, swing, WAVES } from '../core/waves';

const KIN = ['body', 'feelings', 'mind'], SAID = { '1': 'better', '0': 'the same', '-1': 'worse' };
/** The diary, punched in paper: a row a day, and a hole for each answer. Right is better and left is worse. With `waves` the chart is printed over it. */
export function Strip({ test, waves = false }: { test: Test; waves?: boolean }) {
  const first = test.days[0]?.day;
  if (first === undefined) return null;
  const last = test.days.at(-1)!.day, rows = Array.from({ length: last - first + 1 }, (_, i) => first + i), by = new Map(test.days.map((e) => [e.day, e]));
  const count = rows.length;
  const line = (w: number, period: number) => {
    const pts: string[] = [];
    for (let y = 0; y <= count; y += 0.25) pts.push(`${(100 * (w + 0.5) + 32 * swing(first + y - 0.5 - test.born, period)).toFixed(1)} ${y.toFixed(2)}`);
    return 'M' + pts.join('L');
  };
  const mark = (day: number, w: number, a: Answer) => {
    if (!waves || !a) return a ? 'hole' : 'same';
    const s = side(mod(day - test.born, WAVES[w]!.period), WAVES[w]!.period);
    return s === 0 ? 'hole faint' : s === a ? 'hole right' : 'hole missed';
  };
  return (
    <div className="strip">
      <p className="lanes" aria-hidden="true"><span />{WAVES.map((w, i) => <span key={w.name} className={KIN[i]}>{w.name}</span>)}</p>
      <div className="rows">
        <ol>
          {rows.map((day) => {
            const e = by.get(day);
            return (
              <li key={day}>
                <span className="date">{short(day)}</span>
                <span className="sr">{e ? WAVES.map((w, i) => `${w.name} ${SAID[`${e.said[i]!}`]}${waves && e.said[i] ? `, ${{ right: 'and it was right', missed: 'and it was wrong', faint: 'and it did not say' }[mark(day, i, e.said[i]!).split(' ')[1]!]}` : ''}`).join('. ') : 'No answer'}</span>
                {WAVES.map((w, i) => <span key={w.name} className={`lane ${KIN[i]}`} aria-hidden="true">{e && <i className={mark(day, i, e.said[i]!)} style={{ left: `${50 + 32 * e.said[i]!}%` }} />}</span>)}
              </li>
            );
          })}
        </ol>
        {waves && <svg viewBox={`0 0 300 ${count}`} preserveAspectRatio="none" aria-hidden="true">{WAVES.map((w, i) => <path key={w.name} className={KIN[i]} d={line(i, w.period)} />)}</svg>}
      </div>
    </div>
  );
}
