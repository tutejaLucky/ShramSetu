import { useMemo, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Confirm } from '@/components/ui/confirm';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';
import { Menu } from '@/components/ui/menu';
import { Segmented } from '@/components/ui/tabs';
import { SearchInput } from '@/components/search-input';
import { DataTable, type Column } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { useAction } from '@/app/queries';
import { del, get, post, put } from '@/lib/api';
import { num } from '@/lib/format';

interface Master { id: string; name: string; hsnCode: string; gstin: string; location: string; isActive: boolean }
interface Typed { name: string; workers: number }
type Form = { name: string; hsnCode: string; gstin: string; location: string; isActive: boolean };
const blank: Form = { name: '', hsnCode: '', gstin: '', location: '', isActive: true };
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const REFRESH = [['admin', 'master'], ['admin', 'typed']];

function errors(f: Form) {
  return {
    name: f.name.trim().length < 2 ? 'Enter the company name.' : undefined,
    hsnCode: f.hsnCode && !/^\d{2,8}$/.test(f.hsnCode) ? 'HSN code is 2 to 8 digits.' : undefined,
    gstin: f.gstin && !GSTIN.test(f.gstin) ? 'Enter a valid 15-character GSTIN.' : undefined,
  };
}

function MasterFields({ form, setForm }: { form: Form; setForm: (f: Form) => void }) {
  const e = errors(form);
  return (
    <div className="space-y-4">
      <Field label="Company name" error={form.name ? e.name : undefined}><Input value={form.name} onChange={(x) => setForm({ ...form, name: x.target.value })} maxLength={120} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Location" optional><Input value={form.location} onChange={(x) => setForm({ ...form, location: x.target.value })} placeholder="City or area" maxLength={120} /></Field>
        <Field label="HSN code" optional error={e.hsnCode}><Input value={form.hsnCode} inputMode="numeric" onChange={(x) => setForm({ ...form, hsnCode: x.target.value.replace(/\D/g, '').slice(0, 8) })} /></Field>
      </div>
      <Field label="GSTIN" optional error={e.gstin}><Input value={form.gstin} className="font-mono uppercase" onChange={(x) => setForm({ ...form, gstin: x.target.value.toUpperCase().replace(/\s/g, '').slice(0, 15) })} /></Field>
    </div>
  );
}

