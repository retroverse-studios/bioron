import { useEffect, useRef, useState } from 'react';
import { read, KEY, write, type Test } from '../core/diary';
import { example, type Who } from '../core/example';
import { today } from '../core/waves';
import { Diary } from './Diary';
import { Foot } from './Foot';
import { Front } from './Front';
import { Verdict } from './Verdict';

/** A browser may refuse to say what it has stored. */
const stored = () => { try { return read(localStorage); } catch { return null; } };
type Made = { who: Who; seed: number };

export function App() {
  const [test, setTest] = useState<Test | null>(stored);
  const [made, setMade] = useState<Made | null>(null);
  const [now, setNow] = useState(today);
  const [trouble, setTrouble] = useState('');
  const top = useRef<HTMLElement>(null), first = useRef(true);

  // The page may stay open past midnight, or the test may go on in another tab.
  useEffect(() => {
    const look = () => { if (!document.hidden) { setNow(today()); setTest(stored()); } };
    document.addEventListener('visibilitychange', look); addEventListener('storage', look);
    return () => { document.removeEventListener('visibilitychange', look); removeEventListener('storage', look); };
  }, []);
  const view = made ? 'made' : !test ? 'front' : test.ended ? 'verdict' : 'diary';
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); top.current?.querySelector('h1')?.focus({ preventScroll: true }); }, [view, made]);

  const keep = (t: Test | null) => {
    try { if (t) write(localStorage, t); else localStorage.removeItem(KEY); setTrouble(''); }
    catch { setTrouble('This browser would not store your diary, so it will be gone when you close the page. A private window does that. You can save it as a file.'); }
    setTest(t);
  };
  const begin = (t: Test) => { keep(t); navigator.storage?.persist?.().catch(() => {}); };

  return (
    <div className={`machine ${view === 'front' ? 'big' : 'small'}`}>
      <div className="face" aria-hidden="true" />
      <main className="paper" ref={top}>
        <div className="curl" aria-hidden="true" />
        {trouble && <p className="notice" role="alert">{trouble}</p>}
        {made ? <Verdict key={made.who + made.seed} test={example(made.who, made.seed)} made={made} onMade={setMade} />
          : !test ? <Front now={now} onBegin={begin} onMade={setMade} />
          : test.ended ? <Verdict test={test} onKeep={keep} />
          : <Diary test={test} now={now} onKeep={keep} />}
        <Foot />
      </main>
    </div>
  );
}
