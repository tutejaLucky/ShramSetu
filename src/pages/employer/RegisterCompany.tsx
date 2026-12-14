import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CompanyForm, companyErrors, companyFieldsOf, type CompanyFields } from '@/components/company-form';
import { useAction } from '@/app/queries';
import { post } from '@/lib/api';

/** First step for an employer who signed up on their own: tell us about the company. */
export default function RegisterCompany() {
  const qc = useQueryClient();
  const [form, setForm] = useState<CompanyFields>(companyFieldsOf());
  const [tried, setTried] = useState(false);
  const save = useAction((f: CompanyFields) => post('/companies/register', f), { success: 'Company saved. Our team will verify it soon.' });
  return (
    <>
      <PageHeader title="Set up your company" icon="Business" description="Add your company details once. After that you can post jobs." />
      <Card className="max-w-3xl">
        <CardBody className="pt-6">
          <CompanyForm value={form} onChange={setForm} showErrors={tried} />
          <div className="mt-6 flex justify-end">
            <Button size="lg" loading={save.isPending} onClick={() => {
              setTried(true);
              if (!Object.keys(companyErrors(form)).length) save.mutate(form, { onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }) });
            }}>Save and continue</Button>
          </div>
        </CardBody>
      </Card>
    </>
  );
}
