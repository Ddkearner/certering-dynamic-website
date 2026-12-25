import { useState, useEffect } from 'react';
import { X, Play, Camera, Youtube } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SmartImage } from '../components/SmartImage';
import type { EventPhoto } from '../types/siteConfig';

export function EventsPage() {
  const { config } = useSiteConfig();
  const { moments, brand } = config;
  const pageStep = moments.pageSize || 12;

  const [activeCategory, setActiveCategory] = useState(moments.categories[0] || 'All');
  const [visibleCount, setVisibleCount] = useState(pageStep);
  const [lightbox, setLightbox] = useState<EventPhoto | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const filtered =
    activeCategory === 'All'
      ? moments.items
      : moments.items.filter((item) => item.category === activeCategory);

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h1 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
            {moments.heading}
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {moments.subheading}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {moments.categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setVisibleCount(pageStep);
                }}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                    : 'border border-[#ECE7DE] bg-white text-[#4B5563] hover:text-[var(--site-ink)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {visibleItems.length > 0 ? (
          <>
            {/* 4-Column Gala Gallery Grid */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleItems.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setLightbox(ev)}
                  className="group relative overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white text-left transition-shadow hover:shadow-md cursor-pointer"
                >
                  <div className="relative overflow-hidden">
                    <SmartImage
                      src={ev.image}
                      alt={ev.title}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {ev.videoUrl && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--site-ink)] shadow">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--site-accent)]">
                      {ev.category}
                    </p>
                    <h2 className="truncate text-sm font-bold text-[var(--site-ink)]">{ev.title}</h2>
                    <p className="truncate text-xs text-[#6B7280]">
                      {ev.venue} {ev.guests ? `· ${ev.guests}` : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + pageStep)}
                  className="rounded-lg border border-[var(--site-ink)] bg-white px-6 py-2.5 text-xs font-bold text-[var(--site-ink)] hover:bg-[var(--site-ink)] hover:text-white cursor-pointer"
                >
                  View More
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#ECE7DE] bg-white p-8 text-center space-y-4">
            <Camera className="mx-auto h-10 w-10 text-[var(--site-accent)]" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[var(--site-ink)]">
                Event Gallery Ready for Live Uploads
              </h2>
              <p className="mx-auto max-w-xl text-sm text-[#4B5563]">
                Upload wedding, live counter, and corporate setup photos anytime via{' '}
                <span className="font-semibold text-[var(--site-ink)]">/manage</span>. Meanwhile,
                explore our live event reels on Instagram ({brand.instagramHandle}) and YouTube.
              </p>
            </div>
            {brand.youtubeUrl && (
              <a
                href={brand.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--site-accent)] px-5 py-2.5 text-xs font-bold text-[var(--site-accent-text)]"
              >
                <Youtube className="h-4 w-4" />
                <span>Watch +1.3M Views on YouTube</span>
              </a>
            )}
          </div>
        )}

        {lightbox && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            onClick={() => setLightbox(null)}
          >
            <div
              className="relative max-w-3xl w-full overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close preview"
                className="absolute top-3 right-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightbox.image}
                alt={lightbox.title}
                className="max-h-[70vh] w-full object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <p className="text-sm font-bold text-[var(--site-ink)]">{lightbox.title}</p>
                  <p className="text-xs text-[#6B7280]">
                    {lightbox.category} · {lightbox.venue}{' '}
                    {lightbox.guests ? `· ${lightbox.guests}` : ''}
                  </p>
                </div>
                {lightbox.videoUrl && (
                  <a
                    href={lightbox.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--site-accent)] px-3 py-1.5 text-xs font-bold text-[var(--site-accent-text)]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Watch Video</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
