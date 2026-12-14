import { useMemo, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Dialog } from '@/components/ui/dialog';
import { Confirm } from '@/components/ui/confirm';
import { Menu } from '@/components/ui/menu';
import { Segmented } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip } from '@/components/ui/tooltip';
import { SearchInput } from '@/components/search-input';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { roleLabel } from '@/app/nav';
import { get, patch } from '@/lib/api';
import { ago, dateOnly, dateTime } from '@/lib/format';
import type { AdminUser, Role } from '@/lib/types';

type RoleFilter = 'all' | Role;
interface Device {
  id: string; deviceName: string; manufacturer: string; model: string; osVersion: string; appVersion: string; versionCode: number;
  buildType: string; installer: string; signingSha256: string; genuine: boolean | null; ip: string; firstSeen: number; lastSeen: number;
}

function Devices({ user }: { user: AdminUser }) {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['admin', 'devices', user.id], queryFn: () => get<Device[]>(`/admin/devices/${user.id}`) });
  if (isLoading) return <div className="space-y-3">{Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-36" />)}</div>;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data?.length) return <EmptyState icon="PhoneAndroid" title="No devices yet" text="The app reports the phone the next time this person opens it." />;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.id} className="rounded-lg border p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon name="Smartphone" /></span>
              <div><p className="font-semibold">{[d.manufacturer, d.model].filter(Boolean).join(' ') || d.deviceName || 'Phone'}</p>
                <p className="text-xs text-muted-foreground">Android {d.osVersion} · App {d.appVersion} ({d.versionCode})</p></div>
            </div>
            {d.genuine === false ? <Badge tone="negative">Changed app</Badge> : d.genuine ? <Badge tone="positive">Genuine</Badge> : <Badge>Unknown</Badge>}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            <dt className="text-muted-foreground">Installed from</dt><dd>{d.installer === 'com.android.vending' ? 'Play Store' : d.installer || 'Unknown'}</dd>
            <dt className="text-muted-foreground">Build</dt><dd>{d.buildType}</dd>
            <dt className="text-muted-foreground">First seen</dt><dd>{dateTime(d.firstSeen)}</dd>
            <dt className="text-muted-foreground">Last seen</dt><dd>{dateTime(d.lastSeen)}</dd>
            <dt className="text-muted-foreground">IP</dt><dd>{d.ip || '—'}</dd>
          </dl>
          {d.signingSha256 && <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">{d.signingSha256}</p>}
        </li>
      ))}
    </ul>
  );
}

export default function Users() {
  const [role, setRole] = useState<RoleFilter>('all');
  const [q, setQ] = useState('');
  const [devicesOf, setDevicesOf] = useState<AdminUser | null>(null);
  const [blocking, setBlocking] = useState<AdminUser | null>(null);
  const list = useQuery({
    queryKey: ['admin', 'users', role, q], queryFn: ({ signal }) => get<AdminUser[]>('/admin/users', { role: role === 'all' ? undefined : role, q }, signal),
    placeholderData: keepPreviousData,
  });
  const block = useAction((u: AdminUser) => patch(`/admin/users/${u.id}/block`, { blocked: !u.isBlocked }), {
    success: (_r, u) => (u.isBlocked ? `${u.name || 'User'} can log in again.` : `${u.name || 'User'} is blocked and signed out.`),
    invalidate: [['admin', 'users'], ['admin', 'workers']],
  });

  const columns = useMemo<Column<AdminUser>[]>(() => [
    {
      key: 'name', header: 'Person', sort: (u) => (u.name || '').toLowerCase(),
      cell: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.name || u.email || u.phone} size={36} />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 font-semibold">{u.name || '—'}
              {u.isVerified && <Icon name="VerifiedUser" size={15} className="text-primary" label="Verified" />}
              {u.isBlocked && <Badge tone="negative">Blocked</Badge>}</p>
            <p className="truncate text-xs text-muted-foreground">{u.email || u.phone || '—'}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', sort: (u) => u.role, cell: (u) => <Badge tone={u.role === 'admin' ? 'primary' : 'outline'}>{roleLabel(u.role)}</Badge> },
    {
      key: 'app', header: 'App', hideBelow: 'md', sort: (u) => u.appVersion || '',
      cell: (u) => (
        <span className="flex items-center gap-1.5 whitespace-nowrap">{u.appVersion || '—'}
          {u.modifiedApp && <Tooltip text="This person's phone runs an app signed with a key that is not on the genuine list."><span><Badge tone="negative">Changed app</Badge></span></Tooltip>}</span>
      ),
    },
    { key: 'active', header: 'Last active', hideBelow: 'lg', sort: (u) => u.lastActiveAt ?? 0, cell: (u) => <span className="whitespace-nowrap text-muted-foreground">{u.lastActiveAt ? ago(u.lastActiveAt) : '—'}</span> },
    { key: 'joined', header: 'Joined', hideBelow: 'lg', sort: (u) => u.createdAt, cell: (u) => <span className="whitespace-nowrap text-muted-foreground">{dateOnly(u.createdAt)}</span> },
  ], []);

  return (
    <>
      <PageHeader title="All users" icon="Groups" description="Everyone with a Shram Setu account. Block people who misuse the app." />
      <Card>
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented label="Role" value={role} onChange={setRole}
            items={[{ value: 'all', label: 'All' }, { value: 'worker', label: 'Workers' }, { value: 'company', label: 'Employers' }, { value: 'admin', label: 'Admins' }]} />
          <SearchInput value={q} onChange={setQ} placeholder="Search name, email or mobile" className="lg:w-80" />
        </div>
        {list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} /> : (
          <DataTable rows={list.data} columns={columns} rowKey={(u) => u.id} loading={list.isLoading} onRowClick={setDevicesOf}
            empty={<EmptyState icon="Groups" title="No users found" text="Try a different search." />}
            actions={(u) => (
              <Menu items={[
                { label: 'Phones and app', icon: 'PhoneAndroid', onSelect: () => setDevicesOf(u) },
                { label: u.isBlocked ? 'Unblock' : 'Block', icon: u.isBlocked ? 'LockOpen' : 'Block', danger: !u.isBlocked, onSelect: () => setBlocking(u), hidden: u.role === 'admin' },
              ]} />
            )} />
        )}
      </Card>

      <Dialog open={Boolean(devicesOf)} onOpenChange={(o) => !o && setDevicesOf(null)} variant="side" title={devicesOf?.name || 'User'}
        description={devicesOf ? `${roleLabel(devicesOf.role)} · ${devicesOf.email || devicesOf.phone || ''}` : undefined}>
        {devicesOf && <Devices user={devicesOf} />}
      </Dialog>

      <Confirm open={Boolean(blocking)} onOpenChange={(o) => !o && setBlocking(null)} tone={blocking?.isBlocked ? 'default' : 'danger'}
        icon={blocking?.isBlocked ? 'LockOpen' : 'Block'}
        title={blocking?.isBlocked ? `Unblock ${blocking?.name || 'this user'}?` : `Block ${blocking?.name || 'this user'}?`}
        body={blocking?.isBlocked ? 'They will be able to log in again.' : 'They are signed out on every phone and cannot log in until you unblock them.'}
        confirmLabel={blocking?.isBlocked ? 'Unblock' : 'Block'} onConfirm={() => blocking && block.mutateAsync(blocking)} />
    </>
  );
}
