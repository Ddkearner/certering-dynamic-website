import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import defaultConfigJson from '../data/siteConfig.json';
import type { SiteConfig } from '../types/siteConfig';

const STORAGE_KEY = 'jmc_dynamic_site_config_v1';

const defaultConfig: SiteConfig = defaultConfigJson as SiteConfig;

interface SiteConfigContextValue {
  config: SiteConfig;
  updateConfig: (next: SiteConfig) => void;
  resetConfig: () => void;
  hasCustomEdits: boolean;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: defaultConfig,
  updateConfig: () => {},
  resetConfig: () => {},
  hasCustomEdits: false,
});

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...defaultConfig, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to default config
    }
    return defaultConfig;
  });

  const [hasCustomEdits, setHasCustomEdits] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.title = config.seo.title;
    document.documentElement.style.setProperty('--site-accent', config.theme.accentColor);
  }, [config]);

  const updateConfig = (next: SiteConfig) => {
    setConfig(next);
    setHasCustomEdits(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota fallback
    }
  };

  const resetConfig = () => {
    setConfig(defaultConfig);
    setHasCustomEdits(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <SiteConfigContext.Provider value={{ config, updateConfig, resetConfig, hasCustomEdits }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
