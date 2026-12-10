import HeroPreview from '../components/HeroPreview';
import MaterialIcon from '../components/MaterialIcon';
import SurveyBackdrop from '../components/SurveyBackdrop';

export default function Hero() {
  return (
    <section id="top" data-enter className="relative isolate overflow-hidden px-4 pb-20 pt-36 md:px-6 md:pb-28 md:pt-48">
      <SurveyBackdrop />
      <div className="mx-auto max-w-6xl">
        <p className="hero-in eyebrow mb-6">SH Interactive · Web development studio</p>
        <h1 className="hero-in t-display max-w-[14ch] text-balance">I design and build websites and web apps for businesses</h1>
        <div className="hero-in mt-10 flex flex-wrap gap-3">
          <a href="/contact" className="btn btn-primary">
            Start a project
            <MaterialIcon name="arrow_outward" size={18} />
          </a>
          <a href="/projects" className="btn btn-secondary">
            See selected work
          </a>
        </div>

        <div className="mt-16 md:mt-24" data-unveil>
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}
