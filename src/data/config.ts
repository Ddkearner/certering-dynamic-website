import rawConfig from './siteConfig.json';
import type { SiteConfig } from '../types/siteConfig';

export const siteConfig: SiteConfig = rawConfig as SiteConfig;

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
