import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ComponentGallery from './ComponentGallery';
import { Toaster } from '@/components/ui/sonner';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function open() {
  return render(
    <MemoryRouter>
      <ComponentGallery standalone />
      <Toaster />
    </MemoryRouter>,
  );
}
function card(name: string) {
  return within(screen.getByRole('heading', { name }).closest('[data-slot="card"]') as HTMLElement);
}
function selectTab(tab: HTMLElement) {
  fireEvent.mouseDown(tab, { button: 0, ctrlKey: false });
}

describe('component library', () => {
  it('renders all installed component previews and dashboard navigation', () => {
    open();
    expect(screen.getByText('33 components ready')).toBeTruthy();
    for (const name of ['Button', 'Table', 'Sheet', 'Select', 'Toggle group'])
      expect(screen.getByRole('heading', { name })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open dashboard' }).getAttribute('href')).toBe(
      '/dashboard',
    );
  });

  it('filters by category and searches within it', () => {
    open();
    selectTab(screen.getByRole('tab', { name: /^Navigation/ }));
    expect(screen.getByRole('heading', { name: 'Breadcrumb' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Button' })).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search components' }), {
      target: { value: 'breadcrumb' },
    });
    expect(screen.getByText('1 component matching “breadcrumb”')).toBeTruthy();
  });

  it('handles an empty search and resets the filters', () => {
    open();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search components' }), {
      target: { value: 'nothing-matches-this' },
    });
    expect(screen.getByRole('heading', { name: 'No components found' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show all components' }));
    expect(screen.getByRole('heading', { name: 'Button' })).toBeTruthy();
  });

  it('copies usable component code and handles clipboard errors', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    open();
    selectTab(card('Button').getByRole('tab', { name: 'Code' }));
    fireEvent.click(card('Button').getByRole('button', { name: 'Copy Button code' }));
    expect(await card('Button').findByText('Copied')).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining("from '@/components/ui/button'"),
    );
    writeText.mockRejectedValue(new Error('Clipboard denied'));
    fireEvent.click(card('Button').getByRole('button', { name: 'Copy Button code' }));
    expect(await card('Button').findByText(/Clipboard unavailable/)).toBeTruthy();
  });

  it('opens a dialog and saves an edited example without sending data', async () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Edit project' }));
    const dialog = within(await screen.findByRole('dialog'));
    fireEvent.change(dialog.getByLabelText('Project name'), { target: { value: 'My real idea' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Save name' }));
    expect(dialog.getByRole('status').textContent).toBe('Saved as “My real idea”.');
    fireEvent.click(dialog.getAllByRole('button', { name: 'Close' })[0]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('updates controls and exposes progress to assistive technology', () => {
    open();
    expect(screen.getByRole('slider', { name: 'Preview volume' })).toBeTruthy();
    const toggle = screen.getByRole('switch', { name: 'Email notifications' });
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(
      screen.getByRole('progressbar', { name: 'Example progress' }).getAttribute('aria-valuenow'),
    ).toBe('40');
    fireEvent.click(screen.getByRole('button', { name: 'Advance progress' }));
    expect(
      screen.getByRole('progressbar', { name: 'Example progress' }).getAttribute('aria-valuenow'),
    ).toBe('60');
  });

  it('shows a toast and an accessible loading spinner', async () => {
    open();
    expect(screen.getByRole('status', { name: 'Loading example' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Success toast' }));
    expect(await screen.findByText('Changes saved')).toBeTruthy();
  });
});
