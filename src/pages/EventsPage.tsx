import { useState } from 'react';
import { X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SkeletonCard } from '../components/SkeletonBlock';
import type { EventPhoto } from '../types/siteConfig';

export function EventsPage() {
  const { config } = useSiteConfig();
  const { moments } = config;
  const [activeCategory, setActiveCategory] = useState(moments.categories[0] || 'All');
  const [lightbox, setLightbox] = useState<EventPhoto | null>(null);

  const filtered =
    activeCategory === 'All'
      ? moments.items
      : moments.items.filter((item) => item.category === activeCategory);

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            {moments.heading}
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {moments.subheading}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {moments.categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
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

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length > 0
            ? filtered.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setLightbox(ev)}
                  className="group overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white text-left transition-shadow hover:shadow-md cursor-pointer"
                >
                  <div className="overflow-hidden">
                    <img
                      src={ev.image}
                      alt={ev.title}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D9820B]">
                      {ev.category}
                    </p>
                    <h2 className="text-sm font-bold text-[#111827]">{ev.title}</h2>
                    <p className="text-xs text-[#6B7280]">
                      {ev.venue} {ev.guests ? `· ${ev.guests}` : ''}
                    </p>
                  </div>
                </button>
              ))
            : [1, 2, 3, 4, 5, 6].map((idx) => <SkeletonCard key={idx} />)}
        </div>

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
              <div className="p-4">
                <p className="text-sm font-bold text-[#111827]">{lightbox.title}</p>
                <p className="text-xs text-[#6B7280]">
                  {lightbox.category} · {lightbox.venue} {lightbox.guests ? `· ${lightbox.guests}` : ''}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
