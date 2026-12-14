import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { StatCard } from '@/components/stat-card';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar } from '@/components/ui/avatar';
import { Bars } from '@/components/charts';
import { EmptyState, ErrorState } from '@/components/states';
import { AppStatusBadge, JobStatusBadge } from '@/components/job-bits';
import { Icon } from '@/components/icons';
import { useAuth } from '@/app/auth';
import { useMyCompany } from '@/app/useMyCompany';
import { get } from '@/lib/api';
import { ago, num } from '@/lib/format';
import type { Applicant, CompanyStats, Job } from '@/lib/types';
import RegisterCompany from './RegisterCompany';

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function EmployerDashboard() {
  const { user } = useAuth();
  const mine = useMyCompany();
  const ready = Boolean(mine.company);
  const stats = useQuery({ queryKey: ['me', 'stats'], queryFn: () => get<CompanyStats>('/companies/me/stats'), enabled: ready, refetchInterval: 60_000 });
  const jobs = useQuery({ queryKey: ['me', 'jobs'], queryFn: () => get<Job[]>('/companies/me/jobs'), enabled: ready });
  const recent = useQuery({ queryKey: ['me', 'applicants', 'recent'], queryFn: () => get<Applicant[]>('/companies/me/applicants'), enabled: ready });

  if (mine.notRegistered) return <RegisterCompany />;
  if (mine.isError) return <Card><ErrorState error={mine.error} onRetry={() => mine.refetch()} /></Card>;
  const s = stats.data;
  const days = (s?.applicantsLast7Days ?? Array(7).fill(0)).map((v, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return { label: i === 6 ? 'Today' : DAY[d.getDay()], value: Number(v) };
  });
  const pending = jobs.data?.filter((j) => j.status === 'pending').length ?? 0;

  return (
    <>
      <PageHeader title={`Namaste, ${(user?.name || 'there').split(' ')[0]}`}
        description={mine.company ? <>{mine.company.name}{mine.company.myBranchName ? ` · ${mine.company.myBranchName}` : ''}</> : 'Loading your company…'}
        actions={<Button asChild><Link to="/jobs/new"><Icon name="PostAdd" size={18} />Post a job</Link></Button>} />

      {pending > 0 && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning">
          <Icon name="HourglassTop" size={20} /><span className="flex-1"><b>{pending} job{pending > 1 ? 's are' : ' is'} in review.</b> Our team checks new jobs before they go live, usually within a day.</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Live jobs" value={s?.activeJobs} icon="Work" tone="emerald" loading={!s} to="/jobs" />
        <StatCard label="Applicants" value={s?.totalApplicants} icon="HowToReg" tone="blue" loading={!s} to="/applicants" />
        <StatCard label="Shortlisted" value={s?.shortlisted} icon="Star" tone="amber" loading={!s} hint={s ? `${num(s.interviewsScheduled)} interviews set` : undefined} />
        <StatCard label="Hired" value={s?.hired} icon="Handshake" tone="violet" loading={!s} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader><div><CardTitle>Applicants this week</CardTitle><CardDescription>New applications per day</CardDescription></div></CardHeader>
          <CardBody>{stats.isLoading ? <Skeleton className="h-44" /> : <Bars data={days} height={190} />}</CardBody>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader><div><CardTitle>Latest applicants</CardTitle></div>
            <Button asChild variant="ghost" size="sm"><Link to="/applicants">All<Icon name="ChevronRight" size={16} /></Link></Button></CardHeader>
          <CardBody className="px-2 pb-2">
            {recent.isLoading ? <div className="space-y-2 p-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
              : !recent.data?.length ? <EmptyState icon="HowToReg" title="No applicants yet" text="When workers apply, they show up here." className="py-8" />
              : (
                <ul className="divide-y">
                  {recent.data.slice(0, 5).map((a) => (
                    <li key={a.id}><Link to={`/applicants?open=${a.id}`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-accent/60">
                      <Avatar name={a.worker.name} src={a.worker.photoUrl} size={38} />
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{a.worker.name}</p><p className="truncate text-xs text-muted-foreground">{a.jobTitle} · {ago(a.appliedAt)}</p></div>
                      <AppStatusBadge status={a.status} />
                    </Link></li>
                  ))}
                </ul>
              )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><div><CardTitle>Your jobs</CardTitle></div><Button asChild variant="ghost" size="sm"><Link to="/jobs">Manage<Icon name="ChevronRight" size={16} /></Link></Button></CardHeader>
        <CardBody className="px-2 pb-2">
          {jobs.isLoading ? <div className="space-y-2 p-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
            : !jobs.data?.length ? <EmptyState icon="PostAdd" title="Post your first job" text="It takes about two minutes." action={<Button asChild><Link to="/jobs/new">Post a job</Link></Button>} className="py-8" />
            : (
              <ul className="divide-y">
                {jobs.data.slice(0, 5).map((j) => (
                  <li key={j.id} className="flex items-center gap-3 px-3 py-3">
                    <div className="min-w-0 flex-1"><p className="truncate font-medium">{j.title}</p><p className="truncate text-xs text-muted-foreground">{j.branchName ?? j.city} · {ago(j.postedAt)}</p></div>
                    <Link to={`/applicants?job=${j.id}`} className="hidden text-sm text-primary hover:underline sm:block">{num(j.applicantCount)} applicants</Link>
                    <JobStatusBadge status={j.status} />
                  </li>
                ))}
              </ul>
            )}
        </CardBody>
      </Card>
    </>
  );
}
