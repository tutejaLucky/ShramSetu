// Branches and team, shared by the admin's company page and the employer's own pages.
// `base` is the company's API path: /admin/client-companies/:id or /companies/me.
import { useState } from 'react';
import { type QueryKey } from '@tanstack/react-query';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar } from './ui/avatar';
import { Dialog } from './ui/dialog';
import { Confirm } from './ui/confirm';
import { Field } from './ui/field';
import { Input, Select } from './ui/input';
import { Menu } from './ui/menu';
import { EmptyState } from './states';
import { Icon } from './icons';
import { useAction } from '@/app/queries';
import { del, patch, post, put } from '@/lib/api';
import type { Branch, Team, TeamInvite, TeamMember, TeamRole } from '@/lib/types';

// ---------- branches ----------

type BranchForm = { name: string; city: string; address: string; pincode: string };
const emptyBranch: BranchForm = { name: '', city: '', address: '', pincode: '' };

export function BranchesPanel({ base, branches, refresh, canEdit = true }: { base: string; branches: Branch[]; refresh: QueryKey[]; canEdit?: boolean }) {
  const [editing, setEditing] = useState<Branch | 'new' | null>(null);
  const [form, setForm] = useState<BranchForm>(emptyBranch);
  const [removing, setRemoving] = useState<Branch | null>(null);
  const save = useAction((f: BranchForm) => (editing && editing !== 'new' ? put(`${base}/branches/${editing.id}`, f) : post(`${base}/branches`, f)), {
    success: editing === 'new' ? 'Branch added.' : 'Branch saved.', invalidate: refresh,
  });
  const remove = useAction((b: Branch) => del(`${base}/branches/${b.id}`), { success: 'Branch removed.', invalidate: refresh });
  const open = (b: Branch | 'new') => { setEditing(b); setForm(b === 'new' ? emptyBranch : { name: b.name, city: b.city, address: b.address, pincode: b.pincode || '' }); };
  const set = (k: keyof BranchForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const pinBad = form.pincode !== '' && !/^[1-9]\d{5}$/.test(form.pincode);

  return (
    <Card>
      <CardHeader>
        <div><CardTitle>Branches</CardTitle><CardDescription>Offices or sites. Jobs and people belong to a branch.</CardDescription></div>
        {canEdit && <Button size="sm" variant="tonal" icon="Add" onClick={() => open('new')}>Add branch</Button>}
      </CardHeader>
      <CardBody className="px-2 pb-2">
        {!branches.length ? <EmptyState icon="Store" title="No branches yet" className="py-8" /> : (
          <ul className="divide-y">
            {branches.map((b) => (
              <li key={b.id} className="flex items-center gap-3 px-3 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Icon name={b.isHead ? 'Apartment' : 'Store'} /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium">{b.name}{b.isHead && <Badge tone="primary">Head office</Badge>}</p>
                  <p className="truncate text-sm text-muted-foreground">{[b.address, b.city, b.pincode].filter(Boolean).join(', ') || 'No address'}</p>
                </div>
                <div className="hidden shrink-0 gap-4 text-xs text-muted-foreground sm:flex">
                  <span><b className="text-foreground">{b.memberCount ?? 0}</b> people</span>
                  <span><b className="text-foreground">{b.activeJobs ?? 0}</b> live jobs</span>
                </div>
                {canEdit && <Menu items={[
                  { label: 'Edit', icon: 'Edit', onSelect: () => open(b) },
                  { label: 'Remove', icon: 'Delete', danger: true, onSelect: () => setRemoving(b), hidden: b.isHead },
                ]} />}
              </li>
            ))}
          </ul>
        )}
      </CardBody>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={editing === 'new' ? 'Add branch' : 'Edit branch'}
        footer={<><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          <Button loading={save.isPending} disabled={form.name.trim().length < 2 || pinBad} onClick={() => save.mutate(form, { onSuccess: () => setEditing(null) })}>Save</Button></>}>
        <div className="space-y-4">
          <Field label="Branch name"><Input value={form.name} onChange={set('name')} placeholder="e.g. Noida site" maxLength={100} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" optional><Input value={form.city} onChange={set('city')} maxLength={60} /></Field>
            <Field label="Pincode" optional error={pinBad ? 'Enter a 6-digit pincode.' : undefined} hint="Used to show the branch's jobs to nearby workers.">
              <Input value={form.pincode} onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} inputMode="numeric" />
            </Field>
          </div>
          <Field label="Address" optional><Input value={form.address} onChange={set('address')} maxLength={250} /></Field>
        </div>
      </Dialog>

      <Confirm open={Boolean(removing)} onOpenChange={(o) => !o && setRemoving(null)} tone="danger" icon="Delete" title={`Remove ${removing?.name}?`}
        body="A branch that still has people or live jobs cannot be removed. Move them first." confirmLabel="Remove branch"
        onConfirm={() => removing && remove.mutateAsync(removing)} />
    </Card>
  );
}

