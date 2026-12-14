import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Confirm } from '@/components/ui/confirm';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Segmented } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar } from '@/components/ui/avatar';
import { SearchInput } from '@/components/search-input';
import { EmptyState, ErrorState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useToast } from '@/components/ui/toast';
import { useAction } from '@/app/queries';
import { roleLabel } from '@/app/nav';
import { errorText, get, post, upload } from '@/lib/api';
import { ago, num } from '@/lib/format';
import type { AdminUser } from '@/lib/types';
import { cn } from '@/lib/utils';

type Audience = 'all' | 'worker' | 'company' | 'user';
interface Sent { id: string; title: string; body: string; imageUrl: string | null; audience: Audience; targetName: string | null; recipients: number; pushed: number; createdAt: number; createdBy: string }
const AUDIENCE: Record<Audience, string> = { all: 'Everyone', worker: 'Workers', company: 'Employers', user: 'One person' };

function PersonPicker({ value, onPick }: { value: AdminUser | null; onPick: (u: AdminUser | null) => void }) {
  const [q, setQ] = useState('');
  const { data, isFetching } = useQuery({ queryKey: ['admin', 'users', 'all', q], queryFn: () => get<AdminUser[]>('/admin/users', { q }), enabled: q.length >= 2 });
  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-lg border bg-primary-soft/40 p-3">
        <Avatar name={value.name || value.email} size={36} />
        <div className="min-w-0 flex-1"><p className="truncate font-medium">{value.name || '—'}</p><p className="truncate text-xs text-muted-foreground">{roleLabel(value.role)} · {value.email || value.phone}</p></div>
        <Button size="sm" variant="ghost" onClick={() => onPick(null)}>Change</Button>
      </div>
    );
  }
  return (
    <div>
      <SearchInput value={q} onChange={setQ} placeholder="Search name, email or mobile" />
      {q.length >= 2 && (
        <ul className="mt-2 max-h-56 divide-y overflow-y-auto rounded-lg border">
          {isFetching && !data ? <li className="p-3"><Skeleton className="h-8" /></li>
            : !data?.length ? <li className="p-3 text-sm text-muted-foreground">No one found.</li>
            : data.slice(0, 20).map((u) => (
              <li key={u.id}><button type="button" onClick={() => onPick(u)} className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-accent">
                <Avatar name={u.name || u.email} size={30} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{u.name || '—'}</span><span className="block truncate text-xs text-muted-foreground">{roleLabel(u.role)} · {u.email || u.phone}</span></span>
              </button></li>
            ))}
        </ul>
      )}
    </div>
  );
}

