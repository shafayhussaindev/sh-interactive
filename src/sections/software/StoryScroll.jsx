import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeading from '../../components/SectionHeading';
import { STORY } from '../../data/software';
import { ANGLES, INTROS, VIEW_LABELS, VIEWS } from './StoryViews';

gsap.registerPlugin(Flip, ScrollTrigger);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Window({ view, step, winRef, className = '', children }) {
  return (
    <div ref={winRef} className={`rounded-xl border border-line bg-surface shadow-[var(--shadow-float)] ${className}`}>
      <div className="flex h-10 items-center gap-4 rounded-t-xl border-b border-line bg-deep px-4">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-strong" />
          <span className="size-2.5 rounded-full bg-strong" />
          <span className="size-2.5 rounded-full bg-strong" />
        </span>
        <span className="label truncate">app.yourbusiness.com/{VIEW_LABELS[view]}</span>
        <span className="label ml-auto tabular-nums">{step + 1}/3</span>
      </div>
      {children}
    </div>
  );
}

// Desktop: the whole story (heading, copy, dashboard) locks to the screen and the scroll steps through
// three chapters in place, snapping to the nearest one when the reader stops. Each chapter cross-fades
// its copy and swings the dashboard into its view (Flip handles the size change), lifting that view's
// key widgets out along the Z axis. Nothing drifts freely while the story is on screen.
// Phones: each block is followed by its own flat window that rises out of depth as it enters.
export default function StoryScroll() {
  const container = useRef(null);
  const stage = useRef(null);
  const dash = useRef(null);
  const win = useRef(null);
  const flipState = useRef(null);
  const [view, setView] = useState({ stage: 0, n: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  const go = useCallback((stage) => {
    const cur = viewRef.current;
    if (cur.n && cur.stage === stage) return;
    if (cur.stage !== stage) flipState.current = Flip.getState(win.current);
    setView({ stage, n: cur.n + 1 });
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      gsap.set(dash.current, ANGLES[STORY[0].view]);
      const last = STORY.length - 1;
      // One viewport of scroll per chapter change. Chapters sit at progress 0, ½ and 1, so snapping
      // always lands on a whole chapter and the pin can still be entered and left at its ends.
      ScrollTrigger.create({
        trigger: stage.current,
        start: 'top top',
        end: `+=${last * 100}%`,
        pin: true,
        onUpdate: (self) => go(Math.round(self.progress * last)),
        snap: reduced()
          ? false
          : { snapTo: 1 / last, duration: { min: 0.35, max: 0.8 }, delay: 0.08, ease: 'power2.inOut' },
      });
    });

    // Phones: no pinning; each window rises out of depth once as it enters.
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.js-mobile-window', container.current).forEach((el) =>
        gsap.from(el, {
          z: -120,
          rotationX: 18,
          autoAlpha: 0,
          transformPerspective: 1000,
          duration: 0.9,
          ease: 'brand',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        }),
      );
    });

    return () => mm.revert();
  }, [go]);

  // A rail tick jumps straight to its chapter: scroll to that point of the pinned range.
  const jump = (i) => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger === stage.current);
    if (st) window.scrollTo({ top: st.start + ((st.end - st.start) * i) / (STORY.length - 1), behavior: reduced() ? 'auto' : 'smooth' });
  };

  // Each step change: Flip the window's size, swing the dashboard in from edge-on to the view's angle,
  // then run the view's Z-axis pop-outs.
  useLayoutEffect(() => {
    if (!view.n || !win.current?.offsetParent) return;
    const motion = !reduced();
    const key = STORY[view.stage].view;
    const ctx = gsap.context(() => {
      if (flipState.current) {
        Flip.from(flipState.current, { duration: motion ? 0.7 : 0, ease: 'power3.inOut', scale: false });
        flipState.current = null;
      }
      if (!motion) {
        gsap.set(dash.current, ANGLES[key]);
        return;
      }
      gsap.fromTo(
        dash.current,
        { rotationY: ANGLES[key].rotationY - 64, rotationX: ANGLES[key].rotationX },
        { ...ANGLES[key], duration: 0.9, ease: 'brand' },
      );
      INTROS[key](gsap, gsap.utils.selector(win.current));
    }, win);
    return () => ctx.revert();
  }, [view]);

  const Current = VIEWS[STORY[view.stage].view];

  return (
    <section id="story" ref={container} className="overflow-x-clip border-y border-line bg-surface px-4 md:px-6">
      <div ref={stage} className="mx-auto max-w-6xl pt-24 md:pt-32 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-16">
        <SectionHeading label="How it works" title="From four registers to one system" />

        <div className="mt-8 lg:mt-14 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
          <div>
            {/* Desktop: the chapters share one grid cell and cross-fade; phones read them in sequence. */}
            <div className="lg:grid">
              {STORY.map((s, i) => {
                const StepView = VIEWS[s.view];
                return (
                  <article
                    key={s.view}
                    data-active={i === view.stage}
                    className="chapter flex flex-col justify-center py-12 lg:py-0"
                  >
                    <p className="eyebrow">{s.eyebrow}</p>
                    <h3 className="t-h2 mt-4 text-balance">{s.title}</h3>
                    <p className="mt-4 max-w-[46ch] text-lg text-soft">{s.body}</p>
                    <div className="mt-8 lg:hidden">
                      <Window view={s.view} step={i} className="js-mobile-window">
                        <StepView />
                      </Window>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Where you are in the story, and a way to jump to any chapter. */}
            <ol className="mt-12 hidden gap-2 lg:flex" aria-label="Story chapters">
              {STORY.map((s, i) => (
                <li key={s.view} className="flex-1">
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === view.stage ? 'step' : undefined}
                    aria-label={s.eyebrow}
                    className="group block w-full py-3"
                  >
                    <span className="block h-px bg-strong transition-colors duration-500 group-hover:bg-soft group-aria-[current=step]:h-0.5 group-aria-[current=step]:bg-accent" />
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="hidden lg:block">
            <div className="stage-3d">
              <div className="preserve-3d">
                <div ref={dash} className="space-3d layer-3d">
                  <Window view={STORY[view.stage].view} step={view.stage} winRef={win}>
                    <div key={view.n}>
                      <Current />
                    </div>
                  </Window>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
