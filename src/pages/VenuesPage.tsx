import { MapPin, Phone } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SkeletonCard } from '../components/SkeletonBlock';

export function VenuesPage() {
  const { config } = useSiteConfig();
  const { venues } = config;

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-12">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            {venues.heading}
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {venues.subheading}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {venues.featuredVenues.length > 0
            ? venues.featuredVenues.map((v) => (
                <div
                  key={v.name}
                  className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-2.5"
                >
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D9820B]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{v.area}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#111827]">{v.name}</h2>
                  {v.capacity && <p className="text-xs text-[#6B7280]">{v.capacity}</p>}
                  <p className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[#374151]">
                    <Phone className="h-3.5 w-3.5 text-[#9CA3AF]" />
                    <span>{v.phone}</span>
                  </p>
                </div>
              ))
            : [1, 2, 3].map((idx) => <SkeletonCard key={idx} />)}
        </div>

        <section className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111827]">Coverage</h2>
          <div className="flex flex-wrap gap-2">
            {venues.citiesServed.map((city) => (
              <span
                key={city}
                className="rounded-lg border border-[#ECE7DE] bg-[#FFFBF2] px-3.5 py-1.5 text-xs font-semibold text-[#111827]"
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
