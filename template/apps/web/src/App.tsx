import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes, Link, useLocation } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowUpRight,
  ChevronDown,
  House,
  Library,
  PanelLeft,
  Menu,
  ChevronsRight,
  Clock3,
  FileText,
  Blocks,
  Activity,
  Monitor,
  LogOut,
  ShieldCheck,
  Users,
  PanelsTopLeft,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './components/ui/sheet';
import { Button } from './components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './components/ui/select';
import { ScrollArea } from './components/ui/scroll-area';
import { ConfirmModal } from './components/ConfirmModal';
import { ModeToggle } from './components/ModeToggle';
import { LoadingState } from './components/LoadingState';
import { useAuthConfig, useLogout, useSession } from './features/auth/queries';
import { useIdleSession } from './features/auth/useIdleSession';
import { useLiveSession } from './features/auth/useLiveSession';
import { useAuthStore } from './features/auth/store';
import { endLocalSession, broadcastSession } from './features/auth/sessionState';
import { appConfig, apiEndpoint } from './lib/config';
import { api, ApiError } from './lib/api';
const PageSearch = lazy(() => import('./features/search/PageSearch'));
const ComponentGallery = lazy(() => import('./features/components/ComponentGallery'));
function Brand() {
  return (
    <Link className="brand" to="/">
      <PanelsTopLeft size={22} aria-hidden="true" />
      {appConfig.name}
    </Link>
  );
}
function Message({ error }: { error: unknown }) {
  return error ? (
    <p role="alert" className="notice">
      {error instanceof Error ? error.message : 'Something went wrong. Please try again.'}
      {error instanceof ApiError && error.status === 428 && (
        <>
          {' '}
          <a className="text-link" href={apiEndpoint('/auth/reauth')}>
            Verify with Google
          </a>
        </>
      )}
    </p>
  ) : null;
}
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
function AuthPage({ register = false }: { register?: boolean }) {
  const config = useAuthConfig();
  const session = useSession();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const status = params.get('status');
  const error = params.get('error');
  if (session.data?.authenticated) return <Navigate to="/dashboard" replace />;
  return (
    <main className="auth-page">
      <header className="login-bar">
        <Brand />
        <ModeToggle />
      </header>
      <section className="auth-main">
        <div className="auth-form">
          <div className="login-icon">
            <PanelsTopLeft size={36} />
          </div>
          <h2>{register ? 'Request access' : 'Welcome back.'}</h2>
          <p className="muted">
            {register
              ? 'Request access with your Google account. An administrator will approve your registration.'
              : appConfig.description}
          </p>
          {status && (
            <p role="status" className="notice">
              {status === 'approved'
                ? 'Your access is approved. You can sign in.'
                : status === 'pending'
                  ? 'Your request is with the administrator. Come back after your access is approved.'
                  : 'Your request is not approved. Contact the administrator.'}
            </p>
          )}
          {error && (
            <p role="alert" className="notice">
              {error.startsWith('registration_')
                ? 'Your registration needs administrator approval.'
                : 'We couldn’t sign you in. Check your setup or try again.'}
            </p>
          )}
          <Message error={config.error} />
          <Button
            className="google-button"
            disabled={!config.data?.googleEnabled}
            asChild={Boolean(config.data?.googleEnabled)}
          >
            {config.data?.googleEnabled ? (
              <a href={apiEndpoint(register ? '/auth/register' : '/auth/google')}>
                <span className="google-mark" aria-hidden="true">
                  G
                </span>
                Continue with Google
                <ArrowUpRight size={18} />
              </a>
            ) : (
              <span>
                <span className="google-mark" aria-hidden="true">
                  G
                </span>
                {config.isPending ? 'Checking sign-in…' : 'Google sign-in needs setup'}
              </span>
            )}
          </Button>
          {config.data && !config.data.googleEnabled && (
            <p className="setup-note">
              Add this app’s Google credentials and MongoDB connection to its local .env, then
              restart the API.
            </p>
          )}
          {localPreview && (
            <Button variant="outline" asChild className="mt-3 w-full">
              <Link to="/preview">
                <PanelLeft />
                Preview dashboard
              </Link>
            </Button>
          )}
          <div className="auth-divider" />
          <p className="auth-switch">
            {register ? 'Already approved?' : 'New here?'}{' '}
            <Link to={register ? '/login' : '/register'}>
              {register ? 'Sign in' : 'Request access'}
              <ArrowRight size={14} />
            </Link>
          </p>
          <div className="trust-note">
            <ShieldCheck size={17} />
            <span>Google sign-in. Private sessions. Your own space.</span>
          </div>
          <Button variant="ghost" asChild className="mt-5 w-full">
            <Link to="/components">Explore the component library</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
function Protected() {
  const session = useSession(true, 30000);
  const locked = useAuthStore((s) => s.isSessionLocked);
  useIdleSession(session.data, true);
  useLiveSession(session.data?.user?.googleId);
  if (session.isPending) return <LoadingState fullPage>Opening your workspace…</LoadingState>;
  if (session.error)
    return (
      <div className="state-page">
        <h1>We couldn’t check your session.</h1>
        <p>Check that the API and database are running.</p>
        <Button onClick={() => void session.refetch()}>Try again</Button>
        <Link to="/login">Back to sign in</Link>
      </div>
    );
  if (!session.data?.authenticated) return <Navigate to="/login" replace />;
  if (locked) return <LoadingState fullPage>Checking your session…</LoadingState>;
  return <Layout />;
}
function Layout({ preview = false }: { preview?: boolean }) {
  const session = useSession(!preview);
  const user = preview ? undefined : session.data?.user;
  const base = preview ? '/preview' : '/dashboard';
  const location = useLocation();
  const logout = useLogout();
  const [collapsed, toggle] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  function pinSidebar(open: boolean) {
    window.clearTimeout(closeTimer.current);
    setPeeking(false);
    toggle(!open);
  }
  function peek() {
    if (
      !collapsed ||
      !window.matchMedia?.('(min-width: 761px) and (hover: hover) and (pointer: fine)').matches
    )
      return;
    window.clearTimeout(closeTimer.current);
    setPeeking(true);
  }
  function leave() {
    if (!collapsed) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setPeeking(false), 180);
  }
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const screen = window.matchMedia?.('(max-width: 760px)');
    const reset = () => {
      setMobileOpen(false);
      setPeeking(false);
    };
    screen?.addEventListener('change', reset);
    return () => screen?.removeEventListener('change', reset);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  function showSearch() {
    setPeeking(false);
    setMobileOpen(false);
    setSearchLoaded(true);
    setSearchOpen(true);
  }
  const pages = [
    {
      label: 'Home',
      path: base,
      icon: House,
      description: 'Your workspace overview and shortcuts.',
    },
    {
      label: 'Component library',
      path: base + '/components',
      icon: Library,
      description: 'Browse live examples and copy component code.',
    },
    ...(preview
      ? []
      : [
          {
            label: 'Security & audit',
            path: '/dashboard/security',
            icon: ShieldCheck,
            description: 'Review sign-ins, sessions and account activity.',
          },
        ]),
    ...(user?.role === 'admin'
      ? [
          {
            label: 'Access requests',
            path: '/dashboard/approvals',
            icon: Users,
            description: 'Review registration requests and manage member access.',
          },
        ]
      : []),
  ];
  const current = pages.find((p) => p.path === location.pathname)?.label ?? 'Home';
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!e.repeat) showSearch();
      } else if (e.key === 'Escape' && !e.defaultPrevented) {
        setPeeking(false);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (preview) return;
    const page = location.pathname.endsWith('/security')
      ? 'security'
      : location.pathname.endsWith('/approvals')
        ? 'approvals'
        : 'workspace';
    void api('/activity-events', {
      method: 'POST',
      body: JSON.stringify({ action: 'ui.navigation', page }),
    }).catch(() => {});
  }, [location.pathname, preview]);
  const navigation = (mobile: boolean) => (
    <aside
      className="sidebar"
      inert={!mobile && collapsed && !peeking}
      onMouseEnter={() => window.clearTimeout(closeTimer.current)}
      onMouseLeave={leave}
      onKeyDown={(e) => {
        if (!mobile && e.key === 'Escape') pinSidebar(false);
      }}
      id={mobile ? 'mobile-nav' : 'workspace-nav'}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest('a')) {
          if (mobile) setMobileOpen(false);
          else setPeeking(false);
        }
      }}
    >
      <div className="side-heading">
        <Brand />
        <button
          aria-label={mobile ? 'Close navigation' : collapsed ? 'Pin sidebar' : 'Collapse sidebar'}
          title={mobile ? 'Close navigation' : collapsed ? 'Pin sidebar' : 'Collapse sidebar'}
          onClick={() => (mobile ? setMobileOpen(false) : pinSidebar(collapsed))}
        >
          {!mobile && collapsed ? <ChevronsRight size={18} /> : <PanelLeft size={18} />}
        </button>
      </div>
      <button
        className="page-search"
        aria-label="Search pages"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+k Control+k"
        onClick={showSearch}
      >
        <span>Search pages</span>
        <kbd>⌘K</kbd>
      </button>
      <nav aria-label="Workspace">
        {pages.map(({ label, path, icon: Icon }) => (
          <NavLink end key={path} to={path}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="side-library">
        <h2>Library</h2>
        {sections.map((label) => (
          <Link key={label} to={categoryPath(label, base)}>
            <FileText size={16} />
            {label}
          </Link>
        ))}
      </div>
      <div className="account-row">
        {preview ? (
          <Button variant="ghost" asChild className="w-full">
            <Link to="/login">
              <ArrowLeft />
              Back to sign in
            </Link>
          </Button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="profile-button">
                <span className="avatar">{user?.name?.slice(0, 1) || 'U'}</span>
                <span className="profile-copy">
                  {user?.name || user?.email}
                  <small>{user?.role === 'admin' ? 'Administrator' : 'Member'}</small>
                </span>
                <ChevronDown size={15} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to="/dashboard/security">
                  <ShieldCheck />
                  Security & audit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirm(true)}>
                <LogOut />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </aside>
  );
  return (
    <div
      className={
        collapsed ? (peeking ? 'dashboard folded peeking' : 'dashboard folded') : 'dashboard'
      }
    >
      {collapsed && (
        <div onMouseEnter={peek} onMouseLeave={leave} className="sidebar-edge" aria-hidden="true" />
      )}
      {navigation(false)}
      <div className="workspace">
        <header className="topbar">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button className="mobile-trigger" aria-label="Open navigation">
                <PanelLeft size={19} />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="mobile-drawer"
              aria-describedby={undefined}
              showCloseButton={false}
            >
              <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
              {navigation(true)}
            </SheetContent>
          </Sheet>
          {collapsed && (
            <button
              onMouseEnter={peek}
              onMouseLeave={leave}
              className="desktop-trigger"
              aria-controls="workspace-nav"
              aria-label="Open sidebar"
              onClick={() => pinSidebar(true)}
            >
              <Menu size={19} />
            </button>
          )}
          <span>
            {current}
            {preview && ' · Local preview'}
          </span>
          <ModeToggle />
        </header>
        <main className="workspace-content">
          <Outlet />
        </main>
      </div>
      {searchLoaded && (
        <Suspense fallback={null}>
          <PageSearch base={base} pages={pages} open={searchOpen} onOpenChange={setSearchOpen} />
        </Suspense>
      )}
      {confirm && (
        <ConfirmModal
          title="Sign out?"
          description="You can sign in again with your Google account."
          confirmLabel="Sign out"
          pending={logout.isPending}
          error={logout.error?.message}
          onCancel={() => setConfirm(false)}
          onConfirm={() => logout.mutate()}
        />
      )}
    </div>
  );
}
const sections = ['Inputs & forms', 'Layout', 'Navigation', 'Feedback'];
function categoryPath(label: string, base: string) {
  return base + '/components?category=' + encodeURIComponent(label);
}
function Home({ preview = false }: { preview?: boolean }) {
  const base = preview ? '/preview' : '/dashboard';
  const { data } = useSession(!preview);
  const user = preview ? undefined : data?.user;
  const hour = new Date().getHours();
  const audit = useQuery({
    enabled: !preview,
    queryKey: preview ? ['preview', 'events'] : ['audit', user?.googleId, 'account', null],
    queryFn: ({ signal }) => api<{ events: AuditEvent[] }>('/audit?scope=account', { signal }),
  });
  const sessions = useQuery({
    enabled: !preview,
    queryKey: preview ? ['preview', 'sessions'] : ['sessions', user?.googleId],
    queryFn: ({ signal }) =>
      api<{ sessions: { current: boolean; authenticatedAt: string; idleExpiresAt: string }[] }>(
        '/auth/sessions',
        { signal },
      ),
  });
  return (
    <div className="home-view">
      <h1>Good {hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}</h1>
      <section>
        <h2>
          <Blocks />
          Component library
        </h2>
        <div className="shortcuts">
          {['All components', ...sections].map((label) => (
            <Link key={label} to={categoryPath(label, base)}>
              <FileText />
              <strong>{label}</strong>
              <span>
                <Library size={14} /> Library
              </span>
            </Link>
          ))}
        </div>
      </section>
      {preview ? (
        <section>
          <h2>
            <Activity />
            Workspace preview
          </h2>
          <div className="overview">
            <div>
              <Library size={28} />
              <h3>Explore the library</h3>
              <p>Try the components and copy their code into your project.</p>
              <Link to="/preview/components">
                Browse components <ArrowUpRight size={15} />
              </Link>
            </div>
            <div>
              <ShieldCheck size={28} />
              <h3>Account security</h3>
              <p>Sign in to see your recent activity and manage active sessions.</p>
              <Link to="/login">
                Sign in <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <>
          {' '}
          <section>
            <h2>
              <Activity />
              Recent activity
            </h2>
            <div className="overview">
              <div>
                <ShieldCheck size={28} />
                <h3>Security & audit</h3>
                <p>Review sign-ins and changes to your account.</p>
                <Link to="/dashboard/security">
                  View activity <ArrowUpRight size={15} />
                </Link>
              </div>
              <div>
                <Message error={audit.error} />
                {audit.isPending
                  ? 'Loading activity…'
                  : audit.data?.events.slice(0, 3).map((e) => (
                      <article key={e.id}>
                        <Clock3 size={16} />
                        <div>
                          {e.action.replaceAll(/[._]/g, ' ')}
                          <small>
                            {new Date(e.createdAt).toLocaleString()} · {e.outcome}
                          </small>
                        </div>
                      </article>
                    ))}
                {audit.data?.events.length === 0 && 'No activity yet.'}
              </div>
            </div>
          </section>
          <section>
            <h2>
              <Monitor />
              Active sessions
            </h2>
            <div className="session-overview">
              <Message error={sessions.error} />
              {sessions.isPending
                ? 'Loading sessions…'
                : sessions.data?.sessions.map((item, i) => (
                    <article key={i}>
                      <Monitor size={17} />
                      <div>
                        {item.current ? 'This device' : 'Other session'}
                        <small>Signed in {new Date(item.authenticatedAt).toLocaleString()}</small>
                      </div>
                    </article>
                  ))}
              {sessions.data?.sessions.length === 0 && 'No active sessions.'}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
function Workspace() {
  const location = useLocation();
  return (
    <Suspense fallback={<LoadingState>Opening your components…</LoadingState>}>
      <ComponentGallery key={location.search} />
    </Suspense>
  );
}
interface AuditEvent {
  id: string;
  action: string;
  outcome: string;
  evidence: string;
  createdAt: string;
  page?: string;
  reason?: string;
}
function Security() {
  const session = useSession();
  const client = useQueryClient();
  const [scope, setScope] = useState('account');
  const [cursor, setCursor] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const audit = useQuery({
    queryKey: ['audit', session.data?.user?.googleId, scope, cursor],
    queryFn: ({ signal }) =>
      api<{ events: AuditEvent[]; nextCursor: string | null; retentionDays: number }>(
        '/audit?scope=' + scope + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''),
        { signal },
      ),
  });
  const sessions = useQuery({
    queryKey: ['sessions', session.data?.user?.googleId],
    queryFn: ({ signal }) =>
      api<{ sessions: { current: boolean; authenticatedAt: string; idleExpiresAt: string }[] }>(
        '/auth/sessions',
        { signal },
      ),
  });
  const revoke = useMutation({
    mutationFn: () =>
      api('/auth/sessions/revoke-all', { method: 'POST', body: JSON.stringify({ confirm: true }) }),
    onSuccess: () => {
      endLocalSession(client);
      broadcastSession({ type: 'logout' });
    },
  });
  return (
    <div className="page-stack">
      <Card>
        <CardHeader>
          <CardTitle>Sessions</CardTitle>
          <CardDescription>
            Sessions expire after 10 minutes without activity, with an 8-hour maximum.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Message error={sessions.error} />
          <ul className="session-list">
            {sessions.data?.sessions.map((s, i) => (
              <li key={i}>
                <ShieldCheck size={20} />
                <div>
                  {s.current ? 'This session' : 'Another active session'}
                  <small>Signed in {new Date(s.authenticatedAt).toLocaleString()}</small>
                </div>
                <span className="badge">Active</span>
              </li>
            ))}
          </ul>
          <div className="security-actions">
            <Button variant="outline" asChild>
              <a href={apiEndpoint('/auth/reauth')}>Verify with Google</a>
            </Button>
            <Button variant="destructive" onClick={() => setConfirm(true)}>
              Sign out all sessions
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <div className="section-heading">
            <div>
              <CardTitle>Audit trail</CardTitle>
              <CardDescription>
                Account activity, security decisions, and session events.
              </CardDescription>
            </div>
            {session.data?.user?.role === 'admin' && (
              <Select
                value={scope}
                onValueChange={(v) => {
                  setScope(v);
                  setCursor(null);
                }}
              >
                <SelectTrigger aria-label="Audit scope" className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="account">My account</SelectItem>
                  <SelectItem value="anonymous">Sign-in attempts</SelectItem>
                  <SelectItem value="system">System events</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Message error={audit.error} />
          <ScrollArea className="h-96 audit-scroll">
            <div className="audit-list">
              {audit.isPending ? (
                <p role="status">Loading activity…</p>
              ) : audit.data?.events.length ? (
                audit.data.events.map((e) => (
                  <article key={e.id}>
                    <div>
                      <strong>{e.action.replaceAll('.', ' / ').replaceAll('_', ' ')}</strong>
                      <small>
                        {new Date(e.createdAt).toLocaleString()} ·{' '}
                        {e.evidence === 'client' ? 'Reported by browser' : 'Recorded by server'}
                      </small>
                    </div>
                    <span className="badge">{e.outcome}</span>
                  </article>
                ))
              ) : (
                <p className="muted">No activity in this view yet.</p>
              )}
            </div>
          </ScrollArea>
          <div className="audit-pagination">
            <small className="muted">Retention: {audit.data?.retentionDays || 180} days</small>
            <Button variant="outline" size="sm" disabled={!cursor} onClick={() => setCursor(null)}>
              Latest
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!audit.data?.nextCursor}
              onClick={() => setCursor(audit.data?.nextCursor || null)}
            >
              Older events
            </Button>
          </div>
        </CardContent>
      </Card>
      {confirm && (
        <ConfirmModal
          title="Sign out all sessions?"
          description="This includes your current session. Verify with Google again if your sign-in is more than five minutes old."
          destructive
          confirmLabel="Sign out all sessions"
          pending={revoke.isPending}
          onCancel={() => setConfirm(false)}
          onConfirm={() => revoke.mutate()}
          error={revoke.error?.message}
        >
          <Message
            error={
              revoke.error instanceof ApiError && revoke.error.status === 428 ? revoke.error : null
            }
          />
        </ConfirmModal>
      )}
    </div>
  );
}
interface Registration {
  id: string;
  name: string;
  email: string;
  status: string;
}
function Approvals() {
  const session = useSession();
  const client = useQueryClient();
  const [status, setStatus] = useState('pending');
  const [decision, setDecision] = useState<{ user: Registration; action: string } | null>(null);
  const allowed = session.data?.user?.role === 'admin';
  const requests = useQuery({
    queryKey: ['registrations', session.data?.user?.googleId, status],
    enabled: allowed,
    queryFn: ({ signal }) =>
      api<{ registrations: Registration[]; hasMore: boolean }>(
        '/admin/registrations?status=' + status,
        { signal },
      ),
  });
  const mutation = useMutation({
    mutationFn: () =>
      api('/admin/registrations/' + encodeURIComponent(decision!.user.id) + '/decision', {
        method: 'POST',
        body: JSON.stringify({ decision: decision!.action, confirm: true }),
      }),
    onSuccess: () => {
      setDecision(null);
      void client.invalidateQueries({ queryKey: ['registrations'] });
    },
  });
  if (!allowed) return <Navigate to="/dashboard" replace />;
  return (
    <Card>
      <CardHeader>
        <div className="section-heading">
          <div>
            <CardTitle>Access requests</CardTitle>
            <CardDescription>Approve registration or revoke a member’s access.</CardDescription>
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-40" aria-label="Registration status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {['pending', 'approved', 'rejected', 'revoked', 'all'].map((s) => (
                <SelectItem key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <Message error={requests.error} />
        <ScrollArea className="max-h-[60dvh]">
          <div className="registration-list">
            {requests.isPending ? (
              <p role="status">Loading requests…</p>
            ) : requests.data?.registrations.length ? (
              requests.data.registrations.map((u) => (
                <article key={u.id}>
                  <div>
                    <strong>{u.name}</strong>
                    <small>
                      {u.email} · {u.status}
                    </small>
                  </div>
                  <div className="security-actions">
                    {u.status === 'approved' ? (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          mutation.reset();
                          setDecision({ user: u, action: 'revoke' });
                        }}
                      >
                        Revoke
                      </Button>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          onClick={() => {
                            mutation.reset();
                            setDecision({ user: u, action: 'approve' });
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            mutation.reset();
                            setDecision({ user: u, action: 'reject' });
                          }}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <p className="muted">No {status === 'all' ? '' : status + ' '}registrations.</p>
            )}
            {requests.data?.hasMore && (
              <p className="muted">
                Showing the first 100 requests. Narrow the status filter to see more.
              </p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      {decision && (
        <ConfirmModal
          title={decision.action.charAt(0).toUpperCase() + decision.action.slice(1) + ' access?'}
          description={
            'Change access for ' +
            decision.user.email +
            '. Existing sessions for this member will end.'
          }
          confirmLabel="Confirm decision"
          destructive={decision.action !== 'approve'}
          pending={mutation.isPending}
          error={mutation.error?.message}
          onCancel={() => setDecision(null)}
          onConfirm={() => mutation.mutate()}
        >
          <Message
            error={
              mutation.error instanceof ApiError && mutation.error.status === 428
                ? mutation.error
                : null
            }
          />
        </ConfirmModal>
      )}
    </Card>
  );
}
export function NotFound() {
  return (
    <main className="state-page not-found">
      <div className="auth-theme-toggle">
        <ModeToggle />
      </div>
      <Brand />
      <span className="error-code">404</span>
      <h1>A little off the trail.</h1>
      <p>We couldn’t find that page. Let’s get you back.</p>
      <Button asChild>
        <Link to="/">
          <ArrowLeft size={17} />
          Back to home
        </Link>
      </Button>
    </main>
  );
}
export function App() {
  useEffect(() => {
    document.title = appConfig.name;
  }, []);
  return (
    <Routes>
      <Route path="/" element={<Navigate to={localPreview ? '/preview' : '/login'} replace />} />
      {localPreview && (
        <Route path="/preview" element={<Layout preview />}>
          <Route index element={<Home preview />} />
          <Route path="components" element={<Workspace />} />
        </Route>
      )}
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage register />} />
      <Route
        path="/components"
        element={
          localPreview ? (
            <Navigate to="/preview/components" replace />
          ) : (
            <Suspense fallback={<LoadingState fullPage>Opening your components…</LoadingState>}>
              <ComponentGallery standalone />
            </Suspense>
          )
        }
      />
      <Route path="/dashboard" element={<Protected />}>
        <Route index element={<Home />} />
        <Route path="components" element={<Workspace />} />
        <Route path="security" element={<Security />} />
        <Route path="approvals" element={<Approvals />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
