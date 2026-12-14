import { memo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './icons';
import { Skeleton } from './ui/skeleton';
import { num } from '@/lib/format';
import { HUE, type Hue } from '@/lib/palette';
import { cn } from '@/lib/utils';

/** Older status names still used by some pages, mapped to a colour. */
const LEGACY = { primary: 'teal', positive: 'emerald', warning: 'amber', negative: 'rose', neutral: 'indigo' } as const satisfies Record<string, Hue>;
type Tone = Hue | keyof typeof LEGACY;
const hueOf = (t: Tone): Hue => (t in LEGACY ? LEGACY[t as keyof typeof LEGACY] : (t as Hue));

interface StatCardProps {
  label: string; value?: number | null; icon: IconName; tone?: Tone;
  hint?: ReactNode; to?: string; loading?: boolean;
  /** Marks the card as needing someone to act (shows a small pulsing dot). */
  alert?: boolean;
}

export const StatCard = memo(function StatCard({ label, value, icon, tone = 'teal', hint, to, loading, alert }: StatCardProps) {
  const h = HUE[hueOf(tone)];
  const body = (
    <>
      <span className={cn('pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-opacity', h.glow)} aria-hidden />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', h.tile)}><Icon name={icon} size={22} /></span>
      </div>
      {loading ? <Skeleton className="relative mt-2 h-8 w-20" /> : <p className="relative mt-1 text-3xl font-bold tabular-nums tracking-tight">{num(value)}</p>}
      {(hint || alert) && (
        <div className="relative mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          {alert && (
            <span className="relative flex h-2 w-2" aria-label="Needs action">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
            </span>
          )}
          {hint}
        </div>
      )}
    </>
  );
  const cls = 'relative block overflow-hidden rounded-xl border bg-card p-5 shadow-card transition-all';
  return to ? (
    <Link to={to} className={cn(cls, 'group hover:-translate-y-0.5 hover:shadow-lift', h.hover)}>{body}</Link>
  ) : (
    <div className={cls}>{body}</div>
  );
});
