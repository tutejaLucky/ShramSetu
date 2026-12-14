import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/page';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/states';
import { TeamPanel } from '@/components/team-panels';
import { useMyCompany } from '@/app/useMyCompany';
import { get } from '@/lib/api';
import type { Branch, Team } from '@/lib/types';

export default function TeamPage() {
  const mine = useMyCompany();
  const team = useQuery({ queryKey: ['me', 'team'], queryFn: () => get<Team>('/companies/me/team') });
  const branches = useQuery({ queryKey: ['me', 'branches'], queryFn: () => get<Branch[]>('/companies/me/branches') });
  const err = team.error ?? branches.error;
  return (
    <>
      <PageHeader title="Team" icon="Groups" description={mine.isOwner ? 'Add branch managers and recruiters. They log in with their own mobile number or email.' : 'People in your branch.'} />
      {err ? <Card><ErrorState error={err} onRetry={() => { team.refetch(); branches.refetch(); }} /></Card>
        : team.isLoading || branches.isLoading ? <Skeleton className="h-72 rounded-xl" />
        : <div className="max-w-4xl"><TeamPanel base="/companies/me" team={team.data!} branches={(branches.data ?? []).filter((b) => mine.isOwner || b.id === mine.company?.myBranchId)} refresh={[['me']]} /></div>}
    </>
  );
}
