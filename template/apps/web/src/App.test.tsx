import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, within, cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import { ConfirmModal } from './components/ConfirmModal';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async (input: string) =>
        new Response(
          JSON.stringify(
            input.endsWith('/auth/config') ? { googleEnabled: false } : { authenticated: false },
          ),
          {
            status: input.endsWith('/auth/me') ? 401 : 200,
            headers: { 'Content-Type': 'application/json' },
          },
        ),
    ),
  );
});
function open(path: string) {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
describe('public routes', () => {
  it('shows a truthful disabled sign-in when credentials are not configured', async () => {
    open('/login');
    expect(await screen.findByText('Google sign-in needs setup')).toBeTruthy();
    expect(screen.getByText('Google sign-in needs setup').closest('button')?.disabled).toBe(true);
    expect(screen.queryByText('View security & audit')).toBeNull();
  });
  it('guards private workspace without a test login bypass', async () => {
    open('/dashboard');
    expect(await screen.findByText('Welcome back.')).toBeTruthy();
    expect(screen.queryByText('A little inspiration.')).toBeNull();
  });
  it('renders the 404 page', () => {
    open('/missing-page');
    expect(screen.getByText('404')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to home' }).getAttribute('href')).toBe('/');
  });
  it('explains registration approval', async () => {
    open('/register?status=pending');
    expect(await screen.findByRole('status')).toBeTruthy();
    expect(screen.getByText(/request is with the administrator/)).toBeTruthy();
  });
});
it('uses an accessible shadcn alert dialog for confirmation', () => {
  render(
    <ConfirmModal
      title="Sign out?"
      description="End your session."
      onCancel={() => {}}
      onConfirm={() => {}}
    />,
  );
  expect(screen.getByRole('alertdialog')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Confirm' })).toBeTruthy();
});

it('shows account data, filters navigation and hides admin tools for members', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json(
        url.endsWith('/auth/me')
          ? { authenticated: true, user: { name: 'Demo', role: 'member' } }
          : url.endsWith('/auth/sessions')
            ? { sessions: [{ current: true, authenticatedAt: '2026-01-01T00:00:00Z' }] }
            : {
                events: [
                  {
                    id: '1',
                    action: 'account.updated',
                    outcome: 'success',
                    createdAt: '2026-01-01T00:00:00Z',
                  },
                ],
              },
      ),
    ),
  );
  open('/dashboard');
  expect(await screen.findByText('account updated')).toBeTruthy();
  expect(await screen.findByText('This device')).toBeTruthy();
  expect(screen.queryByText('Access requests')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Search pages' }));
  const box = await screen.findByRole('combobox', { name: 'Search pages' });
  fireEvent.change(box, { target: { value: 'audit' } });
  expect(screen.getByRole('option', { name: /Security & audit/ })).toBeTruthy();
  expect(screen.queryByRole('option', { name: /Home/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Close search' }));
  fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Open sidebar' }));
});

it('opens the local sidebar and library without making account requests', async () => {
  open('/');
  expect(await screen.findByText('Workspace preview')).toBeTruthy();
  expect(screen.getByRole('navigation', { name: 'Workspace' })).toBeTruthy();
  expect(screen.queryByText('Access requests')).toBeNull();
  expect(screen.getByRole('link', { name: 'Component library' }).getAttribute('href')).toBe(
    '/preview/components',
  );
  expect(fetch).not.toHaveBeenCalled();
});

it('temporarily reveals the collapsed desktop sidebar and allows pinning it', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('hover: hover'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  open('/preview');
  fireEvent.click(await screen.findByRole('button', { name: 'Collapse sidebar' }));
  const trigger = screen.getByRole('button', { name: 'Open sidebar' });
  const panel = document.getElementById('workspace-nav')!;
  expect(panel.hasAttribute('inert')).toBe(true);
  fireEvent.mouseEnter(trigger);
  expect(panel.hasAttribute('inert')).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Pin sidebar' }));
  expect(screen.queryByRole('button', { name: 'Open sidebar' })).toBeNull();
});
it('opens a mobile drawer and dismisses it on navigation', async () => {
  open('/preview');
  fireEvent.click(await screen.findByRole('button', { name: 'Open navigation' }));
  const dialog = await screen.findByRole('dialog', { name: 'Workspace navigation' });
  fireEvent.click(dialog.querySelector('a[href="/preview"]')!);
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('opens search over a folded workspace and navigates with the keyboard', async () => {
  open('/preview');
  fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
  fireEvent.keyDown(window, { key: 'k', metaKey: true });
  const box = await screen.findByRole('combobox', { name: 'Search pages' });
  expect(document.getElementById('workspace-nav')?.hasAttribute('inert')).toBe(true);
  expect(screen.queryByRole('option', { name: /Access requests/ })).toBeNull();
  fireEvent.change(box, { target: { value: 'Breadcrumb' } });
  expect(screen.getByRole('option', { name: /Breadcrumb/ }).getAttribute('aria-selected')).toBe(
    'true',
  );
  expect(screen.getByRole('link', { name: 'Open page in new tab' }).getAttribute('href')).toBe(
    '/preview/components?category=Navigation&component=breadcrumb',
  );
  fireEvent.change(box, { target: { value: 'Nothing matches this' } });
  expect(screen.getByText('No matching pages')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Reset search' }));
  fireEvent.keyDown(box, { key: 'ArrowDown' });
  expect(
    screen.getByRole('option', { name: /Component library/ }).getAttribute('aria-selected'),
  ).toBe('true');
  fireEvent.keyDown(box, { key: 'ArrowUp' });
  fireEvent.keyDown(box, { key: 'Enter' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('button', { name: 'Open sidebar' })).toBeTruthy();
  expect(fetch).not.toHaveBeenCalled();
});
it('opens search from the mobile drawer', async () => {
  open('/preview');
  fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
  const drawer = await screen.findByRole('dialog', { name: 'Workspace navigation' });
  fireEvent.click(within(drawer).getByRole('button', { name: 'Search pages' }));
  expect(await screen.findByRole('combobox', { name: 'Search pages' })).toBeTruthy();
  expect(screen.queryByRole('dialog', { name: 'Workspace navigation' })).toBeNull();
});

it('keeps a floating sidebar open while crossing the gap and dismisses it after leaving', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('hover: hover'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  open('/preview');
  fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
  const trigger = screen.getByRole('button', { name: 'Open sidebar' });
  const panel = document.getElementById('workspace-nav')!;
  vi.useFakeTimers();
  try {
    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);
    act(() => vi.advanceTimersByTime(80));
    fireEvent.mouseEnter(panel);
    act(() => vi.advanceTimersByTime(400));
    expect(panel.hasAttribute('inert')).toBe(false);
    fireEvent.mouseLeave(panel);
    act(() => vi.advanceTimersByTime(400));
    expect(panel.hasAttribute('inert')).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
