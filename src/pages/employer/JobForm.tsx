import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { TagInput } from '@/components/tag-input';
import { CategoryArt } from '@/components/category-art';
import { ErrorState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { useMyCompany } from '@/app/useMyCompany';
import { get, post, put } from '@/lib/api';
import { salary } from '@/lib/format';
import type { Branch, Job } from '@/lib/types';
import { cn } from '@/lib/utils';

interface Category { id: string; nameEn: string; nameHi: string; icon: string }
interface Form {
  title: string; categoryId: string; jobType: string; salaryMin: string; salaryMax: string; salaryPeriod: string; openings: string;
  experienceYears: string; branchId: string; city: string; address: string; pincode: string; workingHours: string;
  skills: string[]; benefits: string[]; description: string; isUrgent: boolean;
}
const blank: Form = { title: '', categoryId: '', jobType: 'full_time', salaryMin: '', salaryMax: '', salaryPeriod: 'month', openings: '1', experienceYears: '0',
  branchId: '', city: '', address: '', pincode: '', workingHours: '', skills: [], benefits: [], description: '', isUrgent: false };
const fromJob = (j: Job): Form => ({
  title: j.title, categoryId: j.categoryId ?? '', jobType: j.jobType, salaryMin: String(j.salaryMin ?? ''), salaryMax: j.salaryMax && j.salaryMax !== j.salaryMin ? String(j.salaryMax) : '',
  salaryPeriod: j.salaryPeriod, openings: String(j.openings), experienceYears: String(j.experienceYears ?? 0), branchId: j.branchId ?? '', city: j.city, address: j.address,
  pincode: j.pincode ?? '', workingHours: j.workingHours, skills: j.skills, benefits: j.benefits, description: j.description, isUrgent: j.isUrgent,
});
const TYPES = [['full_time', 'Full time'], ['part_time', 'Part time'], ['contract', 'Contract'], ['daily_wage', 'Daily wage'], ['internship', 'Internship']];
const BENEFITS = ['PF and ESI', 'Free food', 'Stay provided', 'Transport', 'Overtime pay', 'Weekly advance', 'Uniform', 'Bonus'];

function check(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.title.trim().length < 3) e.title = 'Enter a job title (at least 3 letters).';
  const min = Number(f.salaryMin); const max = Number(f.salaryMax || 0);
  if (!min || min < 1) e.salaryMin = 'Enter the salary.';
  if (f.salaryMax && max < min) e.salaryMax = 'Must be more than the lowest salary.';
  if (!f.city.trim()) e.city = 'Enter the city.';
  if (f.pincode && !/^[1-9]\d{5}$/.test(f.pincode)) e.pincode = 'Enter a 6-digit pincode.';
  if (!f.skills.length) e.skills = 'Add at least one skill.';
  if (f.description.trim().length < 20) e.description = 'Describe the work in at least 20 letters.';
  if (!Number(f.openings) || Number(f.openings) < 1) e.openings = 'At least 1.';
  return e;
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return <Card><CardHeader><div><CardTitle>{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</div></CardHeader><CardBody className="space-y-4">{children}</CardBody></Card>;
}

export default function JobForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const copyId = params.get('copy');
  const nav = useNavigate();
  const mine = useMyCompany();
  const [form, setForm] = useState<Form>(blank);
  const [tried, setTried] = useState(false);
  const [loaded, setLoaded] = useState(!id && !copyId);

  const source = id ?? copyId;
  const job = useQuery({ queryKey: ['job', source], queryFn: () => get<Job>(`/jobs/${source}`), enabled: Boolean(source) });
  const cats = useQuery({ queryKey: ['categories'], queryFn: () => get<Category[]>('/categories'), staleTime: 10 * 60_000 });
  const skills = useQuery({ queryKey: ['skills'], queryFn: () => get<{ name: string }[]>('/skills'), staleTime: 30 * 60_000 });
  const branches = useQuery({ queryKey: ['me', 'branches'], queryFn: () => get<Branch[]>('/companies/me/branches'), enabled: mine.isOwner });
  const skillNames = useMemo(() => skills.data?.map((s) => s.name) ?? [], [skills.data]);

  useEffect(() => {
    if (job.data && !loaded) { setForm(fromJob(job.data)); setLoaded(true); }
  }, [job.data, loaded]);
  useEffect(() => { // new jobs start at the person's own branch city
    if (!source && mine.company && !form.city) setForm((f) => ({ ...f, city: mine.company!.city }));
  }, [source, mine.company, form.city]);

  const save = useAction((body: object) => (id ? put<Job>(`/companies/me/jobs/${id}`, body) : post<Job>('/companies/me/jobs', body)), {
    success: id ? 'Changes sent for a quick check. The job is back live once approved.' : 'Job sent for a quick check. It goes live once approved.',
    invalidate: [['me']],
  });

  const err = check(form);
  const show = (k: keyof Form) => (tried ? err[k] : undefined);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const submit = () => {
    setTried(true);
    if (Object.keys(err).length) { document.querySelector('[aria-invalid=true]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    save.mutate({
      title: form.title.trim(), description: form.description.trim(), jobType: form.jobType, salaryMin: Number(form.salaryMin), salaryMax: Number(form.salaryMax || 0),
      salaryPeriod: form.salaryPeriod, city: form.city.trim(), address: form.address.trim(), skills: form.skills, benefits: form.benefits,
      experienceYears: Number(form.experienceYears) || 0, workingHours: form.workingHours.trim(), openings: Number(form.openings) || 1, isUrgent: form.isUrgent,
      branchId: form.branchId || null, categoryId: form.categoryId || null, pincode: form.pincode,
    }, { onSuccess: () => nav('/jobs') });
  };

  if (job.isError) return <Card><ErrorState error={job.error} onRetry={() => job.refetch()} /></Card>;
  if (!loaded) return <div className="space-y-4"><Skeleton className="h-12 w-72" /><Skeleton className="h-64 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></div>;
  const num = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value.replace(/\D/g, '').slice(0, 8) as never);

  return (
    <>
      <Link to="/jobs" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"><Icon name="ChevronLeft" size={18} />My jobs</Link>
      <PageHeader title={id ? 'Edit job' : 'Post a job'} icon={id ? 'Edit' : 'PostAdd'} description="Clear details get more of the right applicants. Our team checks every job before it goes live." />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Section title="The job">
            <Field label="Job title" error={show('title')}><Input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Mason (Raj Mistri)" maxLength={100} /></Field>
            <div>
              <p className="mb-2 text-sm font-medium">Category <span className="text-xs font-normal text-muted-foreground">(optional)</span></p>
              {cats.isLoading ? <Skeleton className="h-20" /> : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6" role="radiogroup" aria-label="Category">
                  {cats.data?.map((c) => (
                    <button key={c.id} type="button" role="radio" aria-checked={form.categoryId === c.id} onClick={() => set('categoryId', form.categoryId === c.id ? '' : c.id)}
                      className={cn('flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-medium transition', form.categoryId === c.id ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'hover:border-primary/40 hover:bg-accent/50')}>
                      <CategoryArt icon={c.icon} size={36} />{c.nameEn}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Job type"><Select value={form.jobType} onChange={(e) => set('jobType', e.target.value)}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
              <Field label="Openings" error={show('openings')}><Input inputMode="numeric" value={form.openings} onChange={num('openings')} /></Field>
              <Field label="Experience needed"><Select value={form.experienceYears} onChange={(e) => set('experienceYears', e.target.value)}>
                <option value="0">Freshers welcome</option>{[1, 2, 3, 5, 8, 10].map((y) => <option key={y} value={y}>{y}+ years</option>)}</Select></Field>
            </div>
            <Field label="Skills" error={show('skills')} hint="Workers with these skills see this job first."><TagInput value={form.skills} onChange={(v) => set('skills', v)} suggestions={skillNames} placeholder="Type a skill and press Enter" invalid={Boolean(show('skills'))} /></Field>
          </Section>

          <Section title="Pay">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Lowest salary (₹)" error={show('salaryMin')}><Input inputMode="numeric" icon="CurrencyRupee" value={form.salaryMin} onChange={num('salaryMin')} /></Field>
              <Field label="Highest salary (₹)" optional error={show('salaryMax')}><Input inputMode="numeric" icon="CurrencyRupee" value={form.salaryMax} onChange={num('salaryMax')} /></Field>
              <Field label="Per"><Select value={form.salaryPeriod} onChange={(e) => set('salaryPeriod', e.target.value)}><option value="month">Month</option><option value="day">Day</option><option value="hour">Hour</option><option value="year">Year</option></Select></Field>
            </div>
            <Field label="Benefits" optional>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {BENEFITS.filter((b) => !form.benefits.includes(b)).map((b) => (
                    <button key={b} type="button" onClick={() => set('benefits', [...form.benefits, b].slice(0, 10))} className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm hover:border-primary/50 hover:bg-accent"><Icon name="Add" size={15} />{b}</button>
                  ))}
                </div>
                <TagInput value={form.benefits} onChange={(v) => set('benefits', v)} max={10} maxLength={100} placeholder="Or type your own and press Enter" />
              </div>
            </Field>
          </Section>

          <Section title="Where and when">
            {mine.isOwner && (branches.data?.length ?? 0) > 1 && (
              <Field label="Branch" hint="The branch's team manages this job's applicants.">
                <Select value={form.branchId} onChange={(e) => { const b = branches.data?.find((x) => x.id === e.target.value); setForm((f) => ({ ...f, branchId: e.target.value, city: b?.city || f.city, pincode: b?.pincode || f.pincode })); }}>
                  <option value="">Head office</option>{branches.data?.filter((b) => !b.isHead).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </Select>
              </Field>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City" error={show('city')}><Input icon="LocationOn" value={form.city} onChange={(e) => set('city', e.target.value)} maxLength={60} /></Field>
              <Field label="Pincode" optional error={show('pincode')} hint="Shows the job to workers nearby."><Input inputMode="numeric" value={form.pincode} onChange={(e) => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))} /></Field>
            </div>
            <Field label="Work address" optional><Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Site or office address" maxLength={250} /></Field>
            <Field label="Working hours" optional><Input icon="Schedule" value={form.workingHours} onChange={(e) => set('workingHours', e.target.value)} placeholder="e.g. 9 AM – 6 PM, 6 days" maxLength={100} /></Field>
          </Section>

          <Section title="Description">
            <Field label="About the work" error={show('description')} hint={`${form.description.length}/3000. Say what the person will do, and what they need to bring.`}>
              <Textarea value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={3000} className="min-h-[150px]" />
            </Field>
            <label className="flex items-start gap-3 rounded-lg border p-3.5">
              <Switch checked={form.isUrgent} onCheckedChange={(v) => set('isUrgent', v)} className="mt-0.5" />
              <span><span className="flex items-center gap-1.5 font-medium"><Icon name="LocalFireDepartment" size={18} className="text-negative" />Urgent hiring</span>
                <span className="text-sm text-muted-foreground">Shows an "Urgent" tag. Use it only when you need people within a few days.</span></span>
            </label>
          </Section>
        </div>

        {/* Summary that follows the form */}
        <div className="xl:sticky xl:top-24 xl:self-start">
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-[#00524E] to-primary px-5 py-4 text-white">
              <p className="text-xs font-medium uppercase tracking-wide text-white/70">How workers see it</p>
              <p className="mt-1 text-lg font-bold leading-snug">{form.title || 'Job title'}</p>
              <p className="text-sm text-white/80">{mine.company?.name}</p>
            </div>
            <CardBody className="space-y-2.5 pt-4 text-sm">
              <p className="flex items-center gap-2"><Icon name="CurrencyRupee" size={18} className="text-primary" />{form.salaryMin ? salary(Number(form.salaryMin), Number(form.salaryMax || 0), form.salaryPeriod) : 'Salary'}</p>
              <p className="flex items-center gap-2"><Icon name="LocationOn" size={18} className="text-primary" />{form.city || 'City'}</p>
              <p className="flex items-center gap-2"><Icon name="Groups" size={18} className="text-primary" />{form.openings || 1} opening{Number(form.openings) > 1 ? 's' : ''}</p>
              {form.isUrgent && <p className="flex items-center gap-2 font-medium text-negative"><Icon name="LocalFireDepartment" size={18} />Urgent</p>}
              <Button size="lg" className="mt-3 w-full" icon="Send" loading={save.isPending} onClick={submit}>{id ? 'Save changes' : 'Send for review'}</Button>
              {tried && Object.keys(err).length > 0 && <p className="text-center text-xs text-negative">Fix the {Object.keys(err).length} highlighted field{Object.keys(err).length > 1 ? 's' : ''}.</p>}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
