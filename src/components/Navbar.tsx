import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowUpRight,
  Search,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Youtube,
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildWhatsAppUrl } from '../data/config';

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
  const { brand } = config;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setDrawerOpen(false);
    navigate(q ? `/menu?mode=browse&q=${encodeURIComponent(q)}` : '/menu?mode=browse');
  };

  const whatsappHref = buildWhatsAppUrl(
    brand.whatsappNumber,
    `Hello ${brand.name}, I would like to enquire about catering for an upcoming event.`
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#ECE7DE]/90 bg-white/95 backdrop-blur-md">
      {/* Top Utility Bar (Pure Veg Badge + Direct Channels) */}
      <div className="bg-[var(--site-ink)] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-1.5 text-[11px] sm:px-8">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-[#22C55E] bg-white"
              aria-hidden="true"
            >
              <span className="h-2 w-2 rounded-full bg-[#15803D]" />
            </span>
            <span className="truncate font-medium text-white/95">{brand.dietBadge}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Enquiry"
              className="inline-flex items-center gap-1 text-white/85 transition-colors hover:text-[var(--site-accent)]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">WhatsApp</span>
            </a>
            {brand.instagramUrl && (
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-white/85 transition-colors hover:text-[var(--site-accent)]"
              >
                <Instagram className="h-3.5 w-3.5" />
              </a>
            )}
            {brand.youtubeUrl && (
              <a
                href={brand.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="text-white/85 transition-colors hover:text-[var(--site-accent)]"
              >
                <Youtube className="h-3.5 w-3.5" />
              </a>
            )}
            {brand.email && (
              <a
                href={`mailto:${brand.email}`}
                aria-label="Email"
                className="hidden sm:inline-flex items-center gap-1 text-white/85 transition-colors hover:text-[var(--site-accent)]"
              >
                <Mail className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={`tel:${brand.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1 font-semibold text-[var(--site-accent)] hover:underline"
            >
              <Phone className="h-3 w-3" />
              <span>{brand.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          {brand.logoUrl ? (
            <img
              src={brand.logoUrl}
              alt={brand.name}
              className="h-10 w-10 rounded-lg border border-[#ECE7DE] bg-white object-contain p-0.5"
            />
          ) : null}
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-[var(--site-ink)] sm:text-lg">
              {brand.shortName}
            </span>
            <span className="hidden sm:block text-[10px] font-semibold text-[#6B7280]">
              Since {brand.establishedYear} · {brand.city}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm transition-colors ${
                  active
                    ? 'font-bold text-[var(--site-ink)] underline decoration-[var(--site-accent)] decoration-2 underline-offset-8'
                    : 'font-medium text-[#4B5563] hover:text-[var(--site-ink)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Food Item"
              aria-label="Search Food Item"
              className="w-40 rounded-full border border-[#D1D5DB] bg-[#FAFAFA] py-1.5 pr-8 pl-3.5 text-xs text-[var(--site-ink)] outline-none transition-all focus:w-52 focus:border-[var(--site-accent)] focus:bg-white"
            />
            <button
              type="submit"
              aria-label="Search menu"
              className="absolute top-1/2 right-1 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--site-accent)] text-[var(--site-accent-text)] cursor-pointer"
            >
              <Search className="h-3 w-3" />
            </button>
          </form>

          <Link
            to="/menu?mode=planner"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--site-accent)] px-4 py-2 text-xs font-bold text-[var(--site-accent-text)] shadow-xs transition-opacity hover:opacity-90"
          >
            <span>{brand.menuCtaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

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
        <div className="border-t border-[#ECE7DE] bg-white px-5 py-4 lg:hidden space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Food Item (e.g. Chaat, Paneer, Barfi)..."
              className="w-full rounded-xl border border-[#ECE7DE] bg-[#FAFAFA] py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-[var(--site-accent)]"
            />
            <button
              type="submit"
              aria-label="Search menu"
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg bg-[var(--site-accent)] text-[var(--site-accent-text)]"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>

          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? 'bg-[var(--site-warm-tint)] font-bold text-[var(--site-ink)]'
                      : 'text-[#4B5563]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/menu?mode=planner"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--site-accent)] px-3 py-2.5 text-xs font-bold text-[var(--site-accent-text)]"
              >
                <span>{brand.menuCtaLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              {brand.menuUrl && (
                <a
                  href={brand.menuUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#ECE7DE] bg-white px-3 py-2.5 text-xs font-semibold text-[var(--site-ink)]"
                >
                  <span>MenuSlip</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
