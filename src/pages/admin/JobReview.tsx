import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog } from '@/components/ui/dialog';
import { Confirm } from '@/components/ui/confirm';
import { EmptyState, ErrorState } from '@/components/states';
import { JobDetails } from '@/components/job-bits';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { get, patch } from '@/lib/api';
import { ago, salary } from '@/lib/format';
import type { Job } from '@/lib/types';
import { cn } from '@/lib/utils';

const KEY = ['admin', 'jobs', 'pending'];
const REFRESH = [KEY, ['admin', 'stats'], ['admin', 'jobs', 'list']];

export default function JobReview() {
  const [params, setParams] = useSearchParams();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: KEY, queryFn: () => get<Job[]>('/admin/jobs/pending') });
  const selectedId = params.get('job');
  const selected = data?.find((j) => j.id === selectedId) ?? null;
  const [rejecting, setRejecting] = useState<Job | null>(null);
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches);

  useEffect(() => {
    const m = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  // On wide screens, open the first job so the right side is never empty.
  useEffect(() => {
    if (wide && data?.length && !selected) setParams({ job: data[0].id }, { replace: true });
  }, [wide, data, selected, setParams]);

  const select = (id: string | null) => setParams(id ? { job: id } : {}, { replace: true });
  const next = (id: string) => {
    const i = data?.findIndex((j) => j.id === id) ?? -1;
    const n = data?.[i + 1] ?? data?.[i - 1];
    select(n && n.id !== id ? n.id : null);
  };

  const approve = useAction((j: Job) => patch(`/admin/jobs/${j.id}/approval`, { approve: true }), {
    success: (_r, j) => `"${j.title}" is now live.`, invalidate: REFRESH,
  });
  const reject = useAction(({ job, reason }: { job: Job; reason: string }) => patch(`/admin/jobs/${job.id}/approval`, { approve: false, reason }), {
    success: (_r, v) => `"${v.job.title}" was rejected. The employer was told why.`, invalidate: REFRESH,
  });

  const actions = (j: Job) => (
    <>
      <Button variant="danger-ghost" icon="Block" onClick={() => setRejecting(j)}>Reject</Button>
      <Button icon="TaskAlt" loading={approve.isPending && approve.variables?.id === j.id}
        onClick={() => approve.mutate(j, { onSuccess: () => next(j.id) })}>Approve and publish</Button>
    </>
  );

  return (
    <>
      <PageHeader title="Jobs to review" icon="FactCheck"
        description={data ? `${data.length} job${data.length === 1 ? '' : 's'} waiting. Check the details, then approve or reject.` : 'New jobs go live only after approval.'} />

      {isError ? <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>
        : !isLoading && !data?.length ? <Card><EmptyState icon="TaskAlt" title="All caught up" text="There are no jobs waiting for review." /></Card>
        : (
          <div className="grid gap-5 lg:grid-cols-[minmax(300px,380px)_1fr]">
            <Card className="overflow-hidden">
              <ul className="scrollbar-thin max-h-[calc(100vh-220px)] divide-y overflow-y-auto" aria-label="Jobs waiting">
                {isLoading ? Array.from({ length: 6 }, (_, i) => <li key={i} className="p-4"><Skeleton className="h-12" /></li>)
                  : data!.map((j) => (
                    <li key={j.id}>
                      <button type="button" onClick={() => select(j.id)} aria-current={j.id === selectedId}
                        className={cn('flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent/60',
                          j.id === selectedId && 'bg-primary-soft/60 shadow-[inset_3px_0_0_hsl(var(--primary))]')}>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{j.title}</p>
                          <p className="truncate text-sm text-muted-foreground">{j.company.name}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Icon name="LocationOn" size={14} />{j.city} · {ago(j.postedAt)}</p>
                        </div>
                        {j.isUrgent && <Icon name="LocalFireDepartment" size={18} className="text-negative" label="Urgent" />}
                      </button>
                    </li>
                  ))}
              </ul>
            </Card>

            {wide && (
              <Card className="flex min-h-[420px] flex-col">
                {selected ? (
                  <>
                    <div className="border-b px-6 py-5">
                      <h2 className="text-xl font-bold">{selected.title}</h2>
                      <p className="mt-0.5 text-sm text-muted-foreground">{selected.company.name} · {salary(selected.salaryMin, selected.salaryMax, selected.salaryPeriod)}</p>
                    </div>
                    <div className="flex-1 px-6 py-5"><JobDetails job={selected} /></div>
                    <div className="sticky bottom-0 flex justify-end gap-2 rounded-b-xl border-t bg-card/95 px-6 py-3.5 backdrop-blur">{actions(selected)}</div>
                  </>
                ) : <div className="p-6"><Skeleton className="h-64" /></div>}
              </Card>
            )}
          </div>
        )}

      {!wide && (
        <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && select(null)} variant="side" title={selected?.title ?? ''}
          description={selected?.company.name} footer={selected && actions(selected)}>
          {selected && <JobDetails job={selected} />}
        </Dialog>
      )}

      <Confirm open={Boolean(rejecting)} onOpenChange={(o) => !o && setRejecting(null)} tone="danger" icon="Block"
        title={`Reject "${rejecting?.title ?? ''}"?`} body="The job will not go live. The employer gets a notification with your reason and can fix the job."
        reasonLabel="Reason" confirmLabel="Reject job"
        onConfirm={(reason) => rejecting && reject.mutateAsync({ job: rejecting, reason }).then(() => next(rejecting.id))} />
    </>
  );
}
