// Logos from Simple Icons (CC0, simpleicons.org), saved in public/stack/. All share a 24×24 frame.
const STACK = [
  ['React', 'react'],
  ['Node.js', 'nodedotjs'],
  ['.NET', 'dotnet'],
  ['PostgreSQL', 'postgresql'],
  ['SQL Server', 'microsoftsqlserver'],
  ['REST & GraphQL', 'graphql'],
  ['Tailwind CSS', 'tailwindcss'],
  ['GSAP', 'gsap'],
  ['Three.js', 'threedotjs'],
  ['Vite', 'vite'],
];

// One run of the stack. `copy` runs are visual repeats for the loop, hidden from assistive tech.
function Run({ copy = false }) {
  return (
    <ul aria-hidden={copy || undefined} className={`flex shrink-0 ${copy ? 'marquee-copy' : ''}`}>
      {STACK.map(([name, icon]) => (
        <li key={name} className="marquee-item flex shrink-0 items-center gap-3 text-[15px] font-medium tracking-[-0.01em]">
          {/* The SVG is used as a mask over currentColor, so every logo takes the strip's ink tone. */}
          <span aria-hidden="true" className="logo-mask size-6" style={{ maskImage: `url(/stack/${icon}.svg)` }} />
          {name}
        </li>
      ))}
    </ul>
  );
}

// Proof band under the hero: the stack every project ships on, as an endless logo strip.
export default function StackBand() {
  return (
    <section aria-label="Technology stack" className="marquee border-y border-line py-10">
      {/* Two identical halves, each wider than any screen; the track slides by exactly one half. */}
      <div className="marquee-track flex w-max">
        <Run />
        <Run copy />
        <Run copy />
        <Run copy />
      </div>
    </section>
  );
}
