import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { initializeTheme, themeStorageKey, useTheme } from './store';
import { ModeToggle } from '@/components/ModeToggle';

let stop: (() => void) | undefined;
let media: {
  matches: boolean;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
};
beforeEach(() => {
  localStorage.clear();
  useTheme.setState({ theme: 'system', resolvedTheme: 'light' });
  media = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => media),
  );
  stop = initializeTheme();
});
afterEach(() => {
  stop?.();
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.documentElement.classList.remove('dark');
  document.documentElement.style.colorScheme = '';
  localStorage.clear();
});

describe('appearance preference', () => {
  it('switches light and dark mode and remembers the selected preference', () => {
    useTheme.getState().setTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(localStorage.getItem(themeStorageKey)).toBe('dark');
    useTheme.getState().setTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(themeStorageKey)).toBe('light');
  });

  it('follows system changes only while system mode is selected', () => {
    const onChange = media.addEventListener.mock.calls[0][1] as () => void;
    media.matches = true;
    onChange();
    expect(useTheme.getState().resolvedTheme).toBe('dark');
    useTheme.getState().setTheme('light');
    onChange();
    expect(useTheme.getState().resolvedTheme).toBe('light');
  });

  it('keeps theme switching usable when persistent storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage denied');
    });
    expect(() => useTheme.getState().setTheme('dark')).not.toThrow();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('offers light, dark and system choices in an accessible menu', async () => {
    render(<ModeToggle />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Change color theme' }), {
      button: 0,
      ctrlKey: false,
      pointerType: 'mouse',
    });
    fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Dark' }));
    expect(useTheme.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
