import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// The one easing curve for the whole site, the same as --ease in index.css: a long, weighted
// deceleration with no overshoot. Registered globally as 'brand' so every gsap tween can name it.
CustomEase.create('brand', '0.22, 1, 0.36, 1');
export const EASE = 'brand';

// Splits a heading into masked lines that rise into place. autoSplit re-splits after font
// loads and resizes, and SplitText reverts with the surrounding matchMedia context.
function maskReveal(el, vars) {
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) => {
      gsap.set(el, { autoAlpha: 1 });
      return gsap.from(self.lines, { yPercent: 110, duration: 1.2, ease: EASE, stagger: 0.09, ...vars });
    },
  });
}

// Hero load stagger, section-header reveals and batched block reveals for the current page.
// Elements opt in with the classes `hero-in`, `reveal-head` and `reveal`. Everything moves on
// transform and opacity only; with reduced motion none of it runs and the CSS shows everything.
export function initReveals() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('h1.hero-in').forEach((el) => maskReveal(el, { delay: 0.1 }));
    // Hero entrance, once on load: each [data-enter] hero's pieces rise in reading order.
    gsap.fromTo(
      '[data-enter] .hero-in:not(h1)',
      { y: 20, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.1, ease: EASE, stagger: 0.08, delay: 0.35, clearProps: 'transform' },
    );

    gsap.utils
      // Headings inside [data-reform] are assembled by initStatement's melt instead.
      .toArray('h1.reveal-head:not([data-reform] *), h2.reveal-head:not([data-reform] *)')
      .forEach((el) => maskReveal(el, { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    gsap.utils.toArray('.reveal-head:not(h1):not(h2):not([data-reform] *)').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 16, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1,
          ease: EASE,
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      );
    });

    // clearProps hands each element back to CSS once it has arrived, so hover states apply.
    gsap.set('.reveal', { y: 32, autoAlpha: 0 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          y: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: EASE,
          stagger: 0.08,
          overwrite: true,
          clearProps: 'transform',
        }),
    });
  });

  // The hero's product shot sits slightly set back under the headline and comes forward to full size
  // over the first ~65vh of scroll, so the opening move has weight. Transform only, tablet and up.
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('[data-unveil]').forEach((el) => {
      gsap.fromTo(
        el,
        { scale: 0.9, y: 24, transformOrigin: '50% 0%' },
        { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 20%', scrub: 0.8 } },
      );
    });
  });

  return () => mm.revert();
}

// Melt: an SVG displacement filter whose noise varies fast across x and slowly down y, so the text
// slides down in ragged columns, like wax running (the colour matrix damps sideways shift to a tremor). `set(amount)` takes 0 (crisp, filter off) to 1.
// Pointer movement tears it harder and drags the tear pattern with it (see `agitation` below).
let melts = 0;
function createMelt(el) {
  const id = `melt-${++melts}`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  svg.innerHTML = `<filter id="${id}" x="-10%" y="-30%" width="120%" height="190%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.035 0.004" numOctaves="3" seed="${melts * 7}" result="noise"/>
    <feOffset in="noise" result="shifted"/>
    <feColorMatrix in="shifted" type="matrix" values="0.2 0 0 0 0.4  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="drift"/>
    <feDisplacementMap in="SourceGraphic" in2="drift" scale="0" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;
  document.body.append(svg);
  const offset = svg.querySelector('feOffset');
  const map = svg.querySelector('feDisplacementMap');
  let amount = 0;
  const draw = () => {
    const a = amount > 0.01 ? amount * (1 + agitation) : 0;
    map.setAttribute('scale', (a * 150).toFixed(1));
    offset.setAttribute('dx', (pointer.x * 0.15).toFixed(1));
    offset.setAttribute('dy', (pointer.y * 0.15).toFixed(1));
    el.style.filter = a ? `url(#${id})` : '';
  };
  return {
    // A gsap-tweenable property: tweening `set` from 0 to 1 melts the element.
    get set() {
      return amount;
    },
    set set(value) {
      amount = value;
      draw();
    },
    draw,
    destroy() {
      el.style.filter = '';
      svg.remove();
    },
  };
}

// Pointer speed, decaying: 0 at rest, up to 1.5 while the pointer is flung around.
let agitation = 0;
const pointer = { x: 0, y: 0, last: null };

// Pinned statement: the section holds while its words ink in, then, still held, the sentence decays:
// words drip and stretch down, the melt filter tears them (harder while the pointer moves) and they
// drain away. Below it, the Capabilities heading ([data-reform]) runs the same melt backwards and pulls
// itself together as it scrolls in. Without motion the text is simply solid.
export function initStatement(section) {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const statement = section.querySelector('.statement');
    const split = SplitText.create(statement, { type: 'words' });
    const melt = createMelt(statement);
    const drop = () => gsap.utils.random(60, 220);

    gsap
      .timeline({ scrollTrigger: { trigger: section, start: 'top top', end: '+=170%', pin: true, scrub: 0.6 } })
      .fromTo(split.words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1 })
      .addLabel('melt', '+=0.6')
      .to(melt, { set: 1, duration: 2, ease: 'power1.in' }, 'melt')
      .to(
        split.words,
        {
          y: drop,
          scaleY: () => gsap.utils.random(1.2, 1.9),
          opacity: 0,
          transformOrigin: '50% 0%',
          ease: 'power2.in',
          duration: 1.6,
          stagger: { each: 0.03, from: 'random' },
        },
        'melt+=0.2',
      );

    // The heading after it starts as a melted smear above its place and reassembles while it enters.
    const block = document.querySelector('[data-reform]');
    let reform;
    if (block) {
      const parts = block.querySelectorAll('.reveal-head');
      gsap.set(parts, { autoAlpha: 1 });
      const words = SplitText.create(parts, { type: 'words' }).words;
      reform = createMelt(block);
      gsap
        .timeline({ scrollTrigger: { trigger: block, start: 'top 100%', end: 'top 45%', scrub: 0.6 } })
        .fromTo(reform, { set: 1 }, { set: 0, duration: 1, ease: 'power2.out' }, 0)
        .from(
          words,
          {
            y: () => -drop() * 0.6,
            scaleY: () => gsap.utils.random(1.3, 2),
            opacity: 0,
            transformOrigin: '50% 100%',
            ease: 'power3.out',
            duration: 0.8,
            stagger: { each: 0.02, from: 'random' },
          },
          0,
        );
    }

    // Pointer speed feeds `agitation` and its position steers the tear; the ticker lets it settle.
    const onMove = (e) => {
      if (pointer.last) {
        const moved = Math.hypot(e.clientX - pointer.last[0], e.clientY - pointer.last[1]);
        agitation = Math.min(1.5, agitation + moved / 250);
      }
      pointer.last = [e.clientX, e.clientY];
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const tick = () => {
      if (agitation < 0.001) return;
      agitation *= 0.92;
      if (melt.set) melt.draw();
      if (reform?.set) reform.draw();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.ticker.remove(tick);
      melt.destroy();
      reform?.destroy();
    };
  });
  return () => mm.revert();
}
