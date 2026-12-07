import { useEffect, useRef } from 'react';
import { createSurvey } from '../lib/groundSurvey';

const FRAME = 1000 / 24; // the ground changes slowly; 24fps reads smooth for it at a fraction of the work

// Hero background: the Ground Survey contour drawing (src/lib/groundSurvey.js), edge to edge, with the
// terrain slowly reshaping itself. It runs only while the hero is on screen and the tab is visible;
// with reduced motion it draws one still frame.
// `still` draws one frame and never animates (for tall sections); other props pass to createSurvey.
export default function SurveyBackdrop({ seed = 265346, still: frozen = false, fadeBottom }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const render = createSurvey({ seed, step: 10, ...(fadeBottom != null && { fadeBottom }) });
    const still = frozen || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let time = 0; // seconds of animation actually shown, so pausing never makes the ground jump
    let last = 0;
    let raf = 0;
    let visible = true;

    const draw = () => {
      ctx.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0);
      render(ctx, w, h, time);
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME) return;
      time += Math.min(now - last, 100) / 1000; // clamp: a long stall resumes gently, not with a leap
      last = now;
      draw();
    };

    const start = () => {
      if (still || raf || !visible || !w) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // Layout size, not the visual rect: the hero's entrance transforms must not reshape the ground.
    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw();
      canvas.style.opacity = '1';
      start();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);

    // requestAnimationFrame already sleeps in hidden tabs; this also sleeps it once the hero scrolls away.
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    onScreen.observe(canvas);

    return () => {
      stop();
      sizes.disconnect();
      onScreen.disconnect();
    };
  }, [seed, frozen, fadeBottom]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-1000"
    />
  );
}
