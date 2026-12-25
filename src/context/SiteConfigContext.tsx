import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import defaultConfigJson from '../data/siteConfig.json';
import type { SiteConfig } from '../types/siteConfig';
import { db, isFirebaseConfigured } from '../lib/firebase';

const STORAGE_KEY = 'jmc_dynamic_site_config_v1';
const DOC_COLLECTION = 'catererSite';
const DOC_ID = 'config';

const defaultConfig: SiteConfig = defaultConfigJson as SiteConfig;

export interface SaveResult {
  ok: boolean;
  target: 'firestore' | 'local';
  error?: string;
}

interface SiteConfigContextValue {
  config: SiteConfig;
  loadingCloud: boolean;
  cloudConnected: boolean;
  updateConfig: (next: SiteConfig) => Promise<SaveResult>;
  resetConfig: () => Promise<void>;
  hasCustomEdits: boolean;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: defaultConfig,
  loadingCloud: false,
  cloudConnected: false,
  updateConfig: async () => ({ ok: true, target: 'local' }),
  resetConfig: async () => {},
  hasCustomEdits: false,
});

function mergeWithDefaults(raw: Partial<SiteConfig>): SiteConfig {
  return {
    ...defaultConfig,
    ...raw,
    manage: { ...defaultConfig.manage, ...(raw.manage || {}) },
    brand: { ...defaultConfig.brand, ...(raw.brand || {}) },
    theme: { ...defaultConfig.theme, ...(raw.theme || {}) },
    seo: { ...defaultConfig.seo, ...(raw.seo || {}) },
    home: { ...defaultConfig.home, ...(raw.home || {}) },
    about: { ...defaultConfig.about, ...(raw.about || {}) },
    foodMenu: { ...defaultConfig.foodMenu, ...(raw.foodMenu || {}) },
    venues: { ...defaultConfig.venues, ...(raw.venues || {}) },
    moments: { ...defaultConfig.moments, ...(raw.moments || {}) },
    corporates: { ...defaultConfig.corporates, ...(raw.corporates || {}) },
    contact: { ...defaultConfig.contact, ...(raw.contact || {}) },
  };
}

function hexToGlow(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 'rgba(245, 166, 35, 0.11)';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return 'rgba(245, 166, 35, 0.11)';
  return `rgba(${r}, ${g}, ${b}, 0.11)`;
}

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return mergeWithDefaults(JSON.parse(saved) as Partial<SiteConfig>);
      }
    } catch {
      // Fallback to default config
    }
    return defaultConfig;
  });

  const [loadingCloud, setLoadingCloud] = useState<boolean>(isFirebaseConfigured);
  const [hasCustomEdits, setHasCustomEdits] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!db) {
      setLoadingCloud(false);
      return;
    }
    const ref = doc(db, DOC_COLLECTION, DOC_ID);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteConfig>;
          const merged = mergeWithDefaults(data);
          setConfig(merged);
          setHasCustomEdits(true);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore local cache overflow
          }
        }
        setLoadingCloud(false);
      },
      () => {
        setLoadingCloud(false);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    document.title = config.seo.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', config.seo.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', config.seo.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', config.seo.description);
    const root = document.documentElement.style;
    root.setProperty('--site-accent', config.theme.accentColor || '#F5A623');
    root.setProperty('--site-accent-hover', config.theme.accentHoverColor || '#E09112');
    root.setProperty('--site-accent-text', config.theme.accentTextColor || '#111827');
    root.setProperty('--site-warm-tint', config.theme.warmTintColor || '#FFFBF2');
    root.setProperty('--site-ink', config.theme.inkColor || '#111827');
    root.setProperty('--site-accent-glow', hexToGlow(config.theme.accentColor || '#F5A623'));
  }, [config]);

  const updateConfig = async (next: SiteConfig): Promise<SaveResult> => {
    setConfig(next);
    setHasCustomEdits(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota fallback
    }

    if (db) {
      try {
        const ref = doc(db, DOC_COLLECTION, DOC_ID);
        // Never store passcode inside public Firestore doc
        const { manage: _omitManage, ...publicPayload } = next;
        await setDoc(ref, {
          ...publicPayload,
          updatedAt: serverTimestamp(),
        });
        return { ok: true, target: 'firestore' };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save to Firestore.';
        return { ok: false, target: 'local', error: msg };
      }
    }

    return { ok: true, target: 'local' };
  };

  const resetConfig = async () => {
    setConfig(defaultConfig);
    setHasCustomEdits(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    if (db) {
      const ref = doc(db, DOC_COLLECTION, DOC_ID);
      const { manage: _omitManage, ...publicPayload } = defaultConfig;
      await setDoc(ref, {
        ...publicPayload,
        updatedAt: serverTimestamp(),
      });
    }
  };

  return (
    <SiteConfigContext.Provider
      value={{
        config,
        loadingCloud,
        cloudConnected: isFirebaseConfigured,
        updateConfig,
        resetConfig,
        hasCustomEdits,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
