import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Star,
  CalendarCheck,
  Play,
  ShieldCheck,
  FileText,
  ChevronLeft,
  ChevronRight,
  Utensils,
  Award,
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SmartImage } from '../components/SmartImage';

export function HomePage() {
  const { config } = useSiteConfig();
  const { home, brand, foodMenu, about } = config;
  const [activeCatId, setActiveCatId] = useState(foodMenu.categories[0]?.id || '');
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);

  // Build pure photo slides list from heroSlides + optional heroImage
  const slideUrls = (() => {
    const list: { id: string; image: string; alt: string }[] = [];
    const seen = new Set<string>();
    for (const s of home.heroSlides || []) {
      const img = (s.image || '').trim();
      if (img && !seen.has(img)) {
        seen.add(img);
        list.push({ id: s.id, image: img, alt: s.title || brand.name });
      }
    }
    const single = (home.heroImage || '').trim();
    if (single && !seen.has(single)) {
      list.push({ id: 'hero-primary', image: single, alt: brand.name });
    }
    return list;
  })();

  useEffect(() => {
    if (slideIdx >= slideUrls.length && slideUrls.length > 0) {
      setSlideIdx(0);
    }
  }, [slideUrls.length, slideIdx]);

  useEffect(() => {
    if (slideUrls.length <= 1 || sliderPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slideUrls.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slideUrls.length, sliderPaused]);

  const activeCategory =
    foodMenu.categories.find((c) => c.id === activeCatId) || foodMenu.categories[0];
  const previewDishes = activeCategory ? activeCategory.items.slice(0, 4) : [];

  const occasionCards =
    home.occasionCards && home.occasionCards.length > 0
      ? home.occasionCards
      : home.occasions.map((title) => ({ title, image: '' }));

  const milestoneRibbons = home.milestoneRibbons || [
    { text: `Serving Pure Veg & Jain Heritage Since ${brand.establishedYear} . . .`, variant: 'gold' as const },
    { text: 'More than 5,000 events organised across 18+ states . . .', variant: 'white' as const },
    { text: '4.9 ★ across 1,589 Google Reviews · +1.3M YouTube Views . . .', variant: 'muted' as const },
  ];

  const categoryHighlights = home.categoryHighlights || [];

  return (
    <div className="warm-canvas-bg">
      {/* SECTION 1: CLEAN FULL-BLEED PHOTO SLIDER (WHEN IMAGES UPLOADED) OR ROYAL FALLBACK */}
      {slideUrls.length > 0 ? (
        <>
          <section
            className="relative w-full overflow-hidden border-b border-[#ECE7DE] bg-[#F8F6F1]"
            onMouseEnter={() => setSliderPaused(true)}
            onMouseLeave={() => setSliderPaused(false)}
          >
            {/* Pure Horizontal Sliding Image Track — No text or buttons blocking photos */}
            <div
              className="flex transition-transform duration-700 ease-out"
              style={{ transform: `translateX(-${slideIdx * 100}%)` }}
            >
              {slideUrls.map((sl, idx) => (
                <div key={sl.id} className="w-full shrink-0">
                  <SmartImage
                    src={sl.image}
                    alt={`${sl.alt} — Showcase ${idx + 1}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    wrapperClassName="w-full"
                    className="h-[280px] w-full object-cover sm:h-[440px] lg:h-[540px]"
                  />
                </div>
              ))}
            </div>

            {slideUrls.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev - 1 + slideUrls.length) % slideUrls.length)}
                  aria-label="Previous slide"
                  className="btn-press absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs hover:bg-black/75 sm:left-5 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % slideUrls.length)}
                  aria-label="Next slide"
                  className="btn-press absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs hover:bg-black/75 sm:right-5 cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-xs">
                  {slideUrls.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === slideIdx ? 'w-6 bg-[var(--site-accent)]' : 'w-2 bg-white/70 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Clean Welcome Intro & Stats Strip Right Below Slider */}
          <section className="mx-auto max-w-5xl px-5 pt-12 pb-6 text-center sm:px-8 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-3.5 py-1 text-xs font-semibold text-[var(--site-ink)]">
              <Award className="h-3.5 w-3.5 text-[var(--site-accent)]" />
              <span>{brand.tagline}</span>
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--site-ink)] sm:text-5xl">
              {home.heroHeadline}
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {home.heroSubheadline}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/menu?mode=planner"
                className="btn-press inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-6 py-3.5 text-sm font-bold text-[var(--site-accent-text)] shadow-sm hover:opacity-90"
              >
                <span>{brand.menuCtaLabel}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-5 py-3.5 text-sm font-semibold text-[var(--site-ink)] hover:border-[var(--site-accent)]"
              >
                <span>Free Catering Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mx-auto grid max-w-2xl grid-cols-3 divide-x divide-[#ECE7DE] rounded-2xl border border-[#ECE7DE] bg-white px-3 py-4 shadow-xs">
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
                  <div className="min-w-0 text-left">
                    <p className="truncate text-xs font-bold text-[var(--site-ink)] sm:text-sm">
                      {st.value}
                    </p>
                    <p className="truncate text-[11px] text-[#6B7280]">{st.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--site-ink)]">
                <Award className="h-3.5 w-3.5 text-[var(--site-accent)]" />
                <span>{brand.tagline}</span>
              </div>
              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[var(--site-ink)] sm:text-5xl">
                {home.heroHeadline}
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-[#4B5563]">
                {home.heroSubheadline}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/menu?mode=planner"
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-6 py-3.5 text-sm font-bold text-[var(--site-accent-text)] shadow-sm hover:opacity-90"
                >
                  <span>{brand.menuCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="btn-press inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--site-ink)] hover:text-[var(--site-accent)]"
                >
                  <span>Free Catering Consultation</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-6 pb-8">
              <div
                className="relative mx-auto max-w-md rounded-3xl border-2 bg-[var(--site-warm-tint)] p-6 text-center"
                style={{ borderColor: 'color-mix(in srgb, var(--site-accent) 45%, transparent)' }}
              >
                <div className="flex aspect-[4/3] flex-col items-center justify-center gap-4 rounded-2xl border border-[#ECE7DE] bg-white p-6">
                  {brand.logoUrl && (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="h-24 w-24 object-contain"
                    />
                  )}
                  <div className="space-y-1">
                    <p className="font-display-script text-3xl text-[var(--site-ink)]">
                      {brand.name}
                    </p>
                    <p className="text-xs font-semibold text-[#6B7280]">
                      HACCP · ISO 9001:2015 · FSSAI Certified
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 pt-1 text-[11px] font-semibold text-[#374151]">
                    <span className="rounded-full border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-3 py-1">
                      {foodMenu.categories.length} Menu Sections
                    </span>
                    <span className="rounded-full border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-3 py-1">
                      Zestora &amp; Atlas Table
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 mx-auto -mt-8 grid max-w-lg grid-cols-3 divide-x divide-[#ECE7DE] rounded-2xl border border-[#ECE7DE] bg-white px-3 py-4 shadow-lg shadow-slate-900/5">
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
      )}

      {/* SECTION 2: WELCOME / CULINARY STORY */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-display-script text-3xl text-[var(--site-accent)]">
              Welcome to {brand.shortName}
            </p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--site-ink)] sm:text-4xl">
              {home.aboutHeadingPrefix}{' '}
              <span className="text-[var(--site-accent)]">{home.aboutHeadingHighlight}</span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {home.aboutSummary}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/about"
                className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--site-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--site-ink)] transition-colors hover:bg-[var(--site-ink)] hover:text-white"
              >
                <span>About Us &amp; Credentials</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6 pl-4 pb-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#ECE7DE] bg-white shadow-sm">
              {home.aboutImage ? (
                <SmartImage
                  src={home.aboutImage}
                  alt={brand.name}
                  className="aspect-[16/11] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/11] flex-col justify-between bg-gradient-to-br from-[var(--site-warm-tint)] via-white to-[#F7F1E3] p-8">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-[#ECE7DE] bg-white px-3 py-1 text-xs font-bold text-[#15803D]">
                      100% Pure Veg · Jain Kitchens
                    </span>
                    <Utensils className="h-6 w-6 text-[var(--site-accent)]" />
                  </div>
                  <blockquote className="space-y-2">
                    <p className="text-base font-semibold leading-relaxed text-[var(--site-ink)]">
                      “{about.founderQuote}”
                    </p>
                    <footer className="text-xs font-bold text-[var(--site-accent)]">
                      — {about.founderName} ({about.founderRole})
                    </footer>
                  </blockquote>
                </div>
              )}

              {home.aboutVideoUrl && (
                <a
                  href={home.aboutVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Watch video"
                  className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30"
                >
                  <span className="btn-press flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--site-ink)] shadow-lg">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </a>
              )}
            </div>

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

      {/* SECTION 3: SPICE UP YOUR OCCASIONS */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="text-center space-y-2">
          <h2 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
            {home.occasionsHeading}
          </h2>
          <p className="text-sm text-[#6B7280]">
            Indoor, outdoor &amp; multi-day destination catering tailored for every celebration
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {occasionCards.map((occ) => (
            <Link
              key={occ.title}
              to="/menu?mode=planner"
              className="btn-press group relative overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--site-accent)] hover:shadow-md"
            >
              {occ.image ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <SmartImage
                    src={occ.image}
                    alt={occ.title}
                    wrapperClassName="h-full w-full"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-white">
                    <span className="text-base font-bold">{occ.title}</span>
                    <ArrowRight className="h-4 w-4 text-[var(--site-accent)] transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-gradient-to-br from-white to-[var(--site-warm-tint)] p-6">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--site-accent)]">
                      Signature Service
                    </span>
                    <h3 className="text-base font-bold text-[var(--site-ink)]">{occ.title}</h3>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-[var(--site-accent)] transition-transform group-hover:translate-x-1" />
                </div>
              )}
            </Link>
          ))}
        </div>

        <p className="mt-6 text-center text-sm font-semibold italic text-[var(--site-accent)]">
          And lots More...
        </p>
      </section>

      {/* SECTION 4: STAGGERED MILESTONE RIBBON BAND */}
      <section className="overflow-hidden bg-[var(--site-ink)] py-14 text-white">
        <div className="mx-auto max-w-6xl space-y-4 px-5 sm:px-8">
          {milestoneRibbons.map((rib, idx) => {
            const widthClass =
              idx === 0 ? 'w-full lg:w-11/12' : idx === 1 ? 'w-full lg:w-10/12' : 'w-full lg:w-9/12';
            const styleClass =
              rib.variant === 'gold'
                ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                : rib.variant === 'white'
                ? 'bg-white text-[var(--site-ink)]'
                : 'bg-white/15 text-white border border-white/20';

            return (
              <div
                key={rib.text}
                className={`${widthClass} ${styleClass} rounded-full px-6 py-4 text-sm font-bold italic shadow-sm sm:text-base`}
              >
                {rib.text}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: CATEGORY HIGHLIGHTS + INTERACTIVE MASTER MENU PREVIEW */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20 space-y-14">
        {categoryHighlights.length > 0 && (
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--site-accent)]">
                  Explore By Culinary Pillar
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight text-[var(--site-ink)]">
                  400+ Delicacies Across {foodMenu.categories.length} Categories
                </h2>
              </div>
              <Link
                to="/menu?mode=browse"
                className="btn-press inline-flex items-center gap-1.5 text-sm font-bold text-[var(--site-accent)] hover:underline"
              >
                <span>Browse All Categories</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categoryHighlights.map((hl) => (
                <Link
                  key={hl.title}
                  to={
                    hl.categoryId
                      ? `/menu?mode=browse&cat=${encodeURIComponent(hl.categoryId)}`
                      : '/menu?mode=browse'
                  }
                  className="btn-press group relative overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--site-accent)] hover:shadow-md"
                >
                  {hl.image ? (
                    <div className="relative -m-6 aspect-[16/10] overflow-hidden">
                      <SmartImage
                        src={hl.image}
                        alt={hl.title}
                        wrapperClassName="h-full w-full"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                      <div className="absolute inset-0 flex flex-col justify-end p-5 text-white">
                        <span className="text-2xl font-extrabold text-[var(--site-accent)]">
                          {hl.countLabel}
                        </span>
                        <span className="text-base font-bold">{hl.title}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-extrabold text-[var(--site-accent)]">
                          {hl.countLabel}
                        </p>
                        <p className="mt-1 text-sm font-bold text-[var(--site-ink)]">{hl.title}</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-[#9CA3AF] transition-transform group-hover:translate-x-1 group-hover:text-[var(--site-accent)]" />
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="max-w-xl space-y-2">
            <p className="text-sm font-semibold text-[var(--site-ink)]">{home.menuEyebrow}</p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[var(--site-ink)] sm:text-4xl">
              {home.menuHeadingPrefix}{' '}
              <span className="text-[var(--site-accent)]">{home.menuHeadingHighlight}</span>
            </h2>
          </div>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-1.5">
              {foodMenu.categories.slice(0, 7).map((cat) => {
                const active = cat.id === activeCategory?.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCatId(cat.id)}
                    className={`btn-press flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm cursor-pointer ${
                      active
                        ? 'border border-[var(--site-accent)] bg-[var(--site-warm-tint)] font-bold text-[var(--site-ink)] shadow-xs'
                        : 'border border-transparent font-medium text-[#4B5563] hover:bg-[var(--site-warm-tint)] hover:text-[var(--site-ink)]'
                    }`}
                  >
                    <span className="truncate pr-2">{cat.name}</span>
                    {active && <ArrowRight className="h-4 w-4 shrink-0 text-[var(--site-accent)]" />}
                  </button>
                );
              })}

              <div className="pt-3">
                <Link
                  to={`/menu?mode=browse&cat=${encodeURIComponent(activeCategory?.id || '')}`}
                  className="btn-press inline-flex items-center gap-1.5 text-sm font-bold text-[var(--site-accent)] hover:underline"
                >
                  <span>View All {foodMenu.categories.length} Categories &amp; Planner</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
              {previewDishes.map((dish) => (
                <div
                  key={dish.name}
                  className="overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {dish.image && (
                    <SmartImage
                      src={dish.image}
                      alt={dish.name}
                      wrapperClassName="mb-3 rounded-xl"
                      className="h-40 w-full object-cover"
                    />
                  )}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[var(--site-ink)]">{dish.name}</h3>
                      {dish.tag && (
                        <span className="shrink-0 rounded-md border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-2 py-0.5 text-[10px] font-bold text-[var(--site-accent)]">
                          {dish.tag}
                        </span>
                      )}
                    </div>
                    {dish.description && (
                      <p className="line-clamp-3 text-xs leading-relaxed text-[#6B7280]">
                        {dish.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: CERTIFICATIONS & TESTIMONIALS */}
      <section className="border-t border-[#ECE7DE] bg-white/85">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 space-y-14">
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold text-[var(--site-ink)]">
              Certified Hygiene &amp; Quality
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {about.credentials.map((cred) => (
                <div
                  key={cred.label}
                  className="flex flex-col justify-between rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-3 transition-shadow hover:shadow-sm"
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
                      className="btn-press inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--site-accent)] hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>View Official Certificate</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display-script text-center text-4xl text-[var(--site-ink)] sm:text-5xl">
              {home.testimonialsHeading}
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {home.testimonials.length > 0 ? (
                home.testimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border-2 border-[var(--site-accent)]/60 bg-white p-6 space-y-4 shadow-xs"
                  >
                    <div className="space-y-2">
                      <span className="text-3xl font-black leading-none text-[var(--site-accent)]">
                        “
                      </span>
                      <p className="text-sm leading-relaxed text-[#374151]">{t.quote}</p>
                    </div>
                    <div className="border-t border-[#ECE7DE] pt-3 text-right">
                      <p className="text-sm font-bold text-[var(--site-ink)]">- {t.author}</p>
                      <p className="text-xs font-medium text-[var(--site-accent)]">{t.location}</p>
                    </div>
                  </blockquote>
                ))
              ) : (
                <div className="md:col-span-3 rounded-2xl border border-[#ECE7DE] bg-[var(--site-warm-tint)] p-8 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ECE7DE] bg-white px-4 py-1.5 text-sm font-bold text-[var(--site-ink)] shadow-xs">
                    <Star
                      className="h-4 w-4"
                      style={{ color: 'var(--site-accent)', fill: 'var(--site-accent)' }}
                    />
                    <span>4.9 ★ Rated Across 1,589 Google Reviews</span>
                  </div>
                  <p className="mx-auto max-w-xl text-sm text-[#4B5563]">
                    Featured client testimonials can be added and curated anytime from the{' '}
                    <span className="font-semibold text-[var(--site-ink)]">/manage</span> admin panel.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
