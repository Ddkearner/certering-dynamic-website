import { useState, useEffect } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildWhatsAppUrl } from '../data/config';

export function FloatingActions() {
  const { config } = useSiteConfig();
  const { brand } = config;
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappHref = buildWhatsAppUrl(
    brand.whatsappNumber,
    `Hello ${brand.name}, I would like to enquire about catering for my upcoming event.`
  );

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ECE7DE] bg-white/95 text-[var(--site-ink)] shadow-md backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--site-accent)] active:scale-95 cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="inline-flex items-center gap-2 rounded-full bg-[#15803D] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#15803D]/25 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#166534] active:scale-95"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </div>
  );
}
