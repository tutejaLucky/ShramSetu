import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SearchInput } from '@/components/search-input';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { CompanyForm, companyErrors, companyFieldsOf, type CompanyFields } from '@/components/company-form';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { get, post } from '@/lib/api';
import { num } from '@/lib/format';
import type { ClientCompany } from '@/lib/types';

const VERIFY = { verified: { label: 'Verified', tone: 'positive' }, pending: { label: 'Pending', tone: 'warning' }, rejected: { label: 'Rejected', tone: 'negative' } } as const;

export default function Companies() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<CompanyFields>(companyFieldsOf());
  const [owner, setOwner] = useState({ ownerName: '', ownerPhone: '', ownerEmail: '' });
  const [tried, setTried] = useState(false);
  const list = useQuery({ queryKey: ['admin', 'companies', q], queryFn: ({ signal }) => get<ClientCompany[]>('/admin/client-companies', { q }, signal), placeholderData: keepPreviousData });
  const create = useAction((body: object) => post<ClientCompany>('/admin/client-companies', body), {
    success: 'Company created. The owner can now log in.', invalidate: [['admin', 'companies'], ['admin', 'stats']],
  });

  const ownerOk = Boolean(owner.ownerPhone || owner.ownerEmail);
  const submit = () => {
    setTried(true);
    if (Object.keys(companyErrors(form)).length || !ownerOk) return;
    create.mutate({ ...form, ...owner }, { onSuccess: (c) => { setCreating(false); nav(`/companies/${c.id}`); } });
  };

  const columns = useMemo<Column<ClientCompany>[]>(() => [
    {
      key: 'name', header: 'Company', sort: (c) => c.name.toLowerCase(),
      cell: (c) => (
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon name="Business" /></span>
          <div className="min-w-0"><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{[c.industry, c.city].filter(Boolean).join(' · ')}</p></div>
        </div>
      ),
    },
    { key: 'jobs', header: 'Live jobs', sort: (c) => c.activeJobs, cell: (c) => <span className="tabular-nums">{num(c.activeJobs)}</span>, className: 'text-right' },
    { key: 'apps', header: 'Applicants', sort: (c) => c.applicants, cell: (c) => <span className="tabular-nums">{num(c.applicants)}</span>, className: 'text-right', hideBelow: 'sm' },
    { key: 'branches', header: 'Branches', sort: (c) => c.branchCount, cell: (c) => num(c.branchCount), className: 'text-right', hideBelow: 'md' },
    {
      key: 'team', header: 'Team', hideBelow: 'md', sort: (c) => c.memberCount,
      cell: (c) => <span className="whitespace-nowrap">{num(c.memberCount)}{c.pendingInvites > 0 && <span className="ml-1.5 text-xs text-warning">+{c.pendingInvites} invited</span>}</span>,
    },
    { key: 'status', header: 'Status', cell: (c) => { const v = VERIFY[c.verificationStatus]; return v ? <Badge tone={v.tone}>{v.label}</Badge> : null; }, hideBelow: 'lg' },
  ], []);

  return (
    <>
      <PageHeader title="Client companies" icon="Business" description="Employers that hire on Shram Setu. Create a company and its owner can log in right away."
        actions={<Button icon="Add" onClick={() => { setForm(companyFieldsOf()); setOwner({ ownerName: '', ownerPhone: '', ownerEmail: '' }); setTried(false); setCreating(true); }}>New company</Button>} />
      <Card>
        <div className="border-b p-4"><SearchInput value={q} onChange={setQ} placeholder="Search name or city" className="sm:w-80" /></div>
        {list.isError ? <ErrorState error={list.error} onRetry={() => list.refetch()} /> : (
          <DataTable rows={list.data} columns={columns} rowKey={(c) => c.id} loading={list.isLoading} onRowClick={(c) => nav(`/companies/${c.id}`)}
            empty={<EmptyState icon="Business" title={q ? 'No companies found' : 'No companies yet'} text={q ? 'Try a different search.' : 'Create the first client company.'} />} />
        )}
      </Card>

      <Dialog open={creating} onOpenChange={setCreating} variant="side" title="New company" description="The company is verified and gets a head office. The owner logs in with the mobile number or email you give."
        footer={<><Button variant="ghost" onClick={() => setCreating(false)}>Cancel</Button><Button icon="Add" loading={create.isPending} onClick={submit}>Create company</Button></>}>
        <CompanyForm value={form} onChange={setForm} showErrors={tried} />
        <div className="mt-6 rounded-xl border bg-background p-4">
          <p className="mb-3 flex items-center gap-2 font-semibold"><Icon name="Key" size={18} className="text-primary" />Owner login</p>
          <div className="space-y-4">
            <Field label="Owner name" optional><Input value={owner.ownerName} onChange={(e) => setOwner({ ...owner, ownerName: e.target.value })} maxLength={100} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mobile number" error={tried && !ownerOk ? 'Enter a mobile number or an email.' : undefined}>
                <Input icon="Call" inputMode="tel" value={owner.ownerPhone} onChange={(e) => setOwner({ ...owner, ownerPhone: e.target.value.replace(/[^\d+]/g, '').slice(0, 13) })} />
              </Field>
              <Field label="Email"><Input icon="Email" type="email" value={owner.ownerEmail} onChange={(e) => setOwner({ ...owner, ownerEmail: e.target.value.trim() })} /></Field>
            </div>
          </div>
        </div>
      </Dialog>
    </>
  );
}
