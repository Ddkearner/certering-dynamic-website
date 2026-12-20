import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Star, CalendarCheck, Play, ShieldCheck, FileText } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SkeletonBox } from '../components/SkeletonBlock';

export function HomePage() {
  const { config } = useSiteConfig();
  const { home, brand, foodMenu, about } = config;
  const [activeCatId, setActiveCatId] = useState(foodMenu.categories[0]?.id || '');

  const activeCategory =
    foodMenu.categories.find((c) => c.id === activeCatId) || foodMenu.categories[0];
  const previewDishes = activeCategory ? activeCategory.items.slice(0, 4) : [];

  return (
    <div className="warm-canvas-bg">
      {/* SECTION 1: HERO (2-Column Split + Floating Stat Pill) */}
      <section className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[var(--site-ink)] sm:text-5xl">
              {home.heroHeadline}
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[#4B5563]">
              {home.heroSubheadline}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={brand.menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-6 py-3.5 text-sm font-semibold text-[var(--site-accent-text)] shadow-sm transition-opacity hover:opacity-90"
              >
                <span>{brand.menuCtaLabel}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-ink)] hover:text-[var(--site-accent)]"
              >
                <span>Free Catering Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6 pb-8">
            <div
              className="relative mx-auto max-w-md rounded-3xl border-2 bg-[var(--site-warm-tint)] p-3"
              style={{ borderColor: 'color-mix(in srgb, var(--site-accent) 40%, transparent)' }}
            >
              {home.heroImage ? (
                <img
                  src={home.heroImage}
                  alt={brand.name}
                  className="aspect-[4/4] w-full rounded-2xl object-cover"
                />
              ) : (
                <SkeletonBox className="aspect-[4/4] w-full" />
              )}
            </div>

            {/* Floating 3-Column Real Stats Card */}
            <div className="relative z-10 mx-auto -mt-12 grid max-w-lg grid-cols-3 divide-x divide-[#ECE7DE] rounded-2xl border border-[#ECE7DE] bg-white px-3 py-4 shadow-lg shadow-slate-900/5">
              {home.heroStats.map((st, idx) => (
                <div key={st.value} className="flex items-center justify-center gap-2 px-2">
                  {idx === 0 && (
                    <Star
                      className="h-5 w-5 shrink-0"
                      style={{ color: 'var(--site-accent)', fill: 'var(--site-accent)' }}
                    />
                  )}
                  {idx === 1 && (
                    <CalendarCheck className="h-5 w-5 shrink-0 text-[var(--site-accent)]" />
                  )}
                  {idx === 2 && <Play className="h-5 w-5 shrink-0 text-[var(--site-accent)]" />}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--site-ink)] sm:text-sm">
                      {st.value}
                    </p>
                    <p className="truncate text-[11px] text-[#6B7280]">{st.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT US ("Our Culinary Story" + Floating Years Badge) */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-semibold text-[var(--site-ink)]">{home.aboutEyebrow}</p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--site-ink)] sm:text-4xl">
              {home.aboutHeadingPrefix}{' '}
              <span className="text-[var(--site-accent)]">{home.aboutHeadingHighlight}</span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {home.aboutSummary}
            </p>
            <div className="pt-1">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-accent)] hover:underline"
              >
                <span>Read Our Story &amp; Credentials</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6 pl-4 pb-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#ECE7DE] bg-white shadow-sm">
              {home.aboutImage ? (
                <img
                  src={home.aboutImage}
                  alt={brand.name}
                  className="aspect-[16/11] w-full object-cover"
                />
              ) : (
                <SkeletonBox className="aspect-[16/11] w-full" />
              )}

              {home.aboutVideoUrl && (
                <a
                  href={home.aboutVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Watch video"
                  className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--site-ink)] shadow-lg">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </a>
              )}
            </div>

            {/* Overlapping Years Badge */}
            <div className="absolute bottom-0 left-0 rounded-2xl border border-[#ECE7DE] bg-white px-6 py-4 shadow-md">
              <p className="text-3xl font-extrabold text-[var(--site-accent)]">
                {brand.yearsCount}
              </p>
              <p className="text-xs font-semibold text-[#6B7280]">
                Years · Since {brand.establishedYear}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR MENU (Left Category Pills + Right 2x2 Dish Cards) */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-xl space-y-2">
          <p className="text-sm font-semibold text-[var(--site-ink)]">{home.menuEyebrow}</p>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--site-ink)] sm:text-4xl">
            {home.menuHeadingPrefix}{' '}
            <span className="text-[var(--site-accent)]">{home.menuHeadingHighlight}</span>
          </h2>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          {/* Left Vertical Category Selector */}
          <div className="lg:col-span-4 space-y-2">
            {foodMenu.categories.map((cat) => {
              const active = cat.id === activeCategory?.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCatId(cat.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm transition-all cursor-pointer ${
                    active
                      ? 'border border-[var(--site-accent)] bg-[var(--site-warm-tint)] font-semibold text-[var(--site-ink)] shadow-xs'
                      : 'border border-transparent font-medium text-[#4B5563] hover:bg-[var(--site-warm-tint)] hover:text-[var(--site-ink)]'
                  }`}
                >
                  <span>{cat.name}</span>
                  {active && <ArrowRight className="h-4 w-4 text-[var(--site-accent)]" />}
                </button>
              );
            })}

            <div className="pt-4">
              <Link
                to={`/menu?cat=${encodeURIComponent(activeCategory?.id || '')}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-accent)] hover:underline"
              >
                <span>Open Full Menu &amp; 4-Step Planner</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right 2x2 Cards Grid */}
          <div className="lg:col-span-8 grid gap-5 sm:grid-cols-2">
            {previewDishes.map((dish) => (
              <div
                key={dish.name}
                className="overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white p-3.5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="relative overflow-hidden rounded-xl">
                  {dish.image ? (
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-40 w-full object-cover"
                    />
                  ) : (
                    <div className="h-40 w-full animate-pulse bg-[#F5F1E8]" />
                  )}
                  {dish.tag && (
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white">
                      {dish.tag}
                    </span>
                  )}
                </div>

                <div className="px-1 pt-3.5 pb-1 space-y-1.5">
                  <h3 className="text-sm font-bold text-[var(--site-ink)]">{dish.name}</h3>
                  {dish.description ? (
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
                      {dish.description}
                    </p>
                  ) : (
                    <div className="space-y-1.5 pt-1">
                      <div className="h-2.5 w-5/6 rounded bg-[#F5F1E8]" />
                      <div className="h-2.5 w-3/5 rounded bg-[#F5F1E8]" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: OCCASIONS & REAL CERTIFICATIONS */}
      <section className="border-t border-[#ECE7DE] bg-white/80">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 space-y-12">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--site-ink)]">
              {home.occasionsHeading}
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {home.occasions.map((occ) => (
                <Link
                  key={occ}
                  to="/menu"
                  className="flex items-center justify-between rounded-xl border border-[#ECE7DE] bg-white px-4 py-3.5 text-sm font-semibold text-[var(--site-ink)] transition-colors hover:border-[var(--site-accent)]"
                >
                  <span>{occ}</span>
                  <ArrowRight className="h-4 w-4 text-[var(--site-accent)]" />
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold text-[var(--site-ink)]">
              Certified Hygiene &amp; Quality
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {about.credentials.map((cred) => (
                <div
                  key={cred.label}
                  className="flex flex-col justify-between rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#15803D]">
                      <ShieldCheck className="h-5 w-5 shrink-0" />
                      <h3 className="text-sm font-bold">{cred.label}</h3>
                    </div>
                    <p className="text-xs font-semibold text-[var(--site-ink)]">
                      {cred.certNumber}
                    </p>
                    <p className="text-xs leading-relaxed text-[#6B7280]">{cred.detail}</p>
                  </div>
                  {cred.pdfUrl && (
                    <a
                      href={cred.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--site-accent)] hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>View Official Certificate</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: TESTIMONIALS (Real Data or Clean Skeletons) */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <h2 className="text-2xl font-extrabold text-[var(--site-ink)]">
          {home.testimonialsHeading}
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {home.testimonials.length > 0
            ? home.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4"
                >
                  <p className="text-sm leading-relaxed text-[#374151]">“{t.quote}”</p>
                  <div>
                    <p className="text-sm font-bold text-[var(--site-ink)]">{t.author}</p>
                    <p className="text-xs text-[#6B7280]">{t.location}</p>
                  </div>
                </blockquote>
              ))
            : [1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="h-3 w-full animate-pulse rounded bg-[#F5F1E8]" />
                    <div className="h-3 w-5/6 animate-pulse rounded bg-[#F5F1E8]" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[#F5F1E8]" />
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <div className="h-3.5 w-1/2 animate-pulse rounded bg-[#EFE9DC]" />
                    <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#F5F1E8]" />
                  </div>
                </div>
              ))}
        </div>
      </section>
    </div>
  );
}
