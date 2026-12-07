import SmoothScrollProvider from '../components/SmoothScrollProvider';
import Nav from '../components/Nav';
import SectionHeading from '../components/SectionHeading';
import ServiceCard from '../components/ServiceCard';
import SurveyBackdrop from '../components/SurveyBackdrop';
import Footer from '../components/Footer';
import { GROUPS, SERVICES } from '../data/services';

export default function Services() {
  return (
    <SmoothScrollProvider>
      <Nav />
      <main>
        <section id="top" data-enter className="relative isolate overflow-hidden px-4 pb-28 pt-36 md:px-6 md:pb-40 md:pt-48">
          {/* Contours behind the cards give the glass something to frost. Drawn once, not animated. */}
          <SurveyBackdrop seed={265346} still fadeBottom={0.9} />
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              as="h1"
              label="Services"
              title="What I build for businesses"
              size="t-h1"
            >
              Websites, web apps, business software and AI creative work, each planned, designed, built and delivered
              by me, from the first sketch to launch day. Open one to see exactly what the work involves and what you
              get.
            </SectionHeading>

            {GROUPS.map((group) => (
              <div key={group} className="mt-16">
                <h2 className="label">{group}</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {SERVICES.filter((s) => s.group === group).map((s) => (
                    <div key={s.id} className="reveal">
                      <ServiceCard service={s} preview />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <p className="reveal mt-8 text-sm text-muted">
              Looking for stock, billing, booking or records software?{' '}
              <a href="/software" className="link-draw text-soft hover:text-ink">
                See business software
              </a>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </SmoothScrollProvider>
  );
}
