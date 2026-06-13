import { Badge } from '@/components/ui/badge';
import type { JobFormData } from '@/lib/validations';
import type { LucideIcon } from 'lucide-react';
import { Briefcase, Building2, Clock, Phone, User } from 'lucide-react';

type FacilityItem = JobFormData['facilities'][number];

interface JobPostPreviewProps {
  values: JobFormData;
  companyName: string;
  branchName: string;
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 py-2">
      <Icon className="h-5 w-5 text-slate-500 mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold text-slate-800">{label}</p>
        <p className="text-slate-600">{value || '—'}</p>
      </div>
    </div>
  );
}

function FacilityCard({ facility }: { facility: FacilityItem }) {
  if (facility.provided !== 'yes') return null;

  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="font-semibold text-slate-800 mb-2">{facility.facility}</p>
      <div className="flex flex-wrap gap-2">
        {facility.paid === 'yes' && (
          <Badge className="bg-slate-200 text-slate-800 hover:bg-slate-200 border-0 font-medium">
            Paid
          </Badge>
        )}
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-0 font-medium">
          Provided
        </Badge>
      </div>
    </div>
  );
}

const JobPostPreview = ({ values, companyName, branchName }: JobPostPreviewProps) => {
  const providedFacilities = (values.facilities ?? []).filter((f) => f.provided === 'yes');

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-slate-900 leading-tight">
            {values.jobTitle?.trim() || 'Job Title'}
          </h2>
          <p className="text-slate-600 mt-1">{companyName || 'Company name'}</p>
          <p className="text-slate-600">{branchName || 'Branch'}</p>
          <p className="text-slate-500 text-sm mt-1">Posted just now</p>
        </div>
        <img src="/mscorpres_auto_logo.png" alt="" className="h-10 w-auto shrink-0" />
      </div>

      <hr className="border-slate-200" />

      <div>
        <h3 className="font-bold text-slate-900 text-lg">Job details</h3>
        <p className="text-sm text-slate-500 mt-1 mb-2">
          Here&apos;s how the job details align with your profile.
        </p>
        <DetailRow icon={User} label="Designation" value={values.designation} />
        <DetailRow icon={Briefcase} label="Job type" value={values.jobType} />
        <DetailRow icon={Building2} label="Department" value={values.department} />
        <DetailRow icon={Clock} label="Experience" value={values.experience} />
        <DetailRow
          icon={User}
          label="Contact hiring name"
          value={values.contactName}
        />
        <DetailRow
          icon={Phone}
          label="Contact hiring person"
          value={values.contactMobile}
        />
      </div>

      <div>
        <h3 className="font-bold text-slate-900">Skills required</h3>
        <p className="text-slate-600 mt-1 whitespace-pre-wrap">
          {values.skills?.trim() || '—'}
        </p>
      </div>

      <div>
        <h3 className="font-bold text-slate-900">Qualifications</h3>
        <p className="text-slate-600 mt-1 whitespace-pre-wrap">
          {values.qualification?.trim() || '—'}
        </p>
      </div>

      <div>
        <h3 className="font-bold text-slate-900 mb-3">Facilities Offered</h3>
        {providedFacilities.length > 0 ? (
          <div className="space-y-3">
            {providedFacilities.map((facility) => (
              <FacilityCard key={facility.facility} facility={facility} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-sm">No facilities selected</p>
        )}
      </div>

      <hr className="border-slate-200" />

      <div className="font-serif">
        <h3 className="font-bold text-slate-900">Location</h3>
        <p className="text-slate-700 mt-2 leading-relaxed whitespace-pre-wrap">
          {values.address?.trim() || 'Address will appear when a branch is selected'}
        </p>
      </div>
    </div>
  );
};

export default JobPostPreview;
