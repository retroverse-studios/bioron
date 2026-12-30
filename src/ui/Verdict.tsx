import { useMemo, useState } from 'react';
import type { Test } from '../core/diary';
import type { Who } from '../core/example';
import { kind, score, share, type Kind } from '../core/score';
import { long, today, TOGETHER, WAVES } from '../core/waves';
import { Save } from './Files';
import { Strip } from './Strip';

const SAYS: Record<Kind, string> = {
  none: 'You said so little. We are very alike.',
  rare: 'I told you so. I have always told you so. I shall now tell you so again.',
  hint: 'I am not smiling. This is how my face was made.',
  good: 'Better than most. I shall ask them to put that on the box.',
  poor: 'The paper was probably in upside down.',
  upside: 'You are living your life the wrong way round.',
};
const n = (v: number) => v.toLocaleString('en');
const nth = (v: number) => `${v}${v % 10 === 1 && v % 100 !== 11 ? 'st' : v % 10 === 2 && v % 100 !== 12 ? 'nd' : v % 10 === 3 && v % 100 !== 13 ? 'rd' : 'th'}`;

export function Verdict({ test, made, onMade, onKeep }: { test: Test; made?: { who: Who; seed: number }; onMade?: (m: { who: Who; seed: number } | null) => void; onKeep?: (t: Test | null) => void }) {
  const s = useMemo(() => score(test.born, test.days), [test]), k = kind(s), both = s.right + s.wrong, early = test.days.length < test.length;
  const [sure, setSure] = useState(false), oneIn = Math.round(1 / share(s)), you = made ? 'they' : 'you', your = made ? 'their' : 'your';
  return (
    <>
      {made && <p className="notice">This diary is made up. {made.who === 'coin' ? 'This person tossed a coin for every answer.' : 'For this person the waves are real, and they are right three days in four.'} The birthday is the Atari 2600’s own.</p>}
      <h1 tabIndex={-1}>{k === 'none' ? 'There is not enough to go on.' : s.better ? <>{n(s.better)} birthdays fit {your} diary better than {your} own.</> : <>No birthday fits {your} diary better than {your} own.</>}</h1>
      <p className="says">{SAYS[k]}</p>
      {k !== 'none' && <>
        <p className="lead">That is out of {n(TOGETHER)}, which is every birthday the waves can tell apart. <Meaning kind={k} oneIn={oneIn} level={s.level} /></p>
        <figure className="line" aria-hidden="true"><div><i style={{ left: `${(100 * (s.better + s.level / 2)) / TOGETHER}%` }} /></div><figcaption><span>Fits best. Orange is the top twentieth</span><span>Fits worst</span></figcaption></figure>
      </>}
      {early && <p className="small">{made ? '' : `This stopped after ${test.days.length} of ${test.length} days, and the fewer the days, the more luck has a say.`}</p>}
      <section className="part">
        <h2>How often it was right</h2>
        <p>{both ? <>The computer said up or down on a day when {you} did too {n(both)} times, over the three waves. It was right {n(s.right)} times. A tossed coin would be right about {n(Math.round(both / 2))} times.</> : <>There was no day when {you} and the computer both said something.</>}</p>
        <table>
          <thead><tr><th scope="col">Wave</th><th scope="col">Right</th><th scope="col">Place</th></tr></thead>
          <tbody>{s.waves.map((w, i) => <tr key={i}><th scope="row" className={WAVES[i]!.name.toLowerCase()}>{WAVES[i]!.name}</th><td>{w.right} of {w.right + w.wrong}</td><td>{nth(w.place)} of {w.of}</td></tr>)}</tbody>
        </table>
        <p className="small">The place is how {your} wave did against the same wave started on every other day it could have been.</p>
        {k !== 'none' && s.best !== test.born && <p>The birthday that fits best is <strong>{long(s.best)}</strong>. The real one is {long(test.born)}. The computer would like to see some papers.</p>}
      </section>
      <section className="part">
        <h2>The waves, over the diary</h2>
        <ul className="key"><li><i className="hole right" />It was right</li><li><i className="hole missed" />It was wrong</li><li><i className="hole faint" />It was crossing, and did not say</li><li><i className="same" />About the same, so it does not count</li></ul>
        <Strip test={test} waves />
      </section>
      <section className="part">
        {made && onMade ? <>
          <h2>Try another</h2>
          <p>{made.who === 'coin' ? 'Toss again a few times. About one in twenty comes out looking clever.' : 'Even when the waves are real, luck moves them about a little.'}</p>
          <p className="act"><button type="button" onClick={() => onMade({ ...made, seed: made.seed + 1 })}>{made.who === 'coin' ? 'Toss again' : 'Another month'}</button>
            <button type="button" onClick={() => onMade({ who: made.who === 'coin' ? 'waves' : 'coin', seed: 8 })}>{made.who === 'coin' ? 'Now with real waves' : 'Now with a coin'}</button>
            <button className="go" type="button" onClick={() => onMade(null)}>Test it on yourself</button></p>
        </> : <>
          <h2>Keep it, or go again</h2>
          <p className="act"><Save test={test} now={today()} /><button type="button" onClick={() => print()}>Print it</button><button type="button" onClick={() => setSure(true)}>Start a new test</button></p>
          {sure && <div role="alert"><p>A new test takes the place of this one in the browser. Save it first if you want it.</p><p className="act"><button type="button" onClick={() => onKeep?.(null)}>Delete it and start</button><button type="button" onClick={() => setSure(false)}>Not yet</button></p></div>}
        </>}
      </section>
    </>
  );
}

function Meaning({ kind: k, oneIn, level }: { kind: Kind; oneIn: number; level: number }) {
  if (k === 'rare') return <>About one birthday in {n(oneIn)} fits as well as this, so luck would do it about once in {n(oneIn)} tries. That is rare. Do the test again before you tell anybody. If it happens twice, tell everybody.</>;
  if (k === 'hint') return <>About one birthday in {n(oneIn)} fits as well as this, so luck would do it about once in {n(oneIn)} tries. That is worth another go, and no more than that.</>;
  if (k === 'upside') return <>Nearly every other birthday fits better. That is luck too, and it happens about once in twenty tries.</>;
  return <>That is what luck looks like. If the waves were real, hardly any would do better.{level > 1000 ? ` Another ${n(level - 1)} do just as well.` : ''}</>;
}
