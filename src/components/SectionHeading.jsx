import { useEffect, useRef } from 'react';
import { initHollowFill } from '../lib/motion';

// `ink`: the title is set in outline and its solid ink copy is wiped in as the reader scrolls past.
export default function SectionHeading({
  label,
  title,
  children,
  as: Heading = 'h2',
  size = 'text-[clamp(2rem,3.6vw,3rem)]',
  className = '',
  ink = false,
}) {
  const inkRef = useRef(null);
  useEffect(() => (ink ? initHollowFill(inkRef.current) : undefined), [ink]);

  const type = `mt-4 font-semibold leading-[1.08] tracking-[-0.035em] text-balance ${size}`;

  return (
    <div className={className}>
      <p className="reveal-head eyebrow">{label}</p>
      {ink ? (
        <Heading ref={inkRef} className={`relative w-fit ${type}`}>
          <span className="hollow block" aria-hidden="true">
            {title}
          </span>
          <span className="hollow-fill absolute inset-0">{title}</span>
        </Heading>
      ) : (
        <Heading className={`reveal-head ${type}`}>{title}</Heading>
      )}
      {children && <p className="reveal-head mt-5 max-w-[62ch] text-base text-soft md:text-lg">{children}</p>}
    </div>
  );
}
