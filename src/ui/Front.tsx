import { useState, type FormEvent } from 'react';
import { LENGTHS, type Test } from '../core/diary';
import type { Who } from '../core/example';
import { words } from '../core/voices';
import { fromIso, iso } from '../core/waves';
import { Load } from './Files';
import { Name } from './Name';
import { Teller, type Told } from './Teller';

export function Front({ now, onBegin, onMade, voice, onVoice }: Told & { now: number; onBegin: (t: Test) => void; onMade: (m: { who: Who; seed: number }) => void }) {
  const [born, setBorn] = useState(''), [length, setLength] = useState<number>(LENGTHS[0]), [wrong, setWrong] = useState('');
  const start = (e: FormEvent) => {
    e.preventDefault();
    const b = fromIso(born);
    if (b === null) return setWrong('Please put in your birthday. It can be any day since 1900.');
    if (b > now) return setWrong('That day has not happened yet. Neither have you.');
    onBegin({ born: b, length, days: [], ended: false });
  };
  return (
    <>
      <Name />
      <h1 tabIndex={-1}>{words(voice).front}</h1>
      <Teller voice={voice} onVoice={onVoice} />
      <p className="lead">This computer thinks it is 1977. It says that three waves have run your body, your feelings and your mind since the day you were born. People have tested that many times, and it does not work.</p>
      <p className="lead"><strong>But nobody has tested it on you.</strong></p>
      <form className="part" onSubmit={start} noValidate>
        <h2>Test it on yourself</h2>
        <label htmlFor="born">Your birthday</label>
        <input id="born" type="date" min="1900-01-01" max={iso(now)} value={born} onChange={(e) => { setBorn(e.target.value); setWrong(''); }} aria-describedby={wrong ? 'wrong' : undefined} aria-invalid={!!wrong} />
        {wrong && <p id="wrong" className="wrong" role="alert">{wrong}</p>}
        <fieldset>
          <legend>For how long?</legend>
          {LENGTHS.map((n) => (
            <label key={n} className="pick"><input type="radio" name="length" checked={length === n} onChange={() => setLength(n)} /><span>{n} days</span></label>
          ))}
        </fieldset>
        <button className="go" type="submit">Start the test</button>
        <p className="small">Three taps a day. Your birthday and your answers stay in this browser, and nobody else gets them. There is no account.</p>
      </form>
      <section className="part">
        <h2>How it goes</h2>
        <ol className="steps">
          <li><strong>Every evening, say how the day was.</strong> Your body, your feelings and your mind: better than usual, about the same, or worse.</li>
          <li><strong>You do not see the chart.</strong> If you knew that today was meant to be a bad day, you might have one. It stays hidden until the end.</li>
          <li><strong>Then the computer prints its waves over your answers,</strong> and you see how often it was right.</li>
          <li><strong>And then the hard part.</strong> There are 21,252 different birthdays, as far as the waves can tell. It tries your diary on every one. If the waves are real, yours should fit better than nearly all the others.</li>
        </ol>
      </section>
      <section className="part">
        <h2>See how it ends</h2>
        <p>These two are made up, so you do not have to wait a month.</p>
        <p className="act">
          <button type="button" onClick={() => onMade({ who: 'coin', seed: 3 })}>Somebody who tossed a coin</button>
          <button type="button" onClick={() => onMade({ who: 'waves', seed: 8 })}>Somebody the waves really do run</button>
        </p>
      </section>
      <section className="part">
        <h2>With a pencil</h2>
        <p>There is a free book for beginners, <a href="https://bioron-2600.retroverse.studio/bioron-book.pdf">Winding people up</a> (PDF, 3 MB). It shows you how to draw your own chart, and has the story of the craze. The same test is in it, done at a table with a friend.</p>
      </section>
      <section className="part">
        <h2>What this is</h2>
        <p><strong>It is for fun.</strong> There is no scientific evidence that biorhythms can tell you about yourself or your future, and they have had their chance. In 1998 a psychologist, Terence Hines, went through 134 studies of them, and concluded that the idea does not hold up. Nothing here predicts anything, and none of it is advice.</p>
        <p>The sums are real, and so is the test. The waves are not.</p>
      </section>
      <section className="part">
        <h2>Have you started already?</h2>
        <p>If you saved your diary as a file, it goes on from there, here or on another computer.</p>
        <Load onLoad={onBegin} />
      </section>
    </>
  );
}
