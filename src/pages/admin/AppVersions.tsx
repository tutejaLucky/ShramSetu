import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Confirm } from '@/components/ui/confirm';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/stat-card';
import { RankBars } from '@/components/charts';
import { EmptyState, ErrorState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { del, get, post } from '@/lib/api';
import { num } from '@/lib/format';

interface Versions {
  totalUsers: number; reportingUsers: number; trustConfigured: boolean;
  versions: { appVersion: string; versionCode: number | null; users: number; activeWeek: number }[];
  signatures: { sha256: string; users: number; trusted: boolean; note: string }[];
}
const KEY = ['admin', 'versions'];
const SHA = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

export default function AppVersions() {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: KEY, queryFn: () => get<Versions>('/admin/app-versions') });
  const [marking, setMarking] = useState<{ sha256: string; note: string } | null>(null);
  const [unmarking, setUnmarking] = useState<string | null>(null);
  const mark = useAction((v: { sha256: string; note: string }) => post('/admin/signatures', v), { success: 'Marked as our genuine app.', invalidate: [KEY, ['admin', 'users']] });
  const unmark = useAction((sha: string) => del(`/admin/signatures/${encodeURIComponent(sha)}`), { success: 'Removed from the genuine list.', invalidate: [KEY, ['admin', 'users']] });

  if (isError) return <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>;
  const latest = data?.versions.find((v) => v.appVersion !== 'unknown');
  return (
    <>
      <PageHeader title="App versions" icon="PhoneAndroid" description="Which app version people use, and which signing keys are our genuine app."
        actions={<Button variant="tonal" icon="Add" onClick={() => setMarking({ sha256: '', note: '' })}>Add a key</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="People reporting" value={data?.reportingUsers} icon="Smartphone" tone="sky" loading={isLoading} hint={data ? `of ${num(data.totalUsers)} accounts` : undefined} />
        <StatCard label="On the newest version" value={latest?.users} icon="TrendingUp" tone="emerald" loading={isLoading} hint={latest ? `Version ${latest.appVersion}` : undefined} />
        <StatCard label="Active this week" value={data?.versions.reduce((a, v) => a + v.activeWeek, 0)} icon="Timeline" tone="violet" loading={isLoading} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><div><CardTitle>Versions in use</CardTitle><CardDescription>Latest phone of each person</CardDescription></div></CardHeader>
          <CardBody>
            {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-7" />)}</div>
              : !data?.versions.length ? <EmptyState icon="PhoneAndroid" title="No reports yet" className="py-8" />
              : <RankBars unit="people" data={data.versions.map((v) => ({ name: `${v.appVersion}${v.versionCode ? ` (${v.versionCode})` : ''}`, value: v.users }))} />}
          </CardBody>
        </Card>
        <Card>
          <CardHeader><div><CardTitle>Signing keys</CardTitle><CardDescription>Phones with a key not on the genuine list show "Changed app".</CardDescription></div></CardHeader>
          <CardBody className="px-2 pb-2">
            {isLoading ? <div className="space-y-2 p-3">{Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
              : !data?.signatures.length ? <EmptyState icon="Key" title="No keys reported yet" className="py-8" />
              : (
                <ul className="divide-y">
                  {data.signatures.map((s) => (
                    <li key={s.sha256} className="flex items-start gap-3 px-3 py-3">
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${s.trusted ? 'bg-positive-soft text-positive' : 'bg-warning-soft text-warning'}`}><Icon name={s.trusted ? 'Shield' : 'Key'} size={20} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-medium">{s.note || (s.trusted ? 'Genuine' : 'Unknown key')}
                          <Badge tone={s.trusted ? 'positive' : 'warning'}>{s.trusted ? 'Genuine' : 'Not on the list'}</Badge></p>
                        <p className="mt-0.5 break-all font-mono text-[11px] text-muted-foreground">{s.sha256}</p>
                        <p className="text-xs text-muted-foreground">{num(s.users)} people</p>
                      </div>
                      {s.trusted ? <Button size="sm" variant="ghost" onClick={() => setUnmarking(s.sha256)}>Remove</Button>
                        : <Button size="sm" variant="tonal" onClick={() => setMarking({ sha256: s.sha256, note: '' })}>Mark genuine</Button>}
                    </li>
                  ))}
                </ul>
              )}
          </CardBody>
        </Card>
      </div>

      <Dialog open={Boolean(marking)} onOpenChange={(o) => !o && setMarking(null)} title="Mark a key as genuine"
        description="Only add keys you own: the Play Store app signing key, and your own build keys."
        footer={<><Button variant="ghost" onClick={() => setMarking(null)}>Cancel</Button>
          <Button loading={mark.isPending} disabled={!marking || !SHA.test(marking.sha256)} onClick={() => marking && mark.mutate(marking, { onSuccess: () => setMarking(null) })}>Mark genuine</Button></>}>
        {marking && (
          <div className="space-y-4">
            <Field label="SHA-256 fingerprint" error={marking.sha256 && !SHA.test(marking.sha256) ? 'Paste the 32 pairs, like AB:CD:…' : undefined}>
              <Input value={marking.sha256} className="font-mono text-xs" onChange={(e) => setMarking({ ...marking, sha256: e.target.value.trim().toUpperCase() })} />
            </Field>
            <Field label="Note" optional><Input value={marking.note} onChange={(e) => setMarking({ ...marking, note: e.target.value })} placeholder="e.g. Play app signing key" maxLength={100} /></Field>
          </div>
        )}
      </Dialog>
      <Confirm open={Boolean(unmarking)} onOpenChange={(o) => !o && setUnmarking(null)} tone="danger" title="Remove this key from the genuine list?"
        body="Phones with this key will show 'Changed app', and shared job links stop opening the app for them." confirmLabel="Remove" onConfirm={() => unmarking && unmark.mutateAsync(unmarking)} />
    </>
  );
}
