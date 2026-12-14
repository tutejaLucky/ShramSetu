import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Dialog } from '@/components/ui/dialog';
import { Confirm } from '@/components/ui/confirm';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Segmented } from '@/components/ui/tabs';
import { SearchInput } from '@/components/search-input';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { AppStatusBadge } from '@/components/job-bits';
import { WorkerProfileView } from '@/components/worker-profile';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { get, patch, post } from '@/lib/api';
import { ago } from '@/lib/format';
import type { Applicant, ApplicationStatus, Job } from '@/lib/types';

type Filter = 'all' | Exclude<ApplicationStatus, 'withdrawn'>;
type Mode = 'in_person' | 'phone' | 'video';
const REFRESH = [['me']];

/** Local date-time for <input type="datetime-local">, rounded to the next half hour, tomorrow at 11 by default. */
function defaultSlot() {
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(11, 0, 0, 0);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function Applicants() {
  const [params, setParams] = useSearchParams();
  const jobId = params.get('job') ?? '';
  const [status, setStatus] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const jobs = useQuery({ queryKey: ['me', 'jobs'], queryFn: () => get<Job[]>('/companies/me/jobs') });
  const list = useQuery({
    queryKey: ['me', 'applicants', jobId, status, q],
    queryFn: ({ signal }) => get<Applicant[]>('/companies/me/applicants', { jobId, status: status === 'all' ? undefined : status, q }, signal),
    placeholderData: keepPreviousData,
  });
  const [open, setOpen] = useState<Applicant | null>(null);
  const [rejecting, setRejecting] = useState<Applicant | null>(null);
  const [interview, setInterview] = useState<Applicant | null>(null);
  const [slot, setSlot] = useState({ when: defaultSlot(), mode: 'in_person' as Mode, place: '', notes: '' });

  // Opened from the dashboard with ?open=<application id>
  useEffect(() => {
    const id = params.get('open');
    if (id && list.data) { const a = list.data.find((x) => x.id === id); if (a) setOpen(a); }
  }, [params, list.data]);

  const setAppStatus = useAction((v: { a: Applicant; status: 'under_review' | 'shortlisted' | 'selected' | 'rejected' }) => patch(`/applications/${v.a.id}/status`, { status: v.status }), {
    success: (_r, v) => ({ under_review: 'Moved to under review.', shortlisted: `${v.a.worker.name} is shortlisted. You can now see their contact details.`, selected: `${v.a.worker.name} is selected. They have been told.`, rejected: 'Marked as not selected. They have been told.' }[v.status]),
    invalidate: REFRESH,
  });
  const schedule = useAction((v: { a: Applicant }) => post(`/applications/${v.a.id}/interview`, {
    scheduledAt: new Date(slot.when).getTime(), mode: slot.mode, locationOrLink: slot.place.trim(), notes: slot.notes.trim() || null,
  }), { success: 'Interview set. The worker gets a notification with the details.', invalidate: REFRESH });

  const act = (a: Applicant, s: 'under_review' | 'shortlisted' | 'selected' | 'rejected') =>
    setAppStatus.mutate({ a, status: s }, { onSuccess: () => setOpen((o) => (o && o.id === a.id ? { ...o, status: s } : o)) });

  const columns = useMemo<Column<Applicant>[]>(() => [
    {
      key: 'name', header: 'Applicant', sort: (a) => a.worker.name.toLowerCase(),
      cell: (a) => (
        <div className="flex items-center gap-3">
          <Avatar name={a.worker.name} src={a.worker.photoUrl} size={40} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-semibold">{a.worker.name}{a.worker.isVerified && <Icon name="VerifiedUser" size={15} className="text-primary" label="ID verified" />}</p>
            <p className="truncate text-xs text-muted-foreground">{[a.worker.city, a.worker.experienceYears ? `${a.worker.experienceYears} yrs exp` : 'Fresher'].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      ),
    },
    { key: 'job', header: 'Job', hideBelow: 'md', cell: (a) => a.jobTitle },
    { key: 'skills', header: 'Skills', hideBelow: 'lg', cell: (a) => <div className="flex max-w-[220px] flex-wrap gap-1">{a.worker.skills.slice(0, 3).map((s) => <Badge key={s} tone="outline">{s}</Badge>)}</div> },
    { key: 'when', header: 'Applied', sort: (a) => a.appliedAt, hideBelow: 'sm', cell: (a) => <span className="whitespace-nowrap text-muted-foreground">{ago(a.appliedAt)}</span> },
    { key: 'status', header: 'Status', cell: (a) => <AppStatusBadge status={a.status} /> },
  ], []);

  const final = (a: Applicant) => a.status === 'selected' || a.status === 'rejected';
  return (
    <>
      <PageHeader title="Applicants" icon="HowToReg" description="Shortlist people to see their contact details, then set up an interview." />
      <Card>
        <div className="space-y-3 border-b p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Select value={jobId} onChange={(e) => setParams(e.target.value ? { job: e.target.value } : {})} aria-label="Job" className="sm:w-72">
              <option value="">All jobs</option>{jobs.data?.map((j) => <option key={j.id} value={j.id}>{j.title}{j.branchName ? ` · ${j.branchName}` : ''}</option>)}
            </Select>
            <SearchInput value={q} onChange={setQ} placeholder="Search name or skill" className="sm:w-72" />
          </div>
          <Segmented label="Status" value={status} onChange={setStatus} items={[
            { value: 'all', label: 'All' }, { value: 'applied', label: 'New' }, { value: 'under_review', label: 'Under review' }, { value: 'shortlisted', label: 'Shortlisted' },
            { value: 'interview_scheduled', label: 'Interview' }, { value: 'selected', label: 'Selected' }, { value: 'rejected', label: 'Not selected' },
          ]} />
        </div>
        {list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} /> : (
          <DataTable rows={list.data} columns={columns} rowKey={(a) => a.id} loading={list.isLoading} onRowClick={setOpen}
            empty={<EmptyState icon="HowToReg" title="No applicants here" text={jobId || status !== 'all' || q ? 'Try other filters.' : 'When workers apply to your jobs, they show up here.'} />} />
        )}
      </Card>

      <Dialog open={Boolean(open)} onOpenChange={(o) => { if (!o) { setOpen(null); if (params.get('open')) setParams(jobId ? { job: jobId } : {}); } }} variant="side" width="sm:max-w-2xl"
        title={open?.worker.name ?? ''} description={open ? `Applied for ${open.jobTitle} · ${ago(open.appliedAt)}` : undefined}
        footer={open && !final(open) && (
          <>
            <Button variant="danger-ghost" icon="Block" onClick={() => setRejecting(open)}>Not selected</Button>
            {open.status === 'applied' && <Button variant="outline" onClick={() => act(open, 'under_review')}>Under review</Button>}
            {(open.status === 'applied' || open.status === 'under_review') && <Button variant="tonal" icon="Star" loading={setAppStatus.isPending} onClick={() => act(open, 'shortlisted')}>Shortlist</Button>}
            {(open.status === 'shortlisted' || open.status === 'interview_scheduled') && <Button variant="outline" icon="Event" onClick={() => { setSlot({ when: defaultSlot(), mode: 'in_person', place: '', notes: '' }); setInterview(open); }}>{open.status === 'interview_scheduled' ? 'Change interview' : 'Set interview'}</Button>}
            {(open.status === 'shortlisted' || open.status === 'interview_scheduled') && <Button icon="Handshake" loading={setAppStatus.isPending} onClick={() => act(open, 'selected')}>Select</Button>}
          </>
        )}>
        {open && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2"><AppStatusBadge status={open.status} />
              {open.resumeUrl && <a href={open.resumeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"><Icon name="Description" size={16} />Resume (PDF)</a>}</div>
            {open.coverNote && <div className="rounded-lg border-l-4 border-primary bg-primary-soft/40 p-4 text-sm"><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Their message</p>{open.coverNote}</div>}
            <WorkerProfileView key={`${open.id}-${open.status}`} id={open.worker.id} />
          </div>
        )}
      </Dialog>

      <Dialog open={Boolean(interview)} onOpenChange={(o) => !o && setInterview(null)} title="Set an interview" description={interview ? `${interview.worker.name} · ${interview.jobTitle}` : undefined}
        footer={<><Button variant="ghost" onClick={() => setInterview(null)}>Cancel</Button>
          <Button icon="Event" loading={schedule.isPending} disabled={!slot.place.trim() || !slot.when || new Date(slot.when).getTime() < Date.now()}
            onClick={() => interview && schedule.mutate({ a: interview }, { onSuccess: () => { setInterview(null); setOpen((o) => (o ? { ...o, status: 'interview_scheduled' } : o)); } })}>Send to worker</Button></>}>
        <div className="space-y-4">
          <Field label="Date and time"><Input type="datetime-local" value={slot.when} min={new Date().toISOString().slice(0, 16)} onChange={(e) => setSlot({ ...slot, when: e.target.value })} /></Field>
          <Segmented label="How" value={slot.mode} onChange={(m) => setSlot({ ...slot, mode: m })} items={[{ value: 'in_person', label: 'In person' }, { value: 'phone', label: 'Phone call' }, { value: 'video', label: 'Video call' }]} />
          <Field label={slot.mode === 'in_person' ? 'Address' : slot.mode === 'phone' ? 'Number to call' : 'Meeting link'}>
            <Input value={slot.place} onChange={(e) => setSlot({ ...slot, place: e.target.value })} maxLength={300} />
          </Field>
          <Field label="Notes for the worker" optional><Textarea value={slot.notes} onChange={(e) => setSlot({ ...slot, notes: e.target.value })} maxLength={300} placeholder="e.g. Bring your ID card" /></Field>
        </div>
      </Dialog>

      <Confirm open={Boolean(rejecting)} onOpenChange={(o) => !o && setRejecting(null)} tone="danger" icon="Block" title={`Mark ${rejecting?.worker.name} as not selected?`}
        body="They get a polite notification. You cannot undo this." confirmLabel="Not selected"
        onConfirm={() => rejecting && setAppStatus.mutateAsync({ a: rejecting, status: 'rejected' }).then(() => setOpen((o) => (o ? { ...o, status: 'rejected' } : o)))} />
    </>
  );
}
