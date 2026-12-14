import { useState } from 'react';
import { PageHeader } from '@/components/page';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { PhotoPicker, ProfileFieldsForm } from '@/components/profile-form';
import { Icon } from '@/components/icons';
import { useAuth } from '@/app/auth';
import { roleLabel } from '@/app/nav';
import { useAction } from '@/app/queries';
import { useMyCompany } from '@/app/useMyCompany';
import { changePassword, passwordErrors, profileErrors, profileFieldsOf, saveProfile, type ProfileFields } from '@/lib/profile';

function Details() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState<ProfileFields>(() => profileFieldsOf(user));
  const [tried, setTried] = useState(false);
  const saved = profileFieldsOf(user);
  const changed = (Object.keys(form) as (keyof ProfileFields)[]).some((k) => form[k].trim() !== saved[k]);

  const save = useAction(saveProfile, { success: 'Profile saved.' });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(profileErrors(form)).length) return;
    save.mutate(form, { onSuccess: (u) => { updateUser(u); setForm(profileFieldsOf(u)); setTried(false); } });
  };

  return (
    <Card>
      <CardHeader><div><CardTitle>Personal details</CardTitle><CardDescription>Your name is shown to your team and on messages you send.</CardDescription></div></CardHeader>
      <CardBody>
        <form onSubmit={submit} noValidate className="space-y-6">
          <PhotoPicker />
          <ProfileFieldsForm value={form} onChange={setForm} showErrors={tried} />
          <div className="flex justify-end gap-2">
            {changed && <Button type="button" variant="ghost" onClick={() => { setForm(saved); setTried(false); }}>Discard</Button>}
            <Button type="submit" icon="Save" loading={save.isPending} disabled={!changed}>Save changes</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function PasswordCard() {
  const { user, updateUser } = useAuth();
  const has = Boolean(user?.hasPassword);
  const empty = { current: '', next: '', confirm: '' };
  const [p, setP] = useState(empty);
  const [tried, setTried] = useState(false);
  const err = tried ? passwordErrors(p, has) : {};
  const set = (k: keyof typeof p) => (e: React.ChangeEvent<HTMLInputElement>) => setP((x) => ({ ...x, [k]: e.target.value }));

  const save = useAction(() => changePassword(p, has), { success: has ? 'Password changed.' : 'Password set. You can now log in with it.' });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (Object.keys(passwordErrors(p, has)).length) return;
    save.mutate(undefined, { onSuccess: () => { setP(empty); setTried(false); if (user && !has) updateUser({ ...user, hasPassword: true }); } });
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{has ? 'Change password' : 'Set a password'}</CardTitle>
          <CardDescription>{has ? 'Use at least 8 characters with letters and numbers.' : 'Then you can log in with your email or mobile and a password, without waiting for a code.'}</CardDescription>
        </div>
      </CardHeader>
      <CardBody>
        <form onSubmit={submit} noValidate className="space-y-4">
          {/* Lets password managers tie the new password to the right account. */}
          <input type="text" autoComplete="username" value={user?.email || user?.phone || ''} readOnly hidden />
          {has && <Field label="Current password" error={err.current}><PasswordInput value={p.current} onChange={set('current')} autoComplete="current-password" /></Field>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password" error={err.next}><PasswordInput value={p.next} onChange={set('next')} autoComplete="new-password" /></Field>
            <Field label="Confirm new password" error={err.confirm}><PasswordInput value={p.confirm} onChange={set('confirm')} autoComplete="new-password" /></Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant={has ? 'outline' : 'default'} icon="Key" loading={save.isPending}>{has ? 'Change password' : 'Set password'}</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function AccountSummary() {
  const { user } = useAuth();
  const mine = useMyCompany(user?.role === 'company');
  const rows: { icon: 'Badge' | 'Business' | 'Store'; label: string; value: string }[] = [
    { icon: 'Badge', label: 'Account type', value: user ? roleLabel(user.role) : '' },
  ];
  if (user?.role === 'company' && mine.company) {
    rows.push({ icon: 'Business', label: 'Company', value: `${mine.company.name} · ${mine.company.myRole.replace('_', ' ')}` });
    if (mine.company.myBranchName) rows.push({ icon: 'Store', label: 'Branch', value: mine.company.myBranchName });
  }
  return (
    <Card>
      <CardBody className="space-y-4 pt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">Account</p>
          {user?.isVerified ? <Badge tone="positive">Verified</Badge> : <Badge tone="neutral">Not verified</Badge>}
        </div>
        <ul className="space-y-3 text-sm">
          {rows.map((r) => (
            <li key={r.label} className="flex items-start gap-3">
              <Icon name={r.icon} size={18} className="mt-0.5 text-primary" />
              <span><span className="block text-xs text-muted-foreground">{r.label}</span><span className="capitalize">{r.value}</span></span>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

export default function Profile() {
  return (
    <>
      <PageHeader title="My profile" icon="ManageAccounts" description="Your own details and how you log in." />
      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="space-y-6"><Details /><PasswordCard /></div>
        <div className="xl:sticky xl:top-24 xl:self-start"><AccountSummary /></div>
      </div>
    </>
  );
}
