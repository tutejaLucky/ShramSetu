import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PhotoPicker, ProfileFieldsForm } from '@/components/profile-form';
import { useAuth } from '@/app/auth';
import { useAction } from '@/app/queries';
import { profileErrors, profileFieldsOf, saveProfile, type ProfileFields } from '@/lib/profile';

const laterKey = (id: string) => `ss.profileLater.${id}`;
const saidLater = (id: string) => { try { return sessionStorage.getItem(laterKey(id)) === '1'; } catch { return false; } };

/**
 * Shown to an employer whose profile has no name yet, which is the case on their first login.
 * "Later" hides it until the next login; it comes back until the name is saved.
 */
export function ProfilePrompt() {
  const { user, updateUser } = useAuth();
  const needed = user?.role === 'company' && !user.name?.trim();
  const [open, setOpen] = useState(() => Boolean(needed && user && !saidLater(user.id)));
  const [form, setForm] = useState<ProfileFields>(() => profileFieldsOf(user));
  const [tried, setTried] = useState(false);
  const save = useAction(saveProfile, { success: 'Welcome to Shram Setu! Your profile is saved.' });

  if (!needed || !user) return null;

  const later = () => {
    try { sessionStorage.setItem(laterKey(user.id), '1'); } catch { /* private mode: it just shows again */ }
    setOpen(false);
  };
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setTried(true);
    if (Object.keys(profileErrors(form)).length) return;
    save.mutate(form, { onSuccess: (u) => { updateUser(u); setOpen(false); } });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : later())} width="max-w-xl"
      title="Set up your profile" description="Tell us who you are. Your team and the workers you hire will see your name."
      footer={<>
        <Button variant="ghost" onClick={later} disabled={save.isPending}>Do it later</Button>
        <Button type="submit" form="profile-prompt" icon="TaskAlt" loading={save.isPending}>Save and continue</Button>
      </>}>
      <form id="profile-prompt" onSubmit={submit} noValidate className="space-y-6">
        <PhotoPicker size={72} />
        <ProfileFieldsForm value={form} onChange={setForm} showErrors={tried} />
      </form>
    </Dialog>
  );
}
