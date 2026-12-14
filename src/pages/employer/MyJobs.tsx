import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
import { get, patch } from '@/lib/api';
import { ago, num, salary } from '@/lib/format';
import type { Job, JobStatus } from '@/lib/types';

export default function MyJobs() {
  const nav = useNavigate();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['me', 'jobs'], queryFn: () => get<Job[]>('/companies/me/jobs') });
  const [filter, setFilter] = useState<JobStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Job | null>(null);
  const [closing, setClosing] = useState<Job | null>(null);
  const close = useAction((j: Job) => patch(`/companies/me/jobs/${j.id}/close`), { success: (_r, j) => `"${j.title}" is closed. Workers no longer see it.`, invalidate: [['me']] });

  const count = (s: JobStatus) => data?.filter((j) => j.status === s).length ?? 0;
  const rows = useMemo(() => data?.filter((j) => (filter === 'all' || j.status === filter) && (!q || `${j.title} ${j.city} ${j.branchName ?? ''}`.toLowerCase().includes(q.toLowerCase()))), [data, filter, q]);
  const columns = useMemo<Column<Job>[]>(() => [
    { key: 'title', header: 'Job', sort: (j) => j.title.toLowerCase(), cell: (j) => <div><p className="font-semibold">{j.title}</p><p className="text-xs text-muted-foreground">{j.branchName ?? j.city}</p></div> },
    { key: 'salary', header: 'Salary', hideBelow: 'lg', cell: (j) => <span className="whitespace-nowrap">{salary(j.salaryMin, j.salaryMax, j.salaryPeriod)}</span> },
    { key: 'apps', header: 'Applicants', sort: (j) => j.applicantCount, className: 'text-right', cell: (j) => (
      <Link to={`/applicants?job=${j.id}`} onClick={(e) => e.stopPropagation()} className="font-semibold tabular-nums text-primary hover:underline">{num(j.applicantCount)}</Link>
    ) },
    { key: 'status', header: 'Status', cell: (j) => <JobStatusBadge status={j.status} /> },
    { key: 'posted', header: 'Posted', sort: (j) => j.postedAt, hideBelow: 'md', cell: (j) => <span className="whitespace-nowrap text-muted-foreground">{ago(j.postedAt)}</span> },
  ], []);

  return (
    <>
      <PageHeader title="My jobs" icon="Work" description="Edit a job to change it; changes go to our team for a quick check."
        actions={<Button asChild><Link to="/jobs/new"><Icon name="PostAdd" size={18} />Post a job</Link></Button>} />
      <Card>
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented label="Status" value={filter} onChange={setFilter} items={[
            { value: 'all', label: 'All', count: data?.length }, { value: 'active', label: 'Live', count: count('active') },
            { value: 'pending', label: 'In review', count: count('pending') }, { value: 'closed', label: 'Closed' }, { value: 'rejected', label: 'Rejected', count: count('rejected') || undefined },
          ]} />
          <SearchInput value={q} onChange={setQ} placeholder="Search your jobs" className="lg:w-72" />
        </div>
        {isError ? <ErrorState error={error} onRetry={() => refetch()} /> : (
          <DataTable rows={rows} columns={columns} rowKey={(j) => j.id} loading={isLoading} onRowClick={setOpen}
            empty={<EmptyState icon="PostAdd" title={data?.length ? 'No jobs here' : 'No jobs yet'} text={data?.length ? 'Try another filter.' : 'Post a job to start getting applicants.'}
              action={!data?.length && <Button asChild><Link to="/jobs/new">Post a job</Link></Button>} />}
            actions={(j) => <Menu items={[
              { label: 'See applicants', icon: 'HowToReg', onSelect: () => nav(`/applicants?job=${j.id}`) },
              { label: 'Edit', icon: 'Edit', onSelect: () => nav(`/jobs/${j.id}/edit`) },
              { label: 'Post a similar job', icon: 'ContentCopy', onSelect: () => nav(`/jobs/new?copy=${j.id}`) },
              { label: 'Close job', icon: 'WorkOff', danger: true, onSelect: () => setClosing(j), hidden: j.status === 'closed' },
            ]} />} />
        )}
      </Card>

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)} variant="side" title={open?.title ?? ''} description={open?.branchName ?? undefined}
        footer={open && <>
          {open.status !== 'closed' && <Button variant="danger-ghost" icon="WorkOff" onClick={() => setClosing(open)}>Close</Button>}
          <Button variant="outline" icon="Edit" onClick={() => nav(`/jobs/${open.id}/edit`)}>Edit</Button>
          <Button icon="HowToReg" onClick={() => nav(`/applicants?job=${open.id}`)}>Applicants ({open.applicantCount})</Button>
        </>}>
        {open && <JobDetails job={open} />}
      </Dialog>
      <Confirm open={Boolean(closing)} onOpenChange={(o) => !o && setClosing(null)} tone="danger" icon="WorkOff" title={`Close "${closing?.title}"?`}
        body="Workers will not see it and cannot apply. People who already applied stay in your list." confirmLabel="Close job"
        onConfirm={() => closing && close.mutateAsync(closing).then(() => setOpen(null))} />
    </>
  );
}
