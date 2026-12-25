import { MapPin, Phone, Building2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SmartImage } from '../components/SmartImage';

export function VenuesPage() {
  const { config } = useSiteConfig();
  const { venues } = config;
  const otherGroups = venues.otherVenuesGroups || [];

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h1 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
            {venues.heading}
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {venues.subheading}
          </p>
        </div>

        {/* SECTION 1: ASSOCIATED WITH (Gala Photo Card Grid) */}
        <section className="space-y-6">
          <h2 className="font-display-script text-center text-3xl text-[var(--site-ink)] sm:text-4xl">
            Associated With
          </h2>

          {venues.featuredVenues.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {venues.featuredVenues.map((v) => (
                <div
                  key={v.name}
                  className="overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white text-center shadow-xs transition-shadow hover:shadow-md"
                >
                  {v.image ? (
                    <SmartImage
                      src={v.image}
                      alt={v.name}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[16/10] items-center justify-center bg-[var(--site-warm-tint)]">
                      <Building2 className="h-10 w-10 text-[var(--site-accent)]" />
                    </div>
                  )}
                  <div className="p-5 space-y-1.5">
                    <h3 className="text-base font-bold text-[var(--site-ink)]">{v.name}</h3>
                    <p className="inline-flex items-center justify-center gap-1 text-xs font-medium text-[#6B7280]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--site-accent)]" />
                      <span>{v.area}</span>
                    </p>
                    {v.capacity && <p className="text-xs text-[#6B7280]">{v.capacity}</p>}
                    {v.phone && (
                      <a
                        href={`tel:${v.phone.replace(/\s+/g, '')}`}
                        className="mt-1 inline-flex items-center justify-center gap-1 text-xs font-semibold text-[var(--site-ink)] hover:text-[var(--site-accent)]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{v.phone}</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-8 text-center space-y-3">
              <Building2 className="mx-auto h-9 w-9 text-[var(--site-accent)]" />
              <h3 className="text-base font-bold text-[var(--site-ink)]">
                We Cater at Any Lawn, Banquet, Hotel or Heritage Property
              </h3>
              <p className="mx-auto max-w-xl text-sm text-[#4B5563]">
                Our mobile Halwai &amp; live-counter kitchens operate seamlessly across 18+ states.
                Partner venue cards &amp; photos can be added anytime from{' '}
                <span className="font-semibold text-[var(--site-ink)]">/manage</span>.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--site-accent)] px-5 py-2.5 text-xs font-bold text-[var(--site-accent-text)]"
              >
                <span>Check Availability For Your Venue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </section>

        {/* SECTION 2: OTHER VENUES (Gala 3-Column Region Directory) */}
        {otherGroups.length > 0 && (
          <section className="space-y-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:p-8">
            <h2 className="font-display-script text-center text-3xl text-[var(--site-ink)] sm:text-4xl">
              Other Venues &amp; Pan-India Coverage
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              {otherGroups.map((grp) => (
                <div key={grp.region} className="space-y-3 text-center">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--site-accent)]">
                    {grp.region}
                  </h3>
                  <div className="space-y-3">
                    {grp.venues.map((vn) => (
                      <div key={vn.name} className="text-xs text-[#374151] space-y-0.5">
                        <p className="font-bold text-[var(--site-ink)]">{vn.name}</p>
                        {vn.phone && <p className="text-[#6B7280]">{vn.phone}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Cities Served Tags */}
        <section className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--site-ink)]">Cities &amp; Regions Served</h2>
          <div className="flex flex-wrap gap-2">
            {venues.citiesServed.map((city) => (
              <span
                key={city}
                className="rounded-lg border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--site-ink)]"
              >
                {city}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
