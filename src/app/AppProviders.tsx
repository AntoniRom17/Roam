import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppPreferences } from '../types/domain';
import { applyTheme, loadPreferences, savePreferences } from '../services/preferences';

interface PreferencesContextValue {
  preferences: AppPreferences;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(loadPreferences);
  const updatePreferences = useCallback((patch: Partial<AppPreferences>) => {
    const next = savePreferences(patch);
    setPreferences(next);
    applyTheme(next.theme);
  }, []);

  useEffect(() => {
    applyTheme(preferences.theme);
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => preferences.theme === 'system' && applyTheme('system');
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [preferences.theme]);

  const value = useMemo(() => ({ preferences, updatePreferences }), [preferences, updatePreferences]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used within AppProviders');
  return context;
}
