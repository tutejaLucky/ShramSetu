import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useIsFetching, useQuery } from '@tanstack/react-query';
import { useAuth } from './auth';
import { roleLabel, type NavItem } from './nav';
import { Icon } from '@/components/icons';
import { Avatar } from '@/components/ui/avatar';
import { Menu } from '@/components/ui/menu';
import { Confirm } from '@/components/ui/confirm';
import { TopProgress } from '@/components/states';
import { PageSkeleton } from './PageSkeleton';
import { get } from '@/lib/api';
import type { AdminStats } from '@/lib/types';
import { useVisibleNav } from './useVisibleNav';
import { ModuleSearch } from './ModuleSearch';
import { ProfilePrompt } from './ProfilePrompt';
import { HUE } from '@/lib/palette';
import { cn } from '@/lib/utils';

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <img src="/brand-art-96.png" alt="" width="40" height="40" className="rounded-xl border bg-white" />
      <div className="leading-tight">
        <p className="text-[15px] font-bold tracking-tight">Shram Setu</p>
        <p className="text-[11px] font-medium text-muted-foreground">श्रम सेतु · Panel</p>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { role, groups } = useVisibleNav();
  // Counts for the badges next to admin menu items (shared with the dashboard's query).
  const { data: stats } = useQuery({
    queryKey: ['admin', 'stats'], queryFn: () => get<AdminStats>('/admin/stats'),
    enabled: role === 'admin', refetchInterval: 60_000,
  });
  const badge = (b: NavItem['badge']) =>
    !b || !stats ? 0 : b === 'pendingJobs' ? stats.pendingJobApprovals : b === 'pendingVerifications' ? stats.pendingVerifications : stats.openComplaints;

  return (
    <nav aria-label="Main" className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-3 pb-6 pt-2">
      {groups.map((g, i) => (
        <div key={g.title ?? i}>
          {g.title && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const n = badge(it.badge);
              return (
                <li key={it.to}>
                  <NavLink to={it.to} end onClick={onNavigate}
                    className={({ isActive }) => cn('group flex items-center gap-3 rounded-full py-1.5 pl-2 pr-3 text-sm font-medium transition-colors',
                      isActive ? 'bg-primary-soft text-accent-foreground' : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground')}>
                    {({ isActive }) => (
                      <>
                        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors', isActive ? HUE[g.hue].tile : HUE[g.hue].soft)}><Icon name={it.icon} size={17} /></span>
                        <span className="flex-1 truncate">{it.label}</span>
                        {n > 0 && <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-bold tabular-nums text-warning">{n > 99 ? '99+' : n}</span>}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const fetching = useIsFetching();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="min-h-screen lg:pl-64">
      <TopProgress active={fetching > 0} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:bg-card focus:px-4 focus:py-2">Skip to content</a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card lg:flex">
        <div className="flex h-16 items-center px-3"><Brand /></div>
        <Sidebar />
        <img src="/mscorpres-logo.svg" alt="MsCorpres Automation" className="mx-auto mb-4 h-3.5 opacity-60" />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-brand-deep/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-in slide-in-from-left flex-col bg-card shadow-2xl">
            <div className="flex h-16 items-center justify-between px-3">
              <Brand />
              <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-accent" aria-label="Close menu"><Icon name="Close" /></button>
            </div>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/85 px-4 backdrop-blur-md sm:px-6">
        <button onClick={() => setOpen(true)} className="-ml-1 rounded-full p-2 hover:bg-accent lg:hidden" aria-label="Open menu"><Icon name="Menu" /></button>
        <div className="flex items-center gap-2 lg:hidden"><img src="/brand-art-96.png" alt="" width="32" height="32" className="rounded-lg border bg-white" /><span className="font-bold">Shram Setu</span></div>
        <div className="flex flex-1 justify-end sm:justify-center"><ModuleSearch /></div>
        <Menu label="Account" items={[
          { label: 'My profile', icon: 'ManageAccounts', onSelect: () => navigate('/profile') },
          { label: 'Sign out', icon: 'Logout', onSelect: () => setConfirmOut(true), danger: true }]}
          trigger={
            <button className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 hover:bg-accent" aria-label="Account menu">
              <Avatar name={user?.name || user?.email} src={user?.photoUrl} size={34} />
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-[180px] truncate text-sm font-semibold">{user?.name || user?.email || user?.phone}</span>
                <span className="block text-xs text-muted-foreground">{user && roleLabel(user.role)}</span>
              </span>
              <Icon name="ExpandMore" size={18} className="text-muted-foreground" />
            </button>
          } />
      </header>

      <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </main>

      <Confirm open={confirmOut} onOpenChange={setConfirmOut} title="Sign out?" body="You will need to log in again to use the panel."
        confirmLabel="Sign out" icon="Logout" onConfirm={signOut} />
      <ProfilePrompt key={user?.id} />
    </div>
  );
}
