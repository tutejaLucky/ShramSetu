import { useState, type FormEvent } from 'react';
import { useAuth } from '@/app/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';
import { Segmented } from '@/components/ui/tabs';
import { Icon } from '@/components/icons';
import { errorText } from '@/lib/api';

type Mode = 'password' | 'code';

export default function Login() {
  const { signInWithPassword, sendEmailCode, signInWithEmailCode } = useAuth();
  const [mode, setMode] = useState<Mode>('password');
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'password') return run(() => signInWithPassword(id, password));
    if (!codeSent) return run(async () => { await sendEmailCode(id); setCodeSent(true); });
    return run(() => signInWithEmailCode(id, code));
  };

  const switchMode = (m: Mode) => { setMode(m); setError(''); setCodeSent(false); setCode(''); };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#00524E] via-primary to-brand-cyan p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[40px] border-white/10" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full border-[30px] border-white/10" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-14 items-center justify-center rounded-xl bg-white"><img src="/brand-mark.svg" alt="" width="36" height="25" /></span>
          <span className="text-xl font-bold">Shram Setu</span>
        </div>
        <div className="relative my-auto max-w-md">
          <img src="/brand-art.webp" alt="" width="168" height="168" className="mb-8 rounded-[28px] bg-white p-2 shadow-2xl" />
          <h1 className="text-4xl font-bold leading-tight">Hire faster.<br />Manage every job in one place.</h1>
          <p className="mt-4 text-lg text-white/85">The panel for Shram Setu admins and employers: review jobs, find workers, and track applicants.</p>
          <ul className="mt-8 space-y-3 text-white/90">
            {['Approve jobs and verify IDs', 'Post jobs and shortlist applicants', 'Manage branches and your team'].map((t) => (
              <li key={t} className="flex items-center gap-3"><Icon name="TaskAlt" size={22} className="text-brand-bright" />{t}</li>
            ))}
          </ul>
        </div>
        <img src="/mscorpres-logo.svg" alt="MsCorpres Automation" className="relative h-4 self-start brightness-0 invert" />
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src="/brand-art.webp" alt="" width="52" height="52" className="rounded-xl" />
            <div><p className="text-lg font-bold">Shram Setu</p><p className="text-sm text-muted-foreground">Admin and employer panel</p></div>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-foreground">Log in to continue to your panel.</p>

          <Segmented className="mt-6 w-full" label="How to log in" value={mode} onChange={switchMode}
            items={[{ value: 'password', label: 'Password' }, { value: 'code', label: 'Email code' }]} />

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === 'password' ? (
              <>
                <Field label="Email or mobile number">
                  <Input icon="Person" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" placeholder="you@company.com" required autoFocus />
                </Field>
                <Field label="Password">
                  <div className="relative">
                    <Input icon="Lock" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password" required className="pr-11" />
                    <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-accent">
                      <Icon name={show ? 'VisibilityOff' : 'Visibility'} size={18} />
                    </button>
                  </div>
                </Field>
              </>
            ) : (
              <>
                <Field label="Email" hint={codeSent ? `We sent a 6-digit code to ${id}.` : 'We will email you a 6-digit code.'}>
                  <Input icon="Email" type="email" value={id} onChange={(e) => { setId(e.target.value); setCodeSent(false); }} autoComplete="email" required autoFocus />
                </Field>
                {codeSent && (
                  <Field label="Code">
                    <Input icon="Password" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      autoComplete="one-time-code" className="tracking-[0.4em]" autoFocus />
                  </Field>
                )}
              </>
            )}

            {error && (
              <div role="alert" className="flex gap-2.5 rounded-md bg-negative-soft px-3.5 py-3 text-sm text-negative">
                <Icon name="ErrorOutline" size={20} className="shrink-0" />{error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" loading={busy}
              disabled={!id.trim() || (mode === 'password' ? !password : codeSent && code.length !== 6)}>
              {mode === 'password' || codeSent ? 'Log in' : 'Send code'}
            </Button>
            {mode === 'code' && codeSent && (
              <button type="button" className="w-full text-center text-sm font-medium text-primary hover:underline" disabled={busy}
                onClick={() => run(() => sendEmailCode(id))}>Send a new code</button>
            )}
          </form>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Workers: please use the Shram Setu app on your phone.<br />Need access? Contact your Shram Setu admin.
          </p>
        </div>
      </div>
    </div>
  );
}
