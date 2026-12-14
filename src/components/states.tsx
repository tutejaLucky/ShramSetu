import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { Button } from './ui/button';
import { errorText } from '@/lib/api';
import { cn } from '@/lib/utils';

export function EmptyState({ icon = 'Inbox', title, text, action, className }: { icon?: IconName; title: string; text?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Icon name={icon} size={30} />
      </div>
      <p className="text-base font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)} role="alert">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-negative-soft text-negative">
        <Icon name="ErrorOutline" size={30} />
      </div>
      <p className="text-base font-semibold">Could not load this</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{errorText(error)}</p>
      {onRetry && <Button className="mt-5" variant="outline" icon="Refresh" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

/** Thin moving bar at the top while something reloads in the background. */
export function TopProgress({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 overflow-hidden bg-primary-soft" role="progressbar" aria-label="Loading">
      <div className="h-full w-2/5 animate-progress bg-gradient-to-r from-brand via-brand-cyan to-brand-bright" />
    </div>
  );
}
