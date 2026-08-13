import type { AppPreferences, ThemePreference } from '../types/domain';

const KEY = 'roam.preferences.v1';

export const defaultPreferences: AppPreferences = {
  theme: 'system',
  weekStart: 'monday',
  timeFormat: 'system',
  onboardingComplete: false,
};

export function loadPreferences(): AppPreferences {
  try {
    const stored = localStorage.getItem(KEY);
    if (!stored) return defaultPreferences;
    const parsed = JSON.parse(stored) as Partial<AppPreferences>;
    return { ...defaultPreferences, ...parsed };
  } catch {
    return defaultPreferences;
  }
}

export function savePreferences(patch: Partial<AppPreferences>): AppPreferences {
  const preferences = { ...loadPreferences(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(preferences));
  window.dispatchEvent(new CustomEvent('roam:preferences', { detail: preferences }));
  return preferences;
}

export function resolveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference !== 'system') return preference;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(preference = loadPreferences().theme): void {
  document.documentElement.dataset.theme = resolveTheme(preference);
  document.documentElement.style.colorScheme = resolveTheme(preference);
}

export function clearPreferences(): void {
  localStorage.removeItem(KEY);
  applyTheme(defaultPreferences.theme);
}
