import { memo } from 'react';
import { Icon } from './icons';
import { cn } from '@/lib/utils';

/** Pick several options from a list of chips (e.g. skills). Shows counts next to names. */
export const ChipPicker = memo(function ChipPicker({ options, selected, onChange, max = 10, label }: {
  options: { name: string; count?: number }[]; selected: string[]; onChange: (v: string[]) => void; max?: number; label: string;
}) {
  const toggle = (n: string) => onChange(selected.includes(n) ? selected.filter((x) => x !== n) : selected.length < max ? [...selected, n] : selected);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = selected.includes(o.name);
        return (
          <button key={o.name} type="button" aria-pressed={on} onClick={() => toggle(o.name)}
            className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors',
              on ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-primary/50 hover:bg-accent')}>
            {on && <Icon name="Check" size={15} />}
            {o.name}
            {o.count != null && <span className={cn('text-xs tabular-nums', on ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
});
