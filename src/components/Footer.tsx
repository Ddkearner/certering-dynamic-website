import { Link } from 'react-router-dom';
import { Phone, Mail, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

export function Footer() {
  const { config } = useSiteConfig();
  const { brand } = config;

  return (
    <footer className="border-t border-[#ECE7DE] bg-white">
      {/* Gala-style Signature Quote Band */}
      {brand.footerQuote && (
        <div className="border-b border-[#ECE7DE] bg-[var(--site-warm-tint)] px-5 py-8 text-center sm:px-8">
          <div className="mx-auto max-w-3xl">
            <p className="font-display-script text-2xl leading-snug text-[var(--site-ink)] sm:text-3xl">
              “{brand.footerQuote}”
            </p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              {brand.logoUrl && (
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="h-9 w-9 rounded-md border border-[#ECE7DE] object-contain p-0.5"
                />
              )}
              <div>
                <p className="text-base font-bold text-[var(--site-ink)]">{brand.name}</p>
                <p className="text-[11px] font-medium text-[#6B7280]">{brand.tagline}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#6B7280]">{brand.address}</p>
            {brand.secondaryAddress && (
              <p className="text-[11px] leading-relaxed text-[#6B7280]">
                <span className="font-semibold text-[#374151]">Akbarpur Unit:</span>{' '}
                {brand.secondaryAddress}
              </p>
            )}
            <p className="text-xs font-semibold text-[#15803D]">{brand.dietBadge}</p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Explore
            </p>
            <div className="grid grid-cols-2 gap-y-2 text-xs font-medium text-[#374151]">
              <Link to="/" className="hover:text-[var(--site-ink)]">Home</Link>
              <Link to="/about" className="hover:text-[var(--site-ink)]">About Us</Link>
              <Link to="/menu?mode=browse" className="hover:text-[var(--site-ink)]">Browse Menu</Link>
              <Link to="/menu?mode=planner" className="hover:text-[var(--site-ink)]">Menu Planner</Link>
              <Link to="/venues" className="hover:text-[var(--site-ink)]">Venues</Link>
              <Link to="/moments" className="hover:text-[var(--site-ink)]">Moments</Link>
              <Link to="/corporates" className="hover:text-[var(--site-ink)]">Corporates</Link>
              <Link to="/contact" className="hover:text-[var(--site-ink)]">Contact Us</Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs text-[#374151]">
            <p className="font-semibold uppercase tracking-wider text-[#6B7280]">Direct Line</p>
            <a
              href={`tel:${brand.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-1.5 text-sm font-bold text-[var(--site-ink)] hover:text-[var(--site-accent)]"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{brand.phone}</span>
            </a>
            {brand.secondaryPhone && (
              <a
                href={`tel:${brand.secondaryPhone.replace(/\s+/g, '')}`}
                className="block pl-5 hover:text-[var(--site-ink)]"
              >
                {brand.secondaryPhone}
              </a>
            )}
            {brand.email && (
              <a
                href={`mailto:${brand.email}`}
                className="flex items-center gap-1.5 text-[#6B7280] hover:text-[var(--site-ink)]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{brand.email}</span>
              </a>
            )}
            <div className="pt-2 space-y-1 text-[11px] text-[#6B7280]">
              {brand.fssaiNumber && (
                <p className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
                  <span>FSSAI: {brand.fssaiNumber}</span>
                </p>
              )}
              {brand.gstinNumber && <p>GSTIN: {brand.gstinNumber}</p>}
              {brand.udyamNumber && <p>Udyam: {brand.udyamNumber}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="bg-[var(--site-ink)] text-white/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:px-8">
          <p>
            © {new Date().getFullYear()} {brand.name}. All Rights Reserved.
          </p>
          <p>HACCP &amp; ISO 9001:2015 Certified · Agra &amp; Pan-India</p>
        </div>
      </div>
    </footer>
  );
}
