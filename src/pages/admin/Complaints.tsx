import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Badge, type Tone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Segmented } from '@/components/ui/tabs';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { useAction } from '@/app/queries';
import { roleLabel } from '@/app/nav';
import { get, patch } from '@/lib/api';
import { ago, dateTime, titleCase } from '@/lib/format';
import type { Complaint } from '@/lib/types';

type Status = Complaint['status'];
const STATUS: Record<Status, { label: string; tone: Tone }> = {
  open: { label: 'Open', tone: 'negative' }, in_progress: { label: 'Working on it', tone: 'warning' }, resolved: { label: 'Resolved', tone: 'positive' },
};
const KIND: Record<string, string> = { complaint: 'Complaint', report: 'Report', contact: 'Contact us', bug: 'App problem' };

export default function Complaints() {
  const [filter, setFilter] = useState<'unresolved' | Status | 'all'>('unresolved');
  const [open, setOpen] = useState<Complaint | null>(null);
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['admin', 'complaints'], queryFn: () => get<Complaint[]>('/admin/complaints') });
  const setStatus = useAction((v: { c: Complaint; status: Status }) => patch(`/admin/complaints/${v.c.id}`, { status: v.status }), {
    success: (_r, v) => `Marked as ${STATUS[v.status].label.toLowerCase()}.`, invalidate: [['admin', 'complaints'], ['admin', 'stats']],
  });
  const rows = useMemo(() => data?.filter((c) => (filter === 'all' ? true : filter === 'unresolved' ? c.status !== 'resolved' : c.status === filter)), [data, filter]);
  const count = (s: Status) => data?.filter((c) => c.status === s).length ?? 0;

  const columns = useMemo<Column<Complaint>[]>(() => [
    {
      key: 'subject', header: 'Message',
      cell: (c) => (
        <div className="min-w-0 max-w-md">
          <p className="truncate font-semibold">{c.subject || titleCase(c.issue) || 'No subject'}</p>
          <p className="truncate text-xs text-muted-foreground">{c.description}</p>
        </div>
      ),
    },
    { key: 'kind', header: 'Type', cell: (c) => <Badge tone="outline">{KIND[c.kind] ?? titleCase(c.kind)}</Badge>, hideBelow: 'md' },
    { key: 'from', header: 'From', sort: (c) => c.reporterName, cell: (c) => <div><p>{c.reporterName || '—'}</p><p className="text-xs text-muted-foreground">{roleLabel(c.reporterRole)}</p></div>, hideBelow: 'sm' },
    { key: 'when', header: 'When', sort: (c) => c.createdAt, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{ago(c.createdAt)}</span>, hideBelow: 'lg' },
    { key: 'status', header: 'Status', cell: (c) => <Badge tone={STATUS[c.status].tone} dot>{STATUS[c.status].label}</Badge> },
  ], []);

  return (
    <>
      <PageHeader title="Complaints and messages" icon="ReportProblem" description="Reports about jobs and people, and messages sent from Contact us." />
      <Card>
        <div className="border-b p-4">
          <Segmented label="Status" value={filter} onChange={setFilter} items={[
            { value: 'unresolved', label: 'Not resolved', count: count('open') + count('in_progress') },
            { value: 'open', label: 'Open', count: count('open') }, { value: 'in_progress', label: 'Working on it', count: count('in_progress') },
            { value: 'resolved', label: 'Resolved' }, { value: 'all', label: 'All' },
          ]} />
        </div>
        {isError ? <ErrorState error={error} onRetry={() => refetch()} /> : (
          <DataTable rows={rows} columns={columns} rowKey={(c) => c.id} loading={isLoading} onRowClick={setOpen}
            empty={<EmptyState icon="TaskAlt" title="Nothing here" text="No complaints with this status." />} />
        )}
      </Card>

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)} variant="side" title={open?.subject || titleCase(open?.issue) || 'Message'}
        description={open ? `${KIND[open.kind] ?? open.kind} · ${dateTime(open.createdAt)}` : undefined}
        footer={open && (['open', 'in_progress', 'resolved'] as Status[]).filter((s) => s !== open.status).map((s) => (
          <Button key={s} variant={s === 'resolved' ? 'default' : 'outline'} icon={s === 'resolved' ? 'TaskAlt' : s === 'open' ? 'Undo' : 'HourglassTop'}
            loading={setStatus.isPending && setStatus.variables?.status === s}
            onClick={() => setStatus.mutate({ c: open, status: s }, { onSuccess: () => setOpen({ ...open, status: s }) })}>
            {s === 'resolved' ? 'Mark resolved' : s === 'open' ? 'Reopen' : 'Working on it'}
          </Button>
        ))}>
        {open && (
          <div className="space-y-5">
            <Badge tone={STATUS[open.status].tone} dot>{STATUS[open.status].label}</Badge>
            <p className="whitespace-pre-line rounded-lg bg-muted/60 p-4 text-sm leading-relaxed">{open.description}</p>
            <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">From</dt><dd>{open.reporterName || '—'} ({roleLabel(open.reporterRole)})</dd>
              {open.reporterPhone && <><dt className="text-muted-foreground">Mobile</dt><dd><a className="text-primary hover:underline" href={`tel:${open.reporterPhone}`}>{open.reporterPhone}</a></dd></>}
              {open.reporterEmail && <><dt className="text-muted-foreground">Email</dt><dd><a className="text-primary hover:underline" href={`mailto:${open.reporterEmail}`}>{open.reporterEmail}</a></dd></>}
              {open.issue && <><dt className="text-muted-foreground">Topic</dt><dd>{titleCase(open.issue)}</dd></>}
              {open.targetType && <><dt className="text-muted-foreground">About</dt><dd>{titleCase(open.targetType)} <span className="font-mono text-xs text-muted-foreground">{open.targetId}</span></dd></>}
              {open.appVersion && <><dt className="text-muted-foreground">App version</dt><dd>{open.appVersion}</dd></>}
            </dl>
          </div>
        )}
      </Dialog>
    </>
  );
}
