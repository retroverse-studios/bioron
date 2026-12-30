import { useState } from 'react';
import { answer, calendar, open, type Test } from '../core/diary';
import type { Answer, Entry } from '../core/score';
import { long, short } from '../core/waves';
import { Save, save } from './Files';
import { Strip } from './Strip';

/** Said after an answer. None of them may give away what the chart says. */
const NOTED = [
  'Noted. I knew that.', 'Thank you. I am not allowed to say what I think.', 'Interesting. For you, I mean.', 'I have written it down in ink. It is the only colour I have.',
  'Punched. That tickles.', 'My lights are flashing for another reason.', 'I had a guess ready. It is still in the envelope.', 'Received. I will hum quietly until tomorrow.',
  'I make no comment. This is a comment.', 'Filed under you.', 'Good. Or not. I could not possibly say.',
];
const ASK = ['How was your body?', 'How were your feelings?', 'How was your mind?'];
const HOWS: [Answer, string][] = [[-1, 'Worse than usual'], [0, 'About the same'], [1, 'Better than usual']];

function Card({ day, now, onSaid }: { day: number; now: number; onSaid: (s: Entry['said']) => void }) {
  const [said, setSaid] = useState<(Answer | null)[]>([null, null, null]);
  const full = said.every((s) => s !== null);
  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); if (full) onSaid(said as Entry['said']); }}>
      <h2>{day === now ? 'Today' : 'Yesterday'} <small>{short(day)}</small></h2>
      {ASK.map((q, w) => (
        <fieldset key={q} className="ask">
          <legend>{q}</legend>
          <div>
            {HOWS.map(([v, how]) => (
              <label key={v} className="pick"><input type="radio" name={`${day}-${w}`} checked={said[w] === v} onChange={() => setSaid(said.map((s, i) => (i === w ? v : s)))} /><span>{how}</span></label>
            ))}
          </div>
        </fieldset>
      ))}
      <button className="go" type="submit" disabled={!full}>Punch it</button>
    </form>
  );
}

export function Diary({ test, now, onKeep }: { test: Test; now: number; onKeep: (t: Test | null) => void }) {
  const [sure, setSure] = useState<'' | 'look' | 'drop'>('');
  const days = open(test, now), done = test.days.length, last = test.days.at(-1), left = test.length - done;
  const fresh = last && last.day >= now - 1 && !days.includes(now);
  return (
    <>
      <h1 tabIndex={-1}>{done ? `${done} of ${test.length} days` : 'Day one'}</h1>
      {days.length > 0 && !done && <p>Compare the day with a usual one of yours. The first thought will do. If you are not sure, it was about the same.</p>}
      {days.map((d) => <Card key={d} day={d} now={now} onSaid={(s) => onKeep(answer(test, d, s))} />)}
      {fresh && (
        <div className="noted" role="status">
          <p className="says">{NOTED[last.day % NOTED.length]}</p>
          <p>Come back tomorrow evening. {left === 1 ? 'One more day' : `${left} more days`} to go, and a day you miss is only a day longer.</p>
          <p className="act"><button type="button" onClick={() => onKeep({ ...test, days: test.days.slice(0, -1) })}>Change that answer</button></p>
        </div>
      )}
      {!days.length && !fresh && <p>That is all for now. The next day to fill in is after {long(last?.day ?? now)}.</p>}
      {done > 0 && <section className="part"><h2>Your diary</h2><p className="small">A hole to the right is a better day, and one to the left is a worse one. The waves are not shown, and it is best not to look them up anywhere else.</p><Strip test={test} /></section>}
      <section className="part">
        <h2>So that you do not forget</h2>
        <p>This page has no way to remind you. Your calendar has. This file adds an evening note at eight, for {left} {left === 1 ? 'day' : 'days'}.</p>
        <p className="act"><button type="button" onClick={() => save('bioron.ics', calendar(days.length ? now : now + 1, left, location.origin + location.pathname), 'text/calendar')}>Add it to my calendar</button></p>
        <p>The diary is only in this browser. Clearing the browser’s data clears it too, so save a copy now and then.</p>
        <p className="act"><Save test={test} now={now} /></p>
      </section>
      <section className="part">
        <h2>Stop</h2>
        {!sure && <p className="act">{done > 0 && <button type="button" onClick={() => setSure('look')}>Look now</button>}<button type="button" onClick={() => setSure('drop')}>Throw it away</button></p>}
        {sure === 'look' && <div role="alert"><p>Looking ends the test, because after that you know what the computer expects. {done} {done === 1 ? 'day is' : 'days are'} not much to go on.</p><p className="act"><button type="button" onClick={() => onKeep({ ...test, ended: true })}>End it and look</button><button type="button" onClick={() => setSure('')}>Keep going</button></p></div>}
        {sure === 'drop' && <div role="alert"><p>This deletes your birthday and {done} {done === 1 ? 'day' : 'days'} from this browser. It cannot be undone.</p><p className="act"><button type="button" onClick={() => onKeep(null)}>Delete it</button><button type="button" onClick={() => setSure('')}>Keep it</button></p></div>}
      </section>
    </>
  );
}
