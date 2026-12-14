import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Confirm } from '@/components/ui/confirm';
import { Segmented } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/states';
import { Icon } from '@/components/icons';
import { useAction } from '@/app/queries';
import { get, patch } from '@/lib/api';
import { ago, titleCase } from '@/lib/format';
import type { Verification } from '@/lib/types';

type Subject = 'worker' | 'company';

export default function Verifications() {
  const [subject, setSubject] = useState<Subject>('worker');
  const [rejecting, setRejecting] = useState<Verification | null>(null);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'verifications', subject], queryFn: () => get<Verification[]>('/admin/verifications', { subject }),
    staleTime: 0, // document links expire after 10 minutes
  });
  const refresh = [['admin', 'verifications'], ['admin', 'stats']];
  const approve = useAction((v: Verification) => patch(`/admin/verifications/${v.id}`, { approve: true }), { success: (_r, v) => `${v.name || 'They'} now show a verified badge.`, invalidate: refresh });
  const reject = useAction(({ v, reason }: { v: Verification; reason: string }) => patch(`/admin/verifications/${v.id}`, { approve: false, reason }), { success: 'Rejected. They were told why.', invalidate: refresh });

  return (
    <>
      <PageHeader title="ID verification" icon="VerifiedUser" description="Check each document against the name, then approve or reject. Document links work for 10 minutes." />
      <Segmented className="mb-4" label="Who" value={subject} onChange={setSubject} items={[{ value: 'worker', label: 'Workers' }, { value: 'company', label: 'Employers' }]} />
      {isError ? <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>
        : isLoading ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}</div>
        : !data?.length ? <Card><EmptyState icon="TaskAlt" title="Nothing waiting" text="New ID documents will show up here." /></Card>
        : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.map((v) => (
              <Card key={v.id} className="flex flex-col p-5">
                <div className="flex items-center gap-3">
                  <Avatar name={v.name} size={44} />
                  <div className="min-w-0"><p className="truncate font-semibold">{v.name || 'No name'}</p><p className="text-xs text-muted-foreground">Sent {ago(v.submittedAt)}</p></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {v.idType && <Badge tone="primary"><Icon name="Badge" size={14} />{titleCase(v.idType)}</Badge>}
                  {v.idLast4 && <Badge tone="outline">Ending {v.idLast4}</Badge>}
                </div>
                {v.documentUrl ? (
                  <a href={v.documentUrl} target="_blank" rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-dashed py-6 text-sm font-medium text-primary hover:bg-accent">
                    <Icon name="OpenInNew" size={18} />Open document
                  </a>
                ) : <p className="mt-4 rounded-lg bg-muted py-6 text-center text-sm text-muted-foreground">No document attached</p>}
                <div className="mt-4 flex gap-2">
                  <Button variant="danger-ghost" className="flex-1" icon="Block" onClick={() => setRejecting(v)}>Reject</Button>
                  <Button className="flex-1" icon="TaskAlt" loading={approve.isPending && approve.variables?.id === v.id} onClick={() => approve.mutate(v)}>Approve</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      <Confirm open={Boolean(rejecting)} onOpenChange={(o) => !o && setRejecting(null)} tone="danger" icon="Block" title={`Reject ${rejecting?.name || 'this document'}?`}
        body="They get a notification with your reason and can send a new document." reasonLabel="Reason" confirmLabel="Reject"
        onConfirm={(reason) => rejecting && reject.mutateAsync({ v: rejecting, reason })} />
    </>
  );
}
