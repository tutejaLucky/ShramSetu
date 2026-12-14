import { useQuery } from '@tanstack/react-query';
import { Avatar } from './ui/avatar';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { Icon, type IconName } from './icons';
import { ErrorState } from './states';
import { get } from '@/lib/api';
import { titleCase } from '@/lib/format';
import type { WorkerProfile } from '@/lib/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const my = (m: number | null, y: number | null) => (y ? `${m ? MONTHS[m - 1] + ' ' : ''}${y}` : 'Present');

const AVAIL: Record<string, { label: string; tone: 'positive' | 'warning' | 'neutral' }> = {
  available: { label: 'Available', tone: 'positive' }, busy: { label: 'Busy', tone: 'warning' }, not_looking: { label: 'Not looking', tone: 'neutral' },
};

function Row({ icon, label, value }: { icon: IconName; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      <Icon name={icon} size={18} className="shrink-0 text-muted-foreground" />
      <span className="w-24 shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 break-words font-medium">{value}</span>
    </div>
  );
}

/** A worker's profile, loaded by id. Contact details show only when the server allows it. */
export function WorkerProfileView({ id }: { id: string }) {
  const { data: p, isLoading, isError, error, refetch } = useQuery({ queryKey: ['worker', id], queryFn: () => get<WorkerProfile>(`/workers/${id}`) });
  if (isLoading) return <div className="space-y-4"><div className="flex gap-4"><Skeleton className="h-16 w-16 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-24" /></div></div><Skeleton className="h-32" /><Skeleton className="h-40" /></div>;
  if (isError || !p) return <ErrorState error={error} onRetry={() => refetch()} />;
  const a = AVAIL[p.availability];
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar name={p.fullName} src={p.photoUrl} size={64} />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-lg font-bold">{p.fullName || 'No name'}
            {p.verificationStatus === 'verified' && <Icon name="VerifiedUser" size={18} className="text-primary" label="ID verified" />}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {a && <Badge tone={a.tone} dot>{a.label}</Badge>}
            {p.city && <Badge tone="outline"><Icon name="LocationOn" size={13} />{p.city}</Badge>}
          </div>
        </div>
      </div>

      <div className="space-y-2.5 rounded-lg border p-4">
        <Row icon="Call" label="Mobile" value={p.phone || null} />
        <Row icon="Email" label="Email" value={p.email || null} />
        <Row icon="Person" label="Gender" value={p.gender} />
        <Row icon="CalendarMonth" label="Born" value={p.dateOfBirth || null} />
        <Row icon="Translate" label="Languages" value={p.languages?.join(', ')} />
        <Row icon="Badge" label="ID" value={p.idType ? `${titleCase(p.idType)} ending ${p.idLast4}` : null} />
        {!p.phone && <p className="text-xs text-muted-foreground">Contact details show after you shortlist this worker.</p>}
      </div>

      {p.about && <div><p className="mb-1.5 text-sm font-semibold">About</p><p className="whitespace-pre-line text-sm text-muted-foreground">{p.about}</p></div>}

      {p.skills?.length > 0 && (
        <div><p className="mb-2 text-sm font-semibold">Skills</p><div className="flex flex-wrap gap-1.5">{p.skills.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}</div></div>
      )}

      <div>
        <p className="mb-3 text-sm font-semibold">Work experience</p>
        {p.experience.length ? (
          <ol className="relative space-y-4 border-l-2 border-primary-soft pl-5">
            {p.experience.map((e, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-card bg-primary" />
                <p className="font-medium">{e.title}</p>
                <p className="text-sm text-muted-foreground">{e.company}{e.viaContractor && e.contractorName ? ` (via ${e.contractorName})` : ''}{e.location ? ` · ${e.location}` : ''}</p>
                <p className="text-xs text-muted-foreground">{my(e.startMonth, e.startYear)} – {my(e.endMonth, e.endYear)}</p>
                {e.description && <p className="mt-1 text-sm">{e.description}</p>}
              </li>
            ))}
          </ol>
        ) : <p className="text-sm text-muted-foreground">No experience added.</p>}
      </div>

      {p.education.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Education</p>
          <ul className="space-y-2">{p.education.map((e, i) => (
            <li key={i} className="flex items-start gap-3 text-sm"><Icon name="School" size={18} className="mt-0.5 text-muted-foreground" />
              <span><span className="font-medium">{e.qualification}</span><br /><span className="text-muted-foreground">{e.institution}{e.year ? ` · ${e.year}` : ''}</span></span></li>
          ))}</ul>
        </div>
      )}
    </div>
  );
}
