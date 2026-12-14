import { cn } from '@/lib/utils';

export interface TabItem<T extends string> { value: T; label: string; count?: number }

/** Segmented filter (single choice). Light and keyboard friendly (radio group semantics). */
export function Segmented<T extends string>({ items, value, onChange, className, label }: {
  items: TabItem<T>[]; value: T; onChange: (v: T) => void; className?: string; label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('scrollbar-thin inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1', className)}>
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} type="button" role="radio" aria-checked={on} onClick={() => onChange(t.value)}
            className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
              on ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
            {t.label}
            {t.count != null && (
              <span className={cn('rounded-full px-1.5 text-xs tabular-nums', on ? 'bg-primary-soft text-accent-foreground' : 'bg-background/70')}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
