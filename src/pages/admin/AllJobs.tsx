import { useMemo, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Confirm } from '@/components/ui/confirm';
import { Menu } from '@/components/ui/menu';
import { Segmented } from '@/components/ui/tabs';
import { SearchInput } from '@/components/search-input';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { JobDetails, JobStatusBadge } from '@/components/job-bits';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { del, get, patch } from '@/lib/api';
import { ago, num, salary } from '@/lib/format';
import type { Job } from '@/lib/types';

type Filter = 'active' | 'pending' | 'closed' | 'rejected' | 'all';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'active', label: 'Live' }, { value: 'pending', label: 'In review' }, { value: 'closed', label: 'Closed' },
  { value: 'rejected', label: 'Rejected' }, { value: 'all', label: 'All' },
];
const REFRESH = [['admin', 'jobs'], ['admin', 'stats']];

export default function AllJobs() {
  const [status, setStatus] = useState<Filter>('active');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Job | null>(null);
  const [confirm, setConfirm] = useState<{ job: Job; kind: 'close' | 'reopen' | 'delete' } | null>(null);
  const list = useQuery({
    queryKey: ['admin', 'jobs', 'list', status, q], queryFn: ({ signal }) => get<Job[]>('/admin/jobs', { status, q }, signal),
    placeholderData: keepPreviousData,
  });

  const setJobStatus = useAction((v: { job: Job; status: 'active' | 'closed' }) => patch(`/admin/jobs/${v.job.id}/status`, { status: v.status }), {
    success: (_r, v) => (v.status === 'active' ? `"${v.job.title}" is live again.` : `"${v.job.title}" was closed.`), invalidate: REFRESH,
  });
  const remove = useAction((job: Job) => del(`/admin/jobs/${job.id}`), { success: (_r, j) => `"${j.title}" was removed.`, invalidate: REFRESH });

  const columns = useMemo<Column<Job>[]>(() => [
    {
      key: 'title', header: 'Job', sort: (j) => j.title.toLowerCase(),
      cell: (j) => (
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold">{j.title}{j.isUrgent && <Icon name="LocalFireDepartment" size={16} className="text-negative" label="Urgent" />}</p>
          <p className="text-xs text-muted-foreground">{j.company.name}</p>
        </div>
      ),
    },
    { key: 'city', header: 'City', sort: (j) => j.city, cell: (j) => j.city, hideBelow: 'md' },
    { key: 'salary', header: 'Salary', sort: (j) => j.salaryMax ?? j.salaryMin ?? 0, cell: (j) => <span className="whitespace-nowrap">{salary(j.salaryMin, j.salaryMax, j.salaryPeriod)}</span>, hideBelow: 'lg' },
    { key: 'apps', header: 'Applicants', sort: (j) => j.applicantCount, cell: (j) => <span className="tabular-nums">{num(j.applicantCount)}</span>, className: 'text-right', hideBelow: 'sm' },
    { key: 'status', header: 'Status', cell: (j) => <JobStatusBadge status={j.status} /> },
    { key: 'posted', header: 'Posted', sort: (j) => j.postedAt, cell: (j) => <span className="whitespace-nowrap text-muted-foreground">{ago(j.postedAt)}</span>, hideBelow: 'md' },
  ], []);

  const menu = (j: Job) => (
    <Menu items={[
      { label: 'View details', icon: 'Visibility', onSelect: () => setOpen(j) },
      { label: 'Close job', icon: 'WorkOff', onSelect: () => setConfirm({ job: j, kind: 'close' }), hidden: j.status !== 'active' },
      { label: 'Put back live', icon: 'Undo', onSelect: () => setConfirm({ job: j, kind: 'reopen' }), hidden: j.status !== 'closed' },
      { label: 'Remove job', icon: 'Delete', danger: true, onSelect: () => setConfirm({ job: j, kind: 'delete' }) },
    ]} />
  );

  const c = confirm;
  return (
    <>
      <PageHeader title="All jobs" icon="Work" description="Search every job on Shram Setu. Close, reopen or remove jobs." />
      <Card>
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented label="Job status" items={FILTERS} value={status} onChange={setStatus} />
          <SearchInput value={q} onChange={setQ} placeholder="Search title, company or city" className="lg:w-80" />
        </div>
        {list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} /> : (
          <DataTable rows={list.data} columns={columns} rowKey={(j) => j.id} loading={list.isLoading} onRowClick={setOpen} actions={menu}
            empty={<EmptyState icon="WorkOff" title="No jobs found" text={q ? 'Try a different search.' : 'There are no jobs with this status.'} />} />
        )}
      </Card>

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)} variant="side" title={open?.title ?? ''} description={open?.company.name}
        footer={open && (
          <>
            <Button variant="danger-ghost" icon="Delete" onClick={() => setConfirm({ job: open, kind: 'delete' })}>Remove</Button>
            {open.status === 'active' && <Button variant="outline" icon="WorkOff" onClick={() => setConfirm({ job: open, kind: 'close' })}>Close job</Button>}
            {open.status === 'closed' && <Button icon="Undo" onClick={() => setConfirm({ job: open, kind: 'reopen' })}>Put back live</Button>}
          </>
        )}>
        {open && <JobDetails job={open} />}
      </Dialog>

      <Confirm open={Boolean(c)} onOpenChange={(o) => !o && setConfirm(null)}
        tone={c?.kind === 'reopen' ? 'default' : 'danger'} icon={c?.kind === 'delete' ? 'Delete' : c?.kind === 'close' ? 'WorkOff' : 'Undo'}
        title={c?.kind === 'delete' ? `Remove "${c.job.title}"?` : c?.kind === 'close' ? `Close "${c?.job.title}"?` : `Put "${c?.job.title}" back live?`}
        body={c?.kind === 'delete' ? 'The job and all its applications are deleted for good. The employer is notified.'
          : c?.kind === 'close' ? 'Workers will no longer see it. The employer is notified.' : 'Workers will see it again. The employer is notified.'}
        confirmLabel={c?.kind === 'delete' ? 'Remove job' : c?.kind === 'close' ? 'Close job' : 'Put back live'}
        onConfirm={async () => {
          if (!c) return;
          if (c.kind === 'delete') await remove.mutateAsync(c.job);
          else await setJobStatus.mutateAsync({ job: c.job, status: c.kind === 'close' ? 'closed' : 'active' });
          setOpen(null);
        }} />
    </>
  );
}
