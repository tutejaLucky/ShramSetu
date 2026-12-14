import { useRef, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Field } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { Icon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { useAuth } from '@/app/auth';
import { errorText } from '@/lib/api';
import { PHOTO_TYPES, photoError, profileErrors, uploadPhoto, type ProfileFields } from '@/lib/profile';

/** Profile photo with a change button. The picture is uploaded as soon as it is chosen. */
export function PhotoPicker({ size = 88 }: { size?: number }) {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const choose = async (file?: File) => {
    if (!file) return;
    const bad = photoError(file);
    if (bad) { toast.error(bad); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    setBusy(true);
    try {
      updateUser(await uploadPhoto(file));
      toast.success('Profile photo updated.');
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
      setPreview(null);
      URL.revokeObjectURL(url);
      if (input.current) input.current.value = '';
    }
  };

  const label = user?.photoUrl ? 'Change profile photo' : 'Add profile photo';
  return (
    <div className="flex items-center gap-4">
      {/* The photo itself is the button: click it to choose a new picture. */}
      <button type="button" onClick={() => input.current?.click()} disabled={busy} aria-label={label} title={label}
        className="group relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait">
        <Avatar name={user?.name || user?.email} src={preview ?? user?.photoUrl} size={size} className="ring-4 ring-primary-soft" />
        <span className={cn('absolute inset-0 flex items-center justify-center rounded-full bg-brand-deep/50 text-white transition-opacity',
          busy ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100')}>
          {busy ? <Spinner size={Math.round(size / 3)} /> : <Icon name="PhotoCamera" size={Math.round(size / 3)} />}
        </span>
        {!busy && (
          <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm" aria-hidden>
            <Icon name="PhotoCamera" size={15} />
          </span>
        )}
      </button>
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{user?.photoUrl ? 'Click the photo to change it' : 'Click the photo to add one'}</p>
        <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 2 MB.</p>
      </div>
      <input ref={input} type="file" accept={PHOTO_TYPES.join(',')} className="sr-only" tabIndex={-1} aria-label="Choose profile photo"
        onChange={(e) => choose(e.target.files?.[0])} />
    </div>
  );
}

/**
 * Name, email and mobile. An email or mobile the person already logs in with is shown but not editable here:
 * changing a login needs a check by our team. A missing one can be added.
 */
export function ProfileFieldsForm({ value, onChange, showErrors }: { value: ProfileFields; onChange: (v: ProfileFields) => void; showErrors: boolean }) {
  const { user } = useAuth();
  const err = showErrors ? profileErrors(value) : {};
  const set = (k: keyof ProfileFields, v: string) => onChange({ ...value, [k]: v });
  const locked = 'To change this, contact Shram Setu support.';

  return (
    <div className="space-y-4">
      <Field label="Full name" error={err.name}>
        <Input icon="Person" value={value.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={80} placeholder="e.g. Ramesh Kumar" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" optional={!user?.email} error={err.email} hint={user?.email ? locked : undefined}>
          <Input icon="Email" type="email" value={value.email} onChange={(e) => set('email', e.target.value)} disabled={Boolean(user?.email)}
            autoComplete="email" maxLength={120} placeholder="you@company.com" />
        </Field>
        <Field label="Mobile number" optional={!user?.phone} error={err.phone} hint={user?.phone ? locked : undefined}>
          <Input icon="Call" inputMode="numeric" value={value.phone} disabled={Boolean(user?.phone)}
            onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} autoComplete="tel-national" placeholder="10-digit mobile" />
        </Field>
      </div>
    </div>
  );
}
