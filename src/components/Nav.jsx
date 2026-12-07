import { useEffect, useState } from 'react';
import MaterialIcon from './MaterialIcon';

const LINKS = [
  ['Services', '/services'],
  ['Software', '/software'],
  ['Projects', '/projects'],
  ['Creative Lab', '/creative-lab'],
];

const current = (href) =>
  href === location.pathname || (href === '/services' && location.pathname.startsWith('/services/'))
    ? 'page'
    : undefined;

export default function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav-bar nav-surface fixed inset-x-0 top-0 z-40 px-4 md:px-6 ${open ? 'bg-page' : ''}`}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between">
        <a href="/#top" onClick={close} className="flex items-center">
          <img src="/logo.png" alt="SH Interactive" width="56" height="24" className="h-6 w-auto" />
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map(([label, href]) => (
            <li key={href}>
              {/* The current page is marked by ink and a 1px accent rule along the bar's bottom edge. */}
              <a
                href={href}
                aria-current={current(href)}
                className="relative flex h-16 items-center px-3.5 text-sm text-soft transition-colors duration-200 after:absolute after:inset-x-3.5 after:bottom-[-1px] after:h-px after:bg-accent after:opacity-0 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:after:opacity-100"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href="/contact" className="btn btn-sm btn-primary hidden sm:inline-flex">
            Start a project
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="key grid size-10 place-items-center rounded-[var(--radius)] text-soft hover:text-ink lg:hidden"
          >
            <MaterialIcon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="menu-in mx-auto max-w-6xl border-t border-line pb-6 lg:hidden">
          <ul>
            {LINKS.map(([label, href]) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={close}
                  aria-current={current(href)}
                  className="flex h-12 items-center border-b border-line text-base text-soft transition-colors hover:text-ink aria-[current=page]:text-ink"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a href="/contact" onClick={close} className="btn btn-primary mt-6 w-full justify-center sm:hidden">
            Start a project
          </a>
        </div>
      )}
    </header>
  );
}
