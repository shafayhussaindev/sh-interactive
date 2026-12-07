import MaterialIcon from './MaterialIcon';

const LINKS = [
  ['Services', '/services'],
  ['Software', '/software'],
  ['Projects', '/projects'],
  ['Creative Lab', '/creative-lab'],
  ['Contact', '/contact'],
];

// Site footer on every page: a closing call to action (left off on /contact, which is the form itself),
// then the pages, the copyright and a way back up.
export default function Footer({ cta = true }) {
  return (
    <footer className="border-t border-line px-4 md:px-6">
      {cta && (
        <div className="mx-auto grid max-w-6xl gap-10 py-28 md:py-40 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-end">
          <h2 className="reveal-head t-h1 text-balance">Have a build in mind?</h2>
          <div className="reveal">
            <p className="t-lead">Tell me what you need and where it is headed. Every inquiry gets a direct reply from me.</p>
            <a href="/contact" className="btn btn-primary mt-8">
              Start a project
              <MaterialIcon name="arrow_outward" size={18} />
            </a>
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl flex-col gap-6 border-t border-line py-10 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {LINKS.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="link-draw text-soft hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="tabular-nums">SH // Interactive · © {new Date().getFullYear()} Shafay Hussain</span>
          <a href="#top" className="link-draw hover:text-ink">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
