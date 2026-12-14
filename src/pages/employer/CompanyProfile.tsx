import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/page';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/states';
import { CompanyForm, companyErrors, companyFieldsOf, type CompanyFields } from '@/components/company-form';
import { useAction } from '@/app/queries';
import { useMyCompany } from '@/app/useMyCompany';
import { put } from '@/lib/api';
import RegisterCompany from './RegisterCompany';

export default function CompanyProfile() {
  const mine = useMyCompany();
  const [form, setForm] = useState<CompanyFields>(companyFieldsOf());
  const [tried, setTried] = useState(false);
  useEffect(() => { if (mine.company) setForm(companyFieldsOf(mine.company)); }, [mine.company]);
  const save = useAction((f: CompanyFields) => put('/companies/me', f), { success: 'Company details saved.', invalidate: [['me', 'company']] });

  if (mine.notRegistered) return <RegisterCompany />;
  if (mine.isError) return <Card><ErrorState error={mine.error} onRetry={() => mine.refetch()} /></Card>;
  if (!mine.company) return <Skeleton className="h-96 rounded-xl" />;
  const v = mine.company.verificationStatus;
  return (
    <>
      <PageHeader title="Company profile" icon="Business" description="Workers see these details on your jobs."
        actions={<Badge tone={v === 'verified' ? 'positive' : v === 'rejected' ? 'negative' : 'warning'} className="text-sm">{v === 'verified' ? 'Verified company' : v === 'rejected' ? 'Not verified' : 'Verification pending'}</Badge>} />
      <Card className="max-w-3xl">
        <CardBody className="pt-6">
          <CompanyForm value={form} onChange={setForm} showErrors={tried} />
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setForm(companyFieldsOf(mine.company))}>Undo changes</Button>
            <Button loading={save.isPending} onClick={() => { setTried(true); if (!Object.keys(companyErrors(form)).length) save.mutate(form); }}>Save</Button>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
