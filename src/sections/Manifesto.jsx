import { useEffect, useRef } from 'react';
import { initStatement } from '../lib/motion';

const STATEMENT =
  'I build the whole thing. The interface people use, the API and database behind it, and the deploy that keeps it running.';

// The page's held breath: the section pins while the statement inks in word by word.
export default function Manifesto() {
  const ref = useRef(null);

  useEffect(() => initStatement(ref.current), []);

  return (
    <section ref={ref} className="flex min-h-svh items-center border-b border-line px-4 py-28 md:px-6">
      <p className="statement t-h1 mx-auto max-w-6xl leading-[1.08] text-balance">{STATEMENT}</p>
    </section>
  );
}
