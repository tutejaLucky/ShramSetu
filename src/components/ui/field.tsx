import { type ReactNode, useId, cloneElement, isValidElement, type ReactElement } from 'react';
import { cn } from '@/lib/utils';

interface FieldProps {
  label: string;
  children: ReactElement;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
}

/** Label, control, and error or hint text, wired up for screen readers. */
export function Field({ label, children, error, hint, optional, className }: FieldProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? msgId : undefined,
      })
    : children;
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-sm font-medium text-foreground">
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground">(optional)</span>}
      </label>
      {control}
      {(error || hint) && (
        <p id={msgId} className={cn('text-xs', error ? 'text-negative' : 'text-muted-foreground')}>{error || hint}</p>
      )}
    </div>
  );
}
