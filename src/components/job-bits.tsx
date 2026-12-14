import { memo } from 'react';
import { Badge, type Tone } from './ui/badge';
import { Icon, type IconName } from './icons';
import { ago, salary, titleCase } from '@/lib/format';
import type { ApplicationStatus, Job, JobStatus } from '@/lib/types';

const JOB_STATUS: Record<JobStatus, { label: string; tone: Tone }> = {
  active: { label: 'Live', tone: 'positive' },
  pending: { label: 'In review', tone: 'warning' },
  closed: { label: 'Closed', tone: 'neutral' },
  rejected: { label: 'Rejected', tone: 'negative' },
};
export const JobStatusBadge = ({ status }: { status: JobStatus }) => {
  const s = JOB_STATUS[status] ?? { label: titleCase(status), tone: 'neutral' as Tone };
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
};

const APP_STATUS: Record<ApplicationStatus, { label: string; tone: Tone }> = {
  applied: { label: 'New', tone: 'primary' },
  under_review: { label: 'Under review', tone: 'neutral' },
  shortlisted: { label: 'Shortlisted', tone: 'warning' },
  interview_scheduled: { label: 'Interview', tone: 'warning' },
  selected: { label: 'Selected', tone: 'positive' },
  rejected: { label: 'Not selected', tone: 'negative' },
  withdrawn: { label: 'Withdrawn', tone: 'outline' },
};
export const AppStatusBadge = ({ status }: { status: ApplicationStatus }) => {
  const s = APP_STATUS[status] ?? { label: titleCase(status), tone: 'neutral' as Tone };
  return <Badge tone={s.tone}>{s.label}</Badge>;
};

function Fact({ icon, label, value }: { icon: IconName; label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><Icon name={icon} size={18} /></span>
      <div className="min-w-0"><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-medium">{value || '—'}</p></div>
    </div>
  );
}

/** Everything about a job, for review and detail panels. */
export const JobDetails = memo(function JobDetails({ job }: { job: Job }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <JobStatusBadge status={job.status} />
        {job.isUrgent && <Badge tone="negative"><Icon name="LocalFireDepartment" size={14} />Urgent</Badge>}
        {job.categoryName && <Badge tone="primary">{job.categoryName}</Badge>}
        <span className="text-xs text-muted-foreground">Posted {ago(job.postedAt)}</span>
      </div>
      {job.status === 'rejected' && job.rejectionReason && (
        <div className="rounded-lg bg-negative-soft p-3 text-sm text-negative"><b>Rejected:</b> {job.rejectionReason}</div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Fact icon="Business" label="Company" value={<>{job.company.name}{job.company.isVerified && <Icon name="VerifiedUser" size={14} className="ml-1 inline text-primary" label="Verified" />}</>} />
        <Fact icon="Store" label="Branch" value={job.branchName} />
        <Fact icon="CurrencyRupee" label="Salary" value={salary(job.salaryMin, job.salaryMax, job.salaryPeriod)} />
        <Fact icon="Work" label="Job type" value={titleCase(job.jobType)} />
        <Fact icon="LocationOn" label="Location" value={[job.address, job.city, job.pincode].filter(Boolean).join(', ')} />
        <Fact icon="Schedule" label="Working hours" value={job.workingHours} />
        <Fact icon="Groups" label="Openings" value={job.openings} />
        <Fact icon="WorkHistory" label="Experience" value={job.experienceYears ? `${job.experienceYears}+ years` : 'Freshers welcome'} />
      </div>
      {job.skills?.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Skills</p>
          <div className="flex flex-wrap gap-1.5">{job.skills.map((s) => <Badge key={s} tone="outline">{s}</Badge>)}</div>
        </div>
      )}
      {job.description && (
        <div>
          <p className="mb-2 text-sm font-semibold">Description</p>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{job.description}</p>
        </div>
      )}
      {job.benefits?.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Benefits</p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {job.benefits.map((b) => <li key={b} className="flex items-center gap-2 text-sm"><Icon name="CheckCircle" size={16} className="text-positive" />{b}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
});