export default function Broadcasts() {
  const toast = useToast();
  const history = useQuery({ queryKey: ['admin', 'broadcasts'], queryFn: () => get<Sent[]>('/admin/broadcasts') });
  const [audience, setAudience] = useState<Audience>('all');
  const [person, setPerson] = useState<AdminUser | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState<{ file: string; url: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const send = useAction(() => post('/admin/broadcasts', { title: title.trim(), body: body.trim(), audience, userId: audience === 'user' ? person?.id : undefined, imageFile: image?.file }), {
    success: 'Message sent.', invalidate: [['admin', 'broadcasts']],
  });

  const pickImage = async (f: File | undefined) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return toast.error('Choose a JPG, PNG or WEBP picture.');
    if (f.size > 3 * 1024 * 1024) return toast.error('The picture must be 3 MB or smaller.');
    setUploading(true);
    try { const fd = new FormData(); fd.append('file', f); setImage(await upload<{ file: string; url: string }>('/admin/broadcasts/image', fd)); }
    catch (e) { toast.error(errorText(e)); } finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const ok = title.trim().length >= 3 && body.trim().length >= 5 && (audience !== 'user' || person) && !uploading;
  const reset = () => { setTitle(''); setBody(''); setImage(null); setPerson(null); };

  return (
    <>
      <PageHeader title="Push messages" icon="Campaign" description="Send a notification to everyone, to workers or employers only, or to one person." />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader><div><CardTitle>New message</CardTitle><CardDescription>Shows as a phone notification and in the app's inbox.</CardDescription></div></CardHeader>
          <CardBody className="space-y-5">
            <div>
              <p className="mb-2 text-sm font-medium">Send to</p>
              <Segmented label="Send to" value={audience} onChange={setAudience} items={(Object.keys(AUDIENCE) as Audience[]).map((a) => ({ value: a, label: AUDIENCE[a] }))} />
            </div>
            {audience === 'user' && <PersonPicker value={person} onPick={setPerson} />}
            <Field label="Title" hint={`${title.length}/65`}><Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={65} placeholder="e.g. New jobs near you" /></Field>
            <Field label="Message" hint={`${body.length}/240`}><Textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={240} placeholder="Keep it short and clear." /></Field>
            <div>
              <p className="mb-2 text-sm font-medium">Picture <span className="text-xs font-normal text-muted-foreground">(optional, up to 3 MB)</span></p>
              {image ? (
                <div className="relative inline-block">
                  <img src={image.url} alt="Picture for the message" className="h-32 rounded-lg border object-cover" />
                  <button type="button" onClick={() => setImage(null)} aria-label="Remove picture" className="absolute -right-2 -top-2 rounded-full bg-foreground p-1 text-background shadow"><Icon name="Close" size={16} /></button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
                  className="flex w-full flex-col items-center gap-1.5 rounded-lg border-2 border-dashed py-6 text-sm text-muted-foreground hover:border-primary/50 hover:bg-accent/50">
                  <Icon name={uploading ? 'CloudUpload' : 'Image'} size={28} className={cn(uploading && 'animate-pulse text-primary')} />
                  {uploading ? 'Uploading…' : 'Add a picture'}
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickImage(e.target.files?.[0])} />
            </div>
            <div className="flex justify-end"><Button icon="Send" disabled={!ok} onClick={() => setConfirm(true)}>Send message</Button></div>
          </CardBody>
        </Card>

        {/* Live preview */}
        <div className="xl:sticky xl:top-24 xl:self-start">
          <p className="mb-2 text-sm font-semibold text-muted-foreground">Preview</p>
          <div className="rounded-[28px] bg-gradient-to-b from-[#0B1314] to-[#16302f] p-4 shadow-lift">
            <div className="rounded-2xl bg-white/95 p-3.5">
              <div className="flex items-center gap-2 text-[11px] text-neutral-500"><img src="/brand-art-96.png" alt="" width="16" height="16" className="rounded" />Shram Setu · now</div>
              <p className="mt-1.5 text-sm font-semibold text-neutral-900">{title || 'Title'}</p>
              <p className="text-sm text-neutral-600">{body || 'Your message shows here.'}</p>
              {image && <img src={image.url} alt="" className="mt-2 max-h-40 w-full rounded-lg object-cover" />}
            </div>
          </div>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader><div><CardTitle>Sent messages</CardTitle><CardDescription>Newest 100</CardDescription></div></CardHeader>
        <CardBody className="px-2 pb-2">
          {history.isError ? <ErrorState error={history.error} onRetry={() => history.refetch()} />
            : history.isLoading ? <div className="space-y-2 p-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
            : !history.data?.length ? <EmptyState icon="Campaign" title="No messages sent yet" className="py-8" />
            : (
              <ul className="divide-y">
                {history.data.map((m) => (
                  <li key={m.id} className="flex gap-3 px-3 py-3">
                    {m.imageUrl ? <img src={m.imageUrl} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                      : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><Icon name="Campaign" /></span>}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{m.title}</p>
                      <p className="line-clamp-2 text-sm text-muted-foreground">{m.body}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{ago(m.createdAt)} by {m.createdBy || 'admin'}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge tone="primary">{m.audience === 'user' ? m.targetName || 'One person' : AUDIENCE[m.audience]}</Badge>
                      <p className="mt-1 text-xs text-muted-foreground">{num(m.recipients)} people</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
        </CardBody>
      </Card>

      <Confirm open={confirm} onOpenChange={setConfirm} icon="Send" title="Send this message?"
        body={audience === 'user' ? `Only ${person?.name || 'this person'} gets it.` : `Every ${audience === 'all' ? 'user' : AUDIENCE[audience].toLowerCase().replace(/s$/, '')} gets a notification. This cannot be undone.`}
        confirmLabel="Send now" onConfirm={() => send.mutateAsync(undefined).then(reset)} />
    </>
  );
}
