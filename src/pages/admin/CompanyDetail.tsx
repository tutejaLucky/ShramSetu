import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/stat-card';
import { EmptyState, ErrorState } from '@/components/states';
import { BranchesPanel, TeamPanel } from '@/components/team-panels';
import { CompanyForm, companyErrors, companyFieldsOf, type CompanyFields } from '@/components/company-form';
import { JobDetails, JobStatusBadge } from '@/components/job-bits';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { get, put } from '@/lib/api';
import { ago, salary } from '@/lib/format';
import type { Branch, ClientCompany, Job, Team } from '@/lib/types';

interface Detail { company: ClientCompany; branches: Branch[]; team: Team; jobs: Job[] }

export default function CompanyDetail() {
  const { id = '' } = useParams();
  const key = ['admin', 'company', id];
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: key, queryFn: () => get<Detail>(`/admin/client-companies/${id}`) });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CompanyFields>(companyFieldsOf());
  const [tried, setTried] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const save = useAction((f: CompanyFields) => put(`/admin/client-companies/${id}`, f), { success: 'Company saved.', invalidate: [key, ['admin', 'companies']] });
  const refresh = [key, ['admin', 'companies']];

  if (isError) return <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>;
  if (isLoading || !data) return <div className="space-y-4"><Skeleton className="h-24 rounded-xl" /><div className="grid gap-4 sm:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div><Skeleton className="h-72 rounded-xl" /></div>;
  const c = data.company;
  const base = `/admin/client-companies/${id}`;

  return (
    <>
      <Link to="/companies" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"><Icon name="ChevronLeft" size={18} />Client companies</Link>
      <Card className="mb-6 overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-[#00524E] via-primary to-brand-cyan" />
        <div className="flex flex-col gap-4 px-6 pb-5 sm:flex-row sm:items-end">
          <div className="-mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-primary-soft text-primary shadow-card"><Icon name="Business" size={38} /></div>
          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">{c.name}{c.verificationStatus === 'verified' && <Badge tone="positive"><Icon name="VerifiedUser" size={14} />Verified</Badge>}</h1>
            <p className="text-sm text-muted-foreground">{[c.industry, c.companySize && `${c.companySize} people`, c.city].filter(Boolean).join(' · ')}</p>
          </div>
          <Button variant="outline" icon="Edit" onClick={() => { setForm(companyFieldsOf(c)); setTried(false); setEditing(true); }}>Edit details</Button>
        </div>
        {(c.address || c.contactEmail || c.contactPhone || c.gstin || c.website) && (
          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t px-6 py-3.5 text-sm text-muted-foreground">
            {c.address && <span className="flex items-center gap-1.5"><Icon name="LocationOn" size={16} />{c.address}</span>}
            {c.contactPhone && <span className="flex items-center gap-1.5"><Icon name="Call" size={16} />{c.contactPhone}</span>}
            {c.contactEmail && <span className="flex items-center gap-1.5"><Icon name="Email" size={16} />{c.contactEmail}</span>}
            {c.gstin && <span className="flex items-center gap-1.5 font-mono"><Icon name="Receipt" size={16} />{c.gstin}</span>}
            {c.website && <a href={c.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-primary hover:underline"><Icon name="Public" size={16} />Website</a>}
          </div>
        )}
      </Card>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live jobs" value={c.activeJobs} icon="Work" tone="emerald" />
        <StatCard label="Applicants" value={c.applicants} icon="HowToReg" tone="blue" />
        <StatCard label="Branches" value={c.branchCount} icon="Store" tone="orange" />
        <StatCard label="Team" value={c.memberCount} icon="Groups" tone="violet" hint={c.pendingInvites ? `${c.pendingInvites} not logged in yet` : undefined} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <BranchesPanel base={base} branches={data.branches} refresh={refresh} />
        <TeamPanel base={base} team={data.team} branches={data.branches} refresh={refresh} canInviteOwner />
      </div>

      <Card className="mt-6">
        <CardHeader><div><CardTitle>Jobs</CardTitle><CardDescription>Newest 100 jobs from this company</CardDescription></div></CardHeader>
        <CardBody className="px-2 pb-2">
          {!data.jobs.length ? <EmptyState icon="WorkOff" title="No jobs yet" className="py-8" /> : (
            <ul className="divide-y">
              {data.jobs.map((j) => (
                <li key={j.id}>
                  <button type="button" onClick={() => setJob(j)} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-accent/60">
                    <div className="min-w-0 flex-1"><p className="truncate font-medium">{j.title}</p>
                      <p className="truncate text-sm text-muted-foreground">{j.branchName ?? j.city} · {salary(j.salaryMin, j.salaryMax, j.salaryPeriod)}</p></div>
                    <span className="hidden text-xs text-muted-foreground sm:block">{j.applicantCount} applicants · {ago(j.postedAt)}</span>
                    <JobStatusBadge status={j.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <Dialog open={editing} onOpenChange={setEditing} variant="side" title="Edit company"
        footer={<><Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          <Button loading={save.isPending} onClick={() => { setTried(true); if (!Object.keys(companyErrors(form)).length) save.mutate(form, { onSuccess: () => setEditing(false) }); }}>Save</Button></>}>
        <CompanyForm value={form} onChange={setForm} showErrors={tried} />
      </Dialog>
      <Dialog open={Boolean(job)} onOpenChange={(o) => !o && setJob(null)} variant="side" title={job?.title ?? ''} description={c.name}>
        {job && <JobDetails job={job} />}
      </Dialog>
    </>
  );
}
