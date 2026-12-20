import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SkeletonBox } from '../components/SkeletonBlock';

export function CorporatesPage() {
  const { config } = useSiteConfig();
  const { corporates } = config;

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
              {corporates.heading}
            </h1>
            <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {corporates.intro}
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--site-accent)] px-5 py-3 text-sm font-semibold text-[var(--site-accent-text)] hover:opacity-90"
              >
                <span>Request Corporate Proposal</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            {corporates.image ? (
              <img
                src={corporates.image}
                alt={corporates.heading}
                className="aspect-[4/3] w-full rounded-2xl border border-[#ECE7DE] object-cover"
              />
            ) : (
              <SkeletonBox className="aspect-[4/3] w-full" />
            )}
          </div>
        </div>

        <section className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111827]">{corporates.relyOnHeading}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {corporates.relyOnItems.map((item) => (
              <div
                key={item}
                className="rounded-xl border border-[#ECE7DE] bg-[#FFFBF2] px-4 py-3 text-sm font-semibold text-[#111827]"
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[#111827] sm:text-2xl">
              {corporates.whyHeading}
            </h2>
            <p className="text-sm text-[#6B7280]">{corporates.whySubheading}</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {corporates.whyPoints.map((pt) => (
              <div
                key={pt}
                className="flex items-start gap-2.5 rounded-xl border border-[#ECE7DE] bg-white p-4 text-sm text-[#374151]"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
