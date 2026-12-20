import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/menu', label: 'Food Menu' },
  { to: '/venues', label: 'Venues' },
  { to: '/moments', label: 'Moments' },
  { to: '/corporates', label: 'Corporates' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { config } = useSiteConfig();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-[#ECE7DE]/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          {config.brand.logoUrl ? (
            <img
              src={config.brand.logoUrl}
              alt={config.brand.name}
              className="h-9 w-9 rounded-lg border border-[#ECE7DE] bg-white object-contain p-0.5"
            />
          ) : null}
          <span className="text-lg font-bold tracking-tight text-[var(--site-ink)]">
            {config.brand.shortName}
          </span>
        </Link>

        {/* Centered Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm transition-colors ${
                  active
                    ? 'font-semibold text-[var(--site-ink)]'
                    : 'font-medium text-[#4B5563] hover:text-[var(--site-ink)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Accent CTA -> MenuSlip Menu Link */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={config.brand.menuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--site-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--site-accent-text)] shadow-xs transition-opacity hover:opacity-90"
          >
            <span>{config.brand.menuCtaLabel}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-label="Toggle navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#ECE7DE] text-[var(--site-ink)] lg:hidden cursor-pointer"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="border-t border-[#ECE7DE] bg-white px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? 'bg-[var(--site-warm-tint)] font-semibold text-[var(--site-ink)]' : 'text-[#4B5563]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={config.brand.menuUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setDrawerOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--site-accent)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--site-accent-text)]"
            >
              <span>{config.brand.menuCtaLabel}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
