import { Fragment, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Badge, type Tone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Segmented } from '@/components/ui/tabs';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { useToast } from '@/components/ui/toast';
import { useAction } from '@/app/queries';
import { roleLabel } from '@/app/nav';
import { get, patch } from '@/lib/api';
import { ago, dateTime, titleCase } from '@/lib/format';
import type { Role } from '@/lib/types';

type Status = 'open' | 'in_progress' | 'resolved';
interface Crash {
  id: string; issue: string; description: string; status: Status; createdAt: number; contactName: string; contactPhone: string; contactEmail: string;
  userId: string | null; userName: string | null; userRole: Role | null; errorType: string; errorText: string; screen: string; appVersion: string;
  device: Record<string, unknown> | null; ip: string;
}
const STATUS: Record<Status, { label: string; tone: Tone }> = { open: { label: 'Open', tone: 'negative' }, in_progress: { label: 'Looking', tone: 'warning' }, resolved: { label: 'Fixed', tone: 'positive' } };

export default function CrashReports() {
  const toast = useToast();
  const [status, setStatus] = useState<Status | 'all'>('open');
  const [open, setOpen] = useState<Crash | null>(null);
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['admin', 'crashes', status], queryFn: () => get<Crash[]>('/admin/crash-reports', { status: status === 'all' ? undefined : status }) });
  const update = useAction((v: { c: Crash; status: Status }) => patch(`/admin/crash-reports/${v.c.id}`, { status: v.status }), { success: 'Updated.', invalidate: [['admin', 'crashes']] });

  const columns = useMemo<Column<Crash>[]>(() => [
    { key: 'err', header: 'Error', cell: (c) => <div className="min-w-0 max-w-md"><p className="truncate font-mono text-xs font-semibold">{c.errorType || titleCase(c.issue) || 'Crash'}</p><p className="truncate text-xs text-muted-foreground">{c.description || c.errorText.split('\n')[0]}</p></div> },
    { key: 'screen', header: 'Screen', cell: (c) => c.screen || '—', hideBelow: 'md' },
    { key: 'app', header: 'App', sort: (c) => c.appVersion, cell: (c) => c.appVersion || '—', hideBelow: 'sm' },
    { key: 'who', header: 'Person', cell: (c) => c.userName || c.contactName || 'Not logged in', hideBelow: 'lg' },
    { key: 'when', header: 'When', sort: (c) => c.createdAt, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{ago(c.createdAt)}</span> },
    { key: 'status', header: 'Status', cell: (c) => <Badge tone={STATUS[c.status].tone} dot>{STATUS[c.status].label}</Badge>, hideBelow: 'sm' },
  ], []);

  const device = open?.device ? Object.entries(open.device).filter(([, v]) => v !== '' && v != null && typeof v !== 'object') : [];
  return (
    <>
      <PageHeader title="Crash reports" icon="BugReport" description="Sent from the app's 'Something went wrong' screen, with the error and phone details." />
      <Card>
        <div className="border-b p-4">
          <Segmented label="Status" value={status} onChange={setStatus} items={[{ value: 'open', label: 'Open' }, { value: 'in_progress', label: 'Looking' }, { value: 'resolved', label: 'Fixed' }, { value: 'all', label: 'All' }]} />
        </div>
        {isError ? <ErrorState error={error} onRetry={() => refetch()} /> : (
          <DataTable rows={data} columns={columns} rowKey={(c) => c.id} loading={isLoading} onRowClick={setOpen}
            empty={<EmptyState icon="TaskAlt" title="No crash reports" text="Good news: nothing with this status." />} />
        )}
      </Card>
      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)} variant="side" width="sm:max-w-2xl" title={open?.errorType || 'Crash report'}
        description={open ? `${dateTime(open.createdAt)} · App ${open.appVersion || '?'}` : undefined}
        footer={open && (
          <>
            <Button variant="ghost" icon="ContentCopy" onClick={() => navigator.clipboard.writeText(open.errorText).then(() => toast.success('Error copied.'))}>Copy error</Button>
            {(['open', 'in_progress', 'resolved'] as Status[]).filter((s) => s !== open.status).map((s) => (
              <Button key={s} variant={s === 'resolved' ? 'default' : 'outline'} onClick={() => update.mutate({ c: open, status: s }, { onSuccess: () => setOpen({ ...open, status: s }) })}>
                {s === 'resolved' ? 'Mark fixed' : s === 'open' ? 'Reopen' : 'Looking into it'}
              </Button>
            ))}
          </>
        )}>
        {open && (
          <div className="space-y-5">
            {open.description && <p className="rounded-lg bg-muted/60 p-4 text-sm">{open.description}</p>}
            <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">Person</dt><dd>{open.userName || open.contactName || 'Not logged in'}{open.userRole && ` (${roleLabel(open.userRole)})`}</dd>
              {open.contactPhone && <><dt className="text-muted-foreground">Mobile</dt><dd>{open.contactPhone}</dd></>}
              {open.contactEmail && <><dt className="text-muted-foreground">Email</dt><dd>{open.contactEmail}</dd></>}
              <dt className="text-muted-foreground">Screen</dt><dd>{open.screen || '—'}</dd>
              {device.map(([k, v]) => <Fragment key={k}><dt className="text-muted-foreground">{titleCase(k.replace(/([A-Z])/g, ' $1'))}</dt><dd className="break-words">{String(v)}</dd></Fragment>)}
            </dl>
            <div>
              <p className="mb-2 text-sm font-semibold">Error</p>
              <pre className="scrollbar-thin max-h-[420px] overflow-auto rounded-lg bg-[#0B1314] p-4 font-mono text-[11px] leading-relaxed text-[#B4F0EB]">{open.errorText || 'No details'}</pre>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
