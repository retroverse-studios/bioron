import { useRef, useState } from 'react';
import { pack, unpack, type Test } from '../core/diary';
import { iso } from '../core/waves';

export function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export const Save = ({ test, now }: { test: Test; now: number }) => (
  <button type="button" onClick={() => save(`bioron-diary-${iso(now)}.json`, pack(test), 'application/json')}>Save the diary as a file</button>
);
export function Load({ onLoad }: { onLoad: (t: Test) => void }) {
  const input = useRef<HTMLInputElement>(null), [wrong, setWrong] = useState('');
  const take = async (f: File | undefined) => {
    if (!f) return;
    const t = f.size < 1e6 ? unpack(await f.text().catch(() => '')) : null;
    if (t) onLoad(t); else setWrong('That file is not a BIORON diary.');
  };
  return (
    <>
      <p className="act"><button type="button" onClick={() => input.current?.click()}>Open a diary file</button></p>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      {wrong && <p className="wrong" role="alert">{wrong}</p>}
    </>
  );
}