export default function CompanyMaster() {
  const [tab, setTab] = useState<'list' | 'typed'>('list');
  const [q, setQ] = useState('');
  const master = useQuery({ queryKey: ['admin', 'master', q], queryFn: ({ signal }) => get<Master[]>('/admin/company-master', { q }, signal), placeholderData: keepPreviousData });
  const typed = useQuery({ queryKey: ['admin', 'typed'], queryFn: () => get<Typed[]>('/admin/worker-companies') });
  const allMaster = useQuery({ queryKey: ['admin', 'master', ''], queryFn: () => get<Master[]>('/admin/company-master'), enabled: tab === 'typed' });

  const [editing, setEditing] = useState<Master | 'new' | null>(null);
  const [form, setForm] = useState<Form>(blank);
  const [removing, setRemoving] = useState<Master | null>(null);
  const [adding, setAdding] = useState<Typed | null>(null);
  const [merging, setMerging] = useState<Typed | null>(null);
  const [mergeId, setMergeId] = useState('');
  const [ignoring, setIgnoring] = useState<Typed | null>(null);

  const save = useAction((f: Form) => (editing && editing !== 'new' ? put(`/admin/company-master/${editing.id}`, f) : post('/admin/company-master', f)), { success: 'Saved.', invalidate: REFRESH });
  const remove = useAction((m: Master) => del(`/admin/company-master/${m.id}`), { success: 'Removed (hidden if workers already use it).', invalidate: REFRESH });
  const addTyped = useAction((v: { typed: string } & Form) => post<{ linked: number }>('/admin/worker-companies/add', v), { success: (r) => `Added. ${r.linked} experience entries linked.`, invalidate: REFRESH });
  const merge = useAction((v: { typed: string; masterId: string }) => post<{ linked: number }>('/admin/worker-companies/merge', v), { success: (r) => `Merged. ${r.linked} experience entries linked.`, invalidate: REFRESH });
  const ignore = useAction((t: Typed) => post('/admin/worker-companies/ignore', { typed: t.name }), { success: 'Hidden from this list.', invalidate: REFRESH });

  const bad = Object.values(errors(form)).some(Boolean);
  const columns = useMemo<Column<Master>[]>(() => [
    { key: 'name', header: 'Company', sort: (m) => m.name.toLowerCase(), cell: (m) => <span className="flex items-center gap-2 font-medium">{m.name}{!m.isActive && <Badge>Hidden</Badge>}</span> },
    { key: 'loc', header: 'Location', sort: (m) => m.location, cell: (m) => m.location || '—' },
    { key: 'hsn', header: 'HSN', cell: (m) => <span className="font-mono text-xs">{m.hsnCode || '—'}</span>, hideBelow: 'sm' },
    { key: 'gst', header: 'GSTIN', cell: (m) => <span className="font-mono text-xs">{m.gstin || '—'}</span>, hideBelow: 'md' },
  ], []);

  return (
    <>
      <PageHeader title="Company master" icon="Domain" description="Workers pick from this list when they add work experience. Review names they typed themselves."
        actions={tab === 'list' && <Button icon="Add" onClick={() => { setForm(blank); setEditing('new'); }}>Add company</Button>} />
      <Segmented className="mb-4" label="View" value={tab} onChange={setTab}
        items={[{ value: 'list', label: 'Company list' }, { value: 'typed', label: 'Typed by workers', count: typed.data?.length }]} />

      {tab === 'list' ? (
        <Card>
          <div className="border-b p-4"><SearchInput value={q} onChange={setQ} placeholder="Search name, location, HSN or GSTIN" className="sm:w-96" /></div>
          {master.isError ? <ErrorState error={master.error} onRetry={() => master.refetch()} /> : (
            <DataTable rows={master.data} columns={columns} rowKey={(m) => m.id} loading={master.isLoading}
              onRowClick={(m) => { setForm({ name: m.name, hsnCode: m.hsnCode, gstin: m.gstin, location: m.location, isActive: m.isActive }); setEditing(m); }}
              empty={<EmptyState icon="Domain" title="No companies" text={q ? 'Try a different search.' : 'Add the companies workers usually work at.'} />}
              actions={(m) => <Menu items={[
                { label: 'Edit', icon: 'Edit', onSelect: () => { setForm({ name: m.name, hsnCode: m.hsnCode, gstin: m.gstin, location: m.location, isActive: m.isActive }); setEditing(m); } },
                { label: 'Remove', icon: 'Delete', danger: true, onSelect: () => setRemoving(m) },
              ]} />} />
          )}
        </Card>
      ) : (
        <Card>
          {typed.isError ? <ErrorState error={typed.error} onRetry={() => typed.refetch()} /> : (
            <DataTable rows={typed.data} rowKey={(t) => t.name} loading={typed.isLoading}
              columns={[
                { key: 'name', header: 'Name typed by workers', sort: (t) => t.name.toLowerCase(), cell: (t) => <span className="font-medium">{t.name}</span> },
                { key: 'workers', header: 'Workers', sort: (t) => t.workers, cell: (t) => num(t.workers), className: 'text-right' },
                {
                  key: 'act', header: '', className: 'text-right',
                  cell: (t) => (
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="tonal" icon="Add" onClick={() => { setForm({ ...blank, name: t.name }); setAdding(t); }}>Add to list</Button>
                      <Button size="sm" variant="outline" icon="AccountTree" onClick={() => { setMergeId(''); setMerging(t); }}>Merge</Button>
                      <Button size="sm" variant="ghost" onClick={() => setIgnoring(t)}>Ignore</Button>
                    </div>
                  ),
                },
              ]}
              empty={<EmptyState icon="TaskAlt" title="Nothing to review" text="Every company name workers typed is linked to the list." />} />
          )}
        </Card>
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={editing === 'new' ? 'Add company' : 'Edit company'}
        footer={<><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button loading={save.isPending} disabled={bad} onClick={() => save.mutate(form, { onSuccess: () => setEditing(null) })}>Save</Button></>}>
        <MasterFields form={form} setForm={setForm} />
      </Dialog>
      <Dialog open={Boolean(adding)} onOpenChange={(o) => !o && setAdding(null)} title="Add to the list" description={`Every experience typed as "${adding?.name}" will be linked to it.`}
        footer={<><Button variant="ghost" onClick={() => setAdding(null)}>Cancel</Button>
          <Button loading={addTyped.isPending} disabled={bad} onClick={() => adding && addTyped.mutate({ typed: adding.name, ...form }, { onSuccess: () => setAdding(null) })}>Add and link</Button></>}>
        <MasterFields form={form} setForm={setForm} />
      </Dialog>
      <Dialog open={Boolean(merging)} onOpenChange={(o) => !o && setMerging(null)} title="Merge into a listed company" description={`"${merging?.name}" is the same as:`}
        footer={<><Button variant="ghost" onClick={() => setMerging(null)}>Cancel</Button>
          <Button loading={merge.isPending} disabled={!mergeId} onClick={() => merging && merge.mutate({ typed: merging.name, masterId: mergeId }, { onSuccess: () => setMerging(null) })}>Merge</Button></>}>
        <Field label="Company from the list">
          <Select value={mergeId} onChange={(e) => setMergeId(e.target.value)}>
            <option value="">Choose a company</option>
            {allMaster.data?.filter((m) => m.isActive).map((m) => <option key={m.id} value={m.id}>{m.name}{m.location ? ` — ${m.location}` : ''}</option>)}
          </Select>
        </Field>
      </Dialog>
      <Confirm open={Boolean(removing)} onOpenChange={(o) => !o && setRemoving(null)} tone="danger" icon="Delete" title={`Remove ${removing?.name}?`}
        body="If workers already use it in their experience, it is hidden instead, so nothing is lost." confirmLabel="Remove" onConfirm={() => removing && remove.mutateAsync(removing)} />
      <Confirm open={Boolean(ignoring)} onOpenChange={(o) => !o && setIgnoring(null)} title={`Ignore "${ignoring?.name}"?`}
        body="It leaves this review list. Workers keep what they typed." confirmLabel="Ignore" onConfirm={() => ignoring && ignore.mutateAsync(ignoring)} />
    </>
  );
}
