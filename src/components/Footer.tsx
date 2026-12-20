import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';

export function Footer() {
  const { config } = useSiteConfig();
  const { brand } = config;

  return (
    <footer className="border-t border-[#ECE7DE] bg-white">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              {brand.logoUrl && (
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="h-8 w-8 rounded-md border border-[#ECE7DE] object-contain p-0.5"
                />
              )}
              <p className="text-base font-bold text-[#111827]">{brand.name}</p>
            </div>
            <p className="text-xs leading-relaxed text-[#6B7280]">{brand.address}</p>
            <p className="text-xs font-medium text-[#15803D]">{brand.dietBadge}</p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Explore
            </p>
            <div className="grid grid-cols-2 gap-y-2 text-xs font-medium text-[#374151]">
              <Link to="/" className="hover:text-[#111827]">Home</Link>
              <Link to="/about" className="hover:text-[#111827]">About Us</Link>
              <Link to="/menu" className="hover:text-[#111827]">Food Menu</Link>
              <Link to="/venues" className="hover:text-[#111827]">Venues</Link>
              <Link to="/moments" className="hover:text-[#111827]">Moments</Link>
              <Link to="/corporates" className="hover:text-[#111827]">Corporates</Link>
              <Link to="/contact" className="hover:text-[#111827]">Contact</Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs text-[#374151]">
            <p className="font-semibold uppercase tracking-wider text-[#6B7280]">Direct Line</p>
            <p className="text-sm font-semibold text-[#111827]">{brand.phone}</p>
            {brand.secondaryPhone && <p>{brand.secondaryPhone}</p>}
            {brand.email && <p className="text-[#6B7280]">{brand.email}</p>}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#ECE7DE] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {brand.name}. All Rights Reserved.</p>
          <p>{brand.footerQuote}</p>
        </div>
      </div>
    </footer>
  );
}
