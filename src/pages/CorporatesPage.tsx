import { Check, ArrowRight, ShieldCheck, Building } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SmartImage } from '../components/SmartImage';

export function CorporatesPage() {
  const { config } = useSiteConfig();
  const { corporates, brand } = config;

  const relyCards =
    corporates.relyOnCards && corporates.relyOnCards.length > 0
      ? corporates.relyOnCards
      : corporates.relyOnItems.map((title) => ({ title, image: '' }));

  const clientLogos = corporates.clientLogos || [];

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-16">
        {/* SECTION 1: CORPORATE SERVICES BANNER & INTRO (Gala Layout) */}
        <section className="space-y-6 text-center">
          <h1 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
            {corporates.heading}
          </h1>

          {corporates.image ? (
            <div className="overflow-hidden rounded-3xl border border-[#ECE7DE] bg-white shadow-xs">
              <SmartImage
                src={corporates.image}
                alt={corporates.heading}
                className="max-h-[420px] w-full object-cover"
              />
            </div>
          ) : (
            <div className="rounded-3xl border border-[#ECE7DE] bg-gradient-to-r from-[var(--site-warm-tint)] via-white to-[var(--site-warm-tint)] p-8 text-center">
              <div className="mx-auto flex max-w-2xl flex-col items-center space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#ECE7DE] bg-white px-4 py-1.5 text-xs font-bold text-[#15803D]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>HACCP (HACCP/25M03756) · ISO 9001:2015 (QMS/25M03782)</span>
                </div>
                <p className="text-sm font-semibold text-[#4B5563]">
                  FSSAI: {brand.fssaiNumber || '22718584000117'} · GSTIN: {brand.gstinNumber || '09ABMPJ0261F1ZT'}
                </p>
              </div>
            </div>
          )}

          <p className="mx-auto max-w-3xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {corporates.intro}
          </p>

          <div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--site-accent)] px-6 py-3 text-sm font-bold text-[var(--site-accent-text)] hover:opacity-90"
            >
              <span>Request Corporate Proposal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* SECTION 2: YOU MAY RELY ON US FOR.. (6 Photo/Feature Tiles) */}
        <section className="space-y-6">
          <h2 className="font-display-script text-center text-3xl text-[var(--site-ink)] sm:text-4xl">
            {corporates.relyOnHeading}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relyCards.map((card) => (
              <div
                key={card.title}
                className="overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white shadow-xs"
              >
                {card.image ? (
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <SmartImage
                      src={card.image}
                      alt={card.title}
                      wrapperClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 p-4 text-center">
                      <span className="text-base font-bold text-white">{card.title}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-gradient-to-br from-white to-[var(--site-warm-tint)] px-5 py-5">
                    <Building className="h-5 w-5 shrink-0 text-[var(--site-accent)]" />
                    <span className="text-sm font-bold text-[var(--site-ink)]">{card.title}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: WHY JAINA MOHAN? (6 USP Blocks) */}
        <section className="space-y-6">
          <div className="text-center space-y-1">
            <h2 className="font-display-script text-3xl text-[var(--site-ink)] sm:text-4xl">
              {corporates.whyHeading}
            </h2>
            <p className="text-sm text-[#6B7280]">{corporates.whySubheading}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {corporates.whyPoints.map((pt) => (
              <div
                key={pt}
                className="flex flex-col items-center rounded-2xl border border-[#ECE7DE] bg-white p-6 text-center space-y-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--site-warm-tint)] text-[#15803D] border border-[#ECE7DE]">
                  <Check className="h-5 w-5" />
                </div>
                <p className="text-sm leading-relaxed text-[#374151]">{pt}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: CLIENT LOGOS GRID (Gala 3x3 Corporate Logos) */}
        {clientLogos.length > 0 && (
          <section className="space-y-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:p-8">
            <h2 className="font-display-script text-center text-3xl text-[var(--site-ink)] sm:text-4xl">
              {corporates.clientLogosHeading || 'Trusted By Leading Organizations'}
            </h2>
            <div className="grid grid-cols-2 items-center gap-6 sm:grid-cols-3">
              {clientLogos.map((cl) => (
                <div
                  key={cl.id}
                  className="flex h-24 items-center justify-center rounded-xl border border-[#F3EFE6] bg-[#FAFAFA] p-4"
                >
                  <img
                    src={cl.logoUrl}
                    alt={cl.name}
                    className="max-h-14 max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
