import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/states';
import { BranchesPanel } from '@/components/team-panels';
import { get } from '@/lib/api';
import type { Branch } from '@/lib/types';

export default function Branches() {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['me', 'branches'], queryFn: () => get<Branch[]>('/companies/me/branches') });
  return (
    <>
      <PageHeader title="Branches" icon="Store" description="Your offices and sites. Each branch can have its own manager and recruiters." />
      {isError ? <Card><ErrorState error={error} onRetry={() => refetch()} /></Card>
        : isLoading ? <Skeleton className="h-72 rounded-xl" />
        : <div className="max-w-4xl"><BranchesPanel base="/companies/me" branches={data ?? []} refresh={[['me']]} /></div>}
    </>
  );
}
