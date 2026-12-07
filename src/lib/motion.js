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
      .toArray('h1.reveal-head, h2.reveal-head')
      .forEach((el) => maskReveal(el, { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    gsap.utils.toArray('.reveal-head:not(h1):not(h2)').forEach((el) => {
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

// Pinned statement: the section holds still for ~90vh of scroll while its words ink in one by one,
// from a faint 14% to full. Without motion the text is simply solid.
export function initStatement(section) {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const split = SplitText.create(section.querySelector('.statement'), { type: 'words' });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: section, start: 'top top', end: '+=90%', pin: true, scrub: 0.6 },
      },
    );
  });
  return () => mm.revert();
}
