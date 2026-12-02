import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePortfolio } from '../../hooks/usePortfolio';

export const NAV_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const;

interface Props {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: Props) {
  const { data } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const els = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.25, 0.5] },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const iconBtn = 'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-fg';

  return (
    <header
      className={`chrome sticky top-0 z-50 border-b border-line bg-bg transition-shadow ${scrolled || open ? 'shadow-lg shadow-black/25' : ''}`}
    >
      <nav className="container-page flex h-16 items-center gap-3" aria-label="Primary">
        <a
          href="#home"
          className="flex min-w-0 items-center rounded-lg font-heading text-lg font-bold tracking-tight text-fg sm:text-xl md:text-base lg:text-xl"
          onClick={() => setOpen(false)}
          data-testid="brand"
        >
          <span className="truncate">{data.profile.name}</span>
        </a>

        <ul className="ml-auto hidden items-center md:flex lg:gap-1">
          {NAV_SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? 'true' : undefined}
                className={`rounded-lg px-2 py-2 text-sm lg:px-3 transition-colors ${active === s.id ? 'text-accent' : 'text-muted hover:text-fg'}`}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className={iconBtn}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            data-testid="theme-toggle"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className={`${iconBtn} md:hidden`}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            data-testid="menu-toggle"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <ul className="container-page flex flex-col py-2">
              {NAV_SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      // Close the menu first, then scroll — avoids the collapsing menu interrupting smooth scroll.
                      e.preventDefault();
                      setOpen(false);
                      const id = s.id;
                      requestAnimationFrame(() =>
                        setTimeout(() => {
                          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                          document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                          history.replaceState(null, '', `#${id}`);
                        }, 220),
                      );
                    }}
                    className={`flex items-center gap-3 rounded-lg px-2 py-3 text-base ${active === s.id ? 'text-accent' : 'text-fg'}`}
                  >
                    <span className="font-mono text-xs text-muted">0{i + 1}</span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
