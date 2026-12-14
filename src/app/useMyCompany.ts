import { useQuery } from '@tanstack/react-query';
import { ApiError, get } from '@/lib/api';
import type { MyCompany } from '@/lib/types';

/** The signed-in employer's company and role. `notRegistered` is true until the company is set up. */
export function useMyCompany(enabled = true) {
  const q = useQuery({
    queryKey: ['me', 'company'], queryFn: () => get<MyCompany>('/companies/me'),
    enabled, staleTime: 5 * 60_000, retry: (n, e) => !(e instanceof ApiError && e.status === 404) && n < 2,
  });
  const notRegistered = q.error instanceof ApiError && q.error.status === 404;
  const role = q.data?.myRole;
  return { ...q, company: q.data, notRegistered, isOwner: role === 'owner', canManageTeam: role === 'owner' || role === 'branch_manager' };
}