// ---------- team ----------

const ROLE_HELP: Record<Exclude<TeamRole, 'owner'>, string> = {
  branch_manager: 'Manages one branch: its jobs, applicants and recruiters.',
  recruiter: 'Posts jobs and handles applicants for one branch.',
};
type InviteForm = { fullName: string; phone: string; email: string; role: TeamRole; branchId: string };

export function TeamPanel({ base, team, branches, refresh, canInviteOwner = false, canEdit = true }: {
  base: string; team: Team; branches: Branch[]; refresh: QueryKey[]; canInviteOwner?: boolean; canEdit?: boolean;
}) {
  const head = branches.find((b) => b.isHead) ?? branches[0];
  const fresh = (): InviteForm => ({ fullName: '', phone: '', email: '', role: 'recruiter', branchId: head?.id ?? '' });
  const [inviting, setInviting] = useState(false);
  const [form, setForm] = useState<InviteForm>(fresh);
  const [moving, setMoving] = useState<TeamMember | null>(null);
  const [move, setMove] = useState<{ role: TeamRole; branchId: string }>({ role: 'recruiter', branchId: '' });
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [cancelling, setCancelling] = useState<TeamInvite | null>(null);

  const invite = useAction((f: InviteForm) => post(`${base}/invites`, f), { success: 'Person added. They can now log in with this number or email.', invalidate: refresh });
  const cancel = useAction((i: TeamInvite) => del(`${base}/invites/${i.id}`), { success: 'Invitation cancelled.', invalidate: refresh });
  const update = useAction((v: { m: TeamMember; role: TeamRole; branchId: string }) => patch(`${base}/members/${v.m.id}`, { role: v.role, branchId: v.branchId }), { success: 'Saved.', invalidate: refresh });
  const remove = useAction((m: TeamMember) => del(`${base}/members/${m.id}`), { success: 'Removed from the team.', invalidate: refresh });

  const roles: TeamRole[] = canInviteOwner && !team.members.some((m) => m.role === 'owner') && !team.invites.some((i) => i.role === 'owner')
    ? ['owner', 'branch_manager', 'recruiter'] : ['branch_manager', 'recruiter'];
  const phoneOk = !form.phone || form.phone.replace(/\D/g, '').length >= 10;
  const emailOk = !form.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const canSend = (form.phone || form.email) && phoneOk && emailOk && form.branchId;

  return (
    <Card>
      <CardHeader>
        <div><CardTitle>Team</CardTitle><CardDescription>People who can log in for this company.</CardDescription></div>
        {canEdit && <Button size="sm" variant="tonal" icon="PersonAdd" onClick={() => { setForm(fresh()); setInviting(true); }} disabled={!branches.length}>Add person</Button>}
      </CardHeader>
      <CardBody className="px-2 pb-2">
        {!team.members.length && !team.invites.length ? <EmptyState icon="Groups" title="No one yet" className="py-8" /> : (
          <ul className="divide-y">
            {team.members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-3 py-3">
                <Avatar name={m.name || m.email || m.phone} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{m.name || '—'}</p>
                  <p className="truncate text-sm text-muted-foreground">{[m.phone, m.email].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <Badge tone={m.role === 'owner' ? 'primary' : 'outline'}>{m.roleLabel}</Badge>
                  {m.branchName && <p className="mt-1 text-xs text-muted-foreground">{m.branchName}</p>}
                </div>
                {canEdit && m.role !== 'owner' && <Menu items={[
                  { label: 'Change role or branch', icon: 'ManageAccounts', onSelect: () => { setMoving(m); setMove({ role: m.role, branchId: m.branchId ?? head?.id ?? '' }); } },
                  { label: 'Remove from team', icon: 'PersonRemove', danger: true, onSelect: () => setRemoving(m) },
                ]} />}
              </li>
            ))}
            {team.invites.map((i) => (
              <li key={i.id} className="flex items-center gap-3 px-3 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-warning/50 text-warning"><Icon name="HourglassTop" size={18} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{i.name || i.phone || i.email}</p>
                  <p className="truncate text-sm text-muted-foreground">Not logged in yet · {[i.phone, i.email].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="hidden text-right sm:block"><Badge tone="warning">{i.roleLabel}</Badge>{i.branchName && <p className="mt-1 text-xs text-muted-foreground">{i.branchName}</p>}</div>
                {canEdit && <Menu items={[{ label: 'Cancel invitation', icon: 'Close', danger: true, onSelect: () => setCancelling(i) }]} />}
              </li>
            ))}
          </ul>
        )}
      </CardBody>

      <Dialog open={inviting} onOpenChange={setInviting} title="Add a person" description="They log in to the panel or the app with this mobile number or email."
        footer={<><Button variant="ghost" onClick={() => setInviting(false)}>Cancel</Button>
          <Button icon="PersonAdd" loading={invite.isPending} disabled={!canSend} onClick={() => invite.mutate(form, { onSuccess: () => setInviting(false) })}>Add person</Button></>}>
        <div className="space-y-4">
          <Field label="Full name" optional><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} maxLength={100} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mobile number" error={phoneOk ? undefined : 'Enter a 10-digit number.'}>
              <Input icon="Call" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^\d+]/g, '').slice(0, 13) })} placeholder="98xxxxxxxx" />
            </Field>
            <Field label="Email" error={emailOk ? undefined : 'Enter a valid email.'}>
              <Input icon="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value.trim() })} />
            </Field>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">Enter at least one of mobile number or email.</p>
          <Field label="Role" hint={form.role === 'owner' ? 'Full control of the company.' : ROLE_HELP[form.role]}>
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as TeamRole })}>
              {roles.map((r) => <option key={r} value={r}>{r === 'owner' ? 'Owner' : r === 'branch_manager' ? 'Branch manager' : 'Recruiter'}</option>)}
            </Select>
          </Field>
          <Field label="Branch">
            <Select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
        </div>
      </Dialog>

      <Dialog open={Boolean(moving)} onOpenChange={(o) => !o && setMoving(null)} title={`Change ${moving?.name || 'person'}`}
        footer={<><Button variant="ghost" onClick={() => setMoving(null)}>Cancel</Button>
          <Button loading={update.isPending} onClick={() => moving && update.mutate({ m: moving, ...move }, { onSuccess: () => setMoving(null) })}>Save</Button></>}>
        <div className="space-y-4">
          <Field label="Role" hint={move.role !== 'owner' ? ROLE_HELP[move.role] : undefined}>
            <Select value={move.role} onChange={(e) => setMove({ ...move, role: e.target.value as TeamRole })}>
              <option value="branch_manager">Branch manager</option><option value="recruiter">Recruiter</option>
            </Select>
          </Field>
          <Field label="Branch">
            <Select value={move.branchId} onChange={(e) => setMove({ ...move, branchId: e.target.value })}>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
        </div>
      </Dialog>

      <Confirm open={Boolean(removing)} onOpenChange={(o) => !o && setRemoving(null)} tone="danger" icon="PersonRemove" title={`Remove ${removing?.name || 'this person'}?`}
        body="They will no longer be able to manage this company's jobs." confirmLabel="Remove" onConfirm={() => removing && remove.mutateAsync(removing)} />
      <Confirm open={Boolean(cancelling)} onOpenChange={(o) => !o && setCancelling(null)} tone="danger" title="Cancel this invitation?"
        body="They will not be able to join with this number or email." confirmLabel="Cancel invitation" onConfirm={() => cancelling && cancel.mutateAsync(cancelling)} />
    </Card>
  );
}
