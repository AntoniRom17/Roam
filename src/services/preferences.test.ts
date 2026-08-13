import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, clearPreferences, defaultPreferences, loadPreferences, resolveTheme, savePreferences } from './preferences';

describe('local preferences', () => {
  beforeEach(() => { localStorage.clear(); document.documentElement.removeAttribute('data-theme'); });

  it('starts with privacy-conscious defaults', () => expect(loadPreferences()).toEqual(defaultPreferences));
  it('persists theme and onboarding state', () => {
    savePreferences({ theme: 'dark', onboardingComplete: true });
    expect(loadPreferences()).toMatchObject({ theme: 'dark', onboardingComplete: true });
  });
  it('resolves system dark mode', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    expect(resolveTheme('system')).toBe('dark');
  });
  it('applies and clears a selected theme', () => {
    applyTheme('light'); expect(document.documentElement.dataset.theme).toBe('light');
    savePreferences({ theme: 'dark' }); clearPreferences(); expect(loadPreferences().theme).toBe('system');
  });
});
