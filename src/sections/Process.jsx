import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MaterialIcon from '../components/MaterialIcon';
import SectionHeading from '../components/SectionHeading';
import { PROCESS } from '../data/content';

// Scrolling through the section runs the pipeline: each step's bar fills in turn and its status
// moves from Queued to In progress to Done. On desktop the block pins mid-screen and the pipeline
// plays across a full viewport of scroll; on smaller screens it runs in place as the list passes.
// Without motion every step simply reads Done.
function usePipeline(block, list) {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      { desktop: '(min-width: 1024px)', motion: '(prefers-reduced-motion: no-preference)' },
      ({ conditions }) => {
        if (!conditions.motion) return;
        const steps = [...list.current.children];
        const bars = steps.map((step) => gsap.quickSetter(step.querySelector('.step-bar'), 'scaleX'));
        const update = (progress) => {
          steps.forEach((step, i) => {
            const fill = Math.min(Math.max(progress * steps.length - i, 0), 1);
            bars[i](fill);
            const state = fill >= 1 ? 'done' : fill > 0 ? 'active' : 'queued';
            if (step.dataset.state !== state) step.dataset.state = state;
          });
        };
        // Smooth scroll can stop a pixel short of an end, so the last 2% counts as finished.
        const onUpdate = (self) => update(self.progress > 0.98 ? 1 : self.progress);
        const trigger = conditions.desktop
          ? ScrollTrigger.create({ trigger: block.current, start: 'center center', end: '+=100%', pin: true, onUpdate })
          : ScrollTrigger.create({
              trigger: list.current,
              start: 'top 75%',
              end: 'clamp(bottom 45%)', // clamp: the section sits above the footer, so 'bottom 45%' can be past the page end
              onUpdate,
            });
        update(trigger.progress);
        return () => steps.forEach((step) => (step.dataset.state = 'done'));
      },
    );
    return () => mm.revert();
  }, [block, list]);
}

export default function Process() {
  const block = useRef(null);
  const list = useRef(null);
  usePipeline(block, list);

  return (
    <section id="process" className="section">
      <div ref={block} className="mx-auto max-w-6xl">
        <SectionHeading label="Process" title="From architecture to deployment">
          A four-stage pipeline with a live staging build at every step, so you see real progress instead of status
          updates.
        </SectionHeading>

        <ol ref={list} className="mt-16 grid gap-x-8 md:mt-20 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((step, i) => (
            <li key={step.title} data-state="done" className="group reveal relative pt-5">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-strong" />
              <span aria-hidden="true" className="step-bar absolute inset-x-0 -top-px h-0.5 origin-left bg-accent" />
              <div className="flex items-center justify-between">
                <p className="label">0{i + 1}</p>
                <span className="label flex items-center gap-1.5">
                  <span className="hidden group-data-[state=queued]:inline">Queued</span>
                  <span className="hidden items-center gap-1.5 text-accent group-data-[state=active]:inline-flex">
                    <span className="size-1.5 bg-accent" />
                    In progress
                  </span>
                  <span className="hidden items-center gap-1 text-ok group-data-[state=done]:inline-flex">
                    <MaterialIcon name="check" size={14} />
                    Done
                  </span>
                </span>
              </div>
              <h3 className="mt-6 text-lg font-medium leading-snug tracking-[-0.015em]">{step.title}</h3>
              <p className="mt-3 text-sm text-soft">{step.body}</p>
              <p className="label mt-4">{step.output}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
