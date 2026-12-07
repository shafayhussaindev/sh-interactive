import HeroPreview from '../components/HeroPreview';
import MaterialIcon from '../components/MaterialIcon';
import SurveyBackdrop from '../components/SurveyBackdrop';

export default function Hero() {
  return (
    <section id="top" data-enter className="relative isolate overflow-hidden px-4 pb-20 pt-36 md:px-6 md:pb-28 md:pt-48">
      <SurveyBackdrop />
      <div className="mx-auto max-w-6xl">
        <p className="hero-in eyebrow flex items-center gap-3">
          <span className="size-1.5 bg-ok" />
          Available for new projects · Remote
        </p>
        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-16">
          <h1 className="hero-in t-display text-balance">I design and build websites and web apps for businesses</h1>
          <div className="lg:pb-2">
            <p className="hero-in t-lead">
              Conversion-focused landing pages, and full-stack apps with logins, dashboards and databases. Planned,
              built and deployed by me, Shafay Hussain, a software engineer working with clients worldwide.
            </p>
            <div className="hero-in mt-8 flex flex-wrap gap-3">
              <a href="/contact" className="btn btn-primary">
                Start a project
                <MaterialIcon name="arrow_outward" size={18} />
              </a>
              <a href="/projects" className="btn btn-secondary">
                See selected work
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 md:mt-24" data-unveil>
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}
