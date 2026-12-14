import { memo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './icons';
import { Skeleton } from './ui/skeleton';
import { num } from '@/lib/format';
import { cn } from '@/lib/utils';

const TONES = {
  primary: 'bg-primary-soft text-primary',
  positive: 'bg-positive-soft text-positive',
  warning: 'bg-warning-soft text-warning',
  negative: 'bg-negative-soft text-negative',
  neutral: 'bg-neutral-soft text-neutral',
};

interface StatCardProps {
  label: string; value?: number | null; icon: IconName; tone?: keyof typeof TONES;
  hint?: ReactNode; to?: string; loading?: boolean;
}

export const StatCard = memo(function StatCard({ label, value, icon, tone = 'primary', hint, to, loading }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', TONES[tone])}><Icon name={icon} size={22} /></span>
      </div>
      {loading ? <Skeleton className="mt-2 h-8 w-20" /> : <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight">{num(value)}</p>}
      {hint && <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div>}
    </>
  );
  const cls = 'block rounded-xl border bg-card p-5 shadow-card transition-all';
  return to ? (
    <Link to={to} className={cn(cls, 'group hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift')}>{body}</Link>
  ) : (
    <div className={cls}>{body}</div>
  );
});
