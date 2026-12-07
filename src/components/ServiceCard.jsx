import { useState } from 'react';
import MaterialIcon from './MaterialIcon';
import ServicePreview from './ServicePreview';
import { servicePath } from '../data/services';

// Pointer position over the card, -1..1 on each axis. CSS turns it into tilt, glare and shadow
// (see .tilt in index.css), easing between values so the card glides rather than snaps.
function track(e) {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--tx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
  el.style.setProperty('--ty', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
}

function settle(e) {
  e.currentTarget.style.setProperty('--tx', 0);
  e.currentTarget.style.setProperty('--ty', 0);
}

// A service as a glass card that tilts toward the cursor. The front links to the service page;
// the flip side lists what the client gets.
export default function ServiceCard({ service: s, preview = false }) {
  const [flipped, setFlipped] = useState(false);
  const href = servicePath(s.id);

  return (
    <div className="tilt group h-full" data-flipped={flipped} onPointerMove={track} onPointerLeave={settle}>
      <div className="tilt-body">
        {/* A click anywhere on the front opens the service; keyboard and screen readers use the title link. */}
        <article
          className="tilt-face cursor-pointer"
          inert={flipped || undefined}
          onClick={(e) => !e.target.closest('a, button') && window.location.assign(href)}
        >
          <span aria-hidden="true" className="tilt-glass" />
          {preview && (
            <div className="tilt-layer-2 p-2 pb-0">
              <ServicePreview service={s} />
            </div>
          )}
          <div className={`tilt-layer-1 flex flex-1 flex-col ${preview ? 'p-6 pt-4' : 'p-6'}`}>
            <p className="eyebrow">{s.tag}</p>
            <h3 className="mt-3 text-lg font-semibold leading-snug">
              <a href={href}>{s.title}</a>
            </h3>
            <p className="mt-2 text-sm text-soft">{s.short}</p>
            <span className="mt-auto flex items-center gap-2 pt-6 text-sm text-soft transition-colors group-hover:text-ink">
              View service
              <MaterialIcon name="arrow_forward" size={16} />
            </span>
          </div>
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="tilt-flip"
            aria-label={`What you get with ${s.title}`}
          >
            <MaterialIcon name="flip" size={18} />
          </button>
          <span aria-hidden="true" className="tilt-glare" />
        </article>

        <div className="tilt-face tilt-back" inert={!flipped || undefined}>
          <span aria-hidden="true" className="tilt-glass" />
          <div className="tilt-layer-1 flex flex-1 flex-col p-6">
            <p className="eyebrow">What you get</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {s.deliverables.map((d) => (
                <li key={d.title} className="flex gap-2.5">
                  <MaterialIcon name="check" size={16} className="mt-0.5 shrink-0 text-accent" />
                  {d.title}
                </li>
              ))}
            </ul>
            <a href={href} className="link-draw mt-auto flex items-center gap-2 self-start pt-6 text-sm font-medium">
              View full service
              <MaterialIcon name="arrow_forward" size={16} />
            </a>
          </div>
          <button type="button" onClick={() => setFlipped(false)} className="tilt-flip" aria-label="Back to the card">
            <MaterialIcon name="undo" size={18} />
          </button>
          <span aria-hidden="true" className="tilt-glare" />
        </div>
      </div>
    </div>
  );
}
