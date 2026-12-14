import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { StatCard } from '@/components/stat-card';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Donut, RankBars } from '@/components/charts';
import { EmptyState, ErrorState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useAuth } from '@/app/auth';
import { get } from '@/lib/api';
import { ago, num, salary } from '@/lib/format';
import type { AdminStats, Job, NameCount } from '@/lib/types';
import { HUE, cycleHue } from '@/lib/palette';
import { cn } from '@/lib/utils';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function AdminDashboard() {
  const { user } = useAuth();
  const stats = useQuery({ queryKey: ['admin', 'stats'], queryFn: () => get<AdminStats>('/admin/stats'), refetchInterval: 60_000 });
  const reports = useQuery({ queryKey: ['admin', 'reports'], queryFn: () => get<{ label: string; value: number }[]>('/admin/reports') });
  const summary = useQuery({ queryKey: ['admin', 'workers', 'summary'], queryFn: () => get<{ total: number; skills: NameCount[]; cities: NameCount[] }>('/admin/workers/summary') });
  const pending = useQuery({ queryKey: ['admin', 'jobs', 'pending'], queryFn: () => get<Job[]>('/admin/jobs/pending') });
  const s = stats.data;

  return (
    <>
      <PageHeader title={`${greeting()}, ${(user?.name || 'Admin').split(' ')[0]}`} description="Here is what is happening on Shram Setu today."
        actions={<Button asChild variant="tonal"><Link to="/broadcasts"><Icon name="Campaign" size={18} />Send push message</Link></Button>} />

      {stats.isError ? <Card><ErrorState error={stats.error} onRetry={() => stats.refetch()} /></Card> : (
        <>
          {/* Things that need someone to act */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Jobs to review" value={s?.pendingJobApprovals} icon="FactCheck" tone="orange" alert={Boolean(s?.pendingJobApprovals)} loading={stats.isLoading}
              to="/jobs/review" hint={s?.pendingJobApprovals ? 'Waiting for approval' : 'All caught up'} />
            <StatCard label="ID checks waiting" value={s?.pendingVerifications} icon="VerifiedUser" tone="indigo" alert={Boolean(s?.pendingVerifications)} loading={stats.isLoading}
              to="/verifications" hint="Workers and employers" />
            <StatCard label="Open complaints" value={s?.openComplaints} icon="ReportProblem" tone="rose" alert={Boolean(s?.openComplaints)} loading={stats.isLoading}
              to="/complaints" hint="Not yet resolved" />
            <StatCard label="Applications today" value={s?.applicationsToday} icon="HowToReg" tone="sky" loading={stats.isLoading} hint="Since midnight (IST)" />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <StatCard label="Live jobs" value={s?.activeJobs} icon="Work" tone="emerald" loading={stats.isLoading} to="/jobs" />
            <StatCard label="Workers" value={s?.workers} icon="Engineering" tone="blue" loading={stats.isLoading} to="/workers" />
            <StatCard label="Employers" value={s?.companies} icon="Business" tone="violet" loading={stats.isLoading} to="/companies" />
          </div>
        </>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Waiting for review */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <div><CardTitle>Waiting for review</CardTitle><CardDescription>New jobs go live only after approval.</CardDescription></div>
            <Button asChild variant="ghost" size="sm"><Link to="/jobs/review">See all<Icon name="ChevronRight" size={16} /></Link></Button>
          </CardHeader>
          <CardBody className="px-2 pb-2">
            {pending.isLoading ? (
              <div className="space-y-2 p-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
            ) : pending.isError ? <ErrorState error={pending.error} onRetry={() => pending.refetch()} />
              : !pending.data?.length ? <EmptyState icon="TaskAlt" title="Nothing to review" text="New jobs from employers will show up here." />
              : (
                <ul className="divide-y">
                  {pending.data.slice(0, 5).map((j) => (
                    <li key={j.id}>
                      <Link to={`/jobs/review?job=${j.id}`} className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-accent/60">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><Icon name="Work" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{j.title}</p>
                          <p className="truncate text-sm text-muted-foreground">{j.company.name} · {j.city} · {salary(j.salaryMin, j.salaryMax, j.salaryPeriod)}</p>
                        </div>
                        <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">{ago(j.postedAt)}</span>
                        <Icon name="ChevronRight" className="text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
          </CardBody>
        </Card>

        {/* People split */}
        <Card>
          <CardHeader><div><CardTitle>Who uses Shram Setu</CardTitle><CardDescription>All accounts</CardDescription></div></CardHeader>
          <CardBody>
            {stats.isLoading ? <Skeleton className="h-32" /> : s && (
              <Donut label="accounts" parts={[
                { name: 'Workers', value: s.workers, color: HUE.blue.hex },
                { name: 'Employers', value: s.companies, color: HUE.violet.hex },
                { name: 'Admins', value: Math.max(0, s.totalUsers - s.workers - s.companies), color: HUE.amber.hex },
              ]} />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader><div><CardTitle>Top skills</CardTitle><CardDescription>Workers per skill</CardDescription></div>
            <Button asChild variant="ghost" size="sm"><Link to="/workers">Workers<Icon name="ChevronRight" size={16} /></Link></Button></CardHeader>
          <CardBody>
            {summary.isLoading ? <div className="space-y-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-7" />)}</div>
              : summary.data?.skills.length ? <RankBars data={summary.data.skills.slice(0, 7).map((x) => ({ name: x.name, value: x.workers }))} />
              : <EmptyState icon="Engineering" title="No skills yet" className="py-8" />}
          </CardBody>
        </Card>
        <Card>
          <CardHeader><div><CardTitle>Top cities</CardTitle><CardDescription>Workers per city</CardDescription></div></CardHeader>
          <CardBody>
            {summary.isLoading ? <div className="space-y-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-7" />)}</div>
              : summary.data?.cities.length ? <RankBars offset={3} data={summary.data.cities.slice(0, 7).map((x) => ({ name: x.name, value: x.workers }))} />
              : <EmptyState icon="LocationOn" title="No cities yet" className="py-8" />}
          </CardBody>
        </Card>
        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader><div><CardTitle>All-time numbers</CardTitle><CardDescription>Across the platform</CardDescription></div></CardHeader>
          <CardBody>
            {reports.isLoading ? <div className="space-y-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-6" />)}</div> : (
              <dl className="divide-y">
                {reports.data?.map((r, i) => (
                  <div key={r.label} className="flex items-center justify-between py-2.5 text-sm">
                    <dt className="flex items-center gap-2.5 text-muted-foreground"><span className={cn('h-2.5 w-2.5 rounded-full', HUE[cycleHue(i)].bar)} aria-hidden />{r.label}</dt><dd className="font-semibold tabular-nums">{num(r.value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
