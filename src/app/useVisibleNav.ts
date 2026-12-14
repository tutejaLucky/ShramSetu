import { useAuth } from './auth';
import { NAV, type NavGroup } from './nav';
import { useMyCompany } from './useMyCompany';

/** The menu the signed-in person may see. The sidebar and the header search both use it, so they always agree. */
export function useVisibleNav(): { role: 'admin' | 'company'; groups: NavGroup[] } {
  const { user } = useAuth();
  const role = user?.role === 'admin' ? 'admin' : 'company';
  const mine = useMyCompany(role === 'company');
  const hidden = (to: string) => role === 'company' && (
    (mine.notRegistered && to !== '/' && to !== '/company') ||
    (!mine.isOwner && (to === '/branches' || (to === '/company' && !mine.notRegistered))) ||
    (!mine.canManageTeam && to === '/team'));
  const groups = NAV[role]
    .map((g) => ({ ...g, items: g.items.filter((it) => !hidden(it.to)) }))
    .filter((g) => g.items.length);
  return { role, groups };
}
