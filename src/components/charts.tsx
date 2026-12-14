// Small charts drawn with plain SVG and CSS: no chart library, so pages stay light.
import { memo } from 'react';
import { num } from '@/lib/format';
import { HUE, cycleHue } from '@/lib/palette';
import { cn } from '@/lib/utils';

/** Vertical bars with labels under each bar (e.g. applicants over the last 7 days). */
export const Bars = memo(function Bars({ data, height = 160, className }: { data: { label: string; value: number }[]; height?: number; className?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={cn('flex items-end gap-2 sm:gap-3', className)} style={{ height }} role="img"
      aria-label={data.map((d) => `${d.label}: ${d.value}`).join(', ')}>
      {data.map((d, i) => {
        const h = Math.max(4, (d.value / max) * (height - 40));
        const last = i === data.length - 1;
        return (
          <div key={d.label} className="group flex flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-xs font-semibold tabular-nums text-muted-foreground group-hover:text-foreground">{num(d.value)}</span>
            <div className={cn('w-full max-w-[44px] rounded-t-md transition-all duration-500',
              last ? 'bg-gradient-to-t from-primary via-brand-cyan to-sky-400 shadow-md shadow-teal-500/25' : HUE[cycleHue(i, 1)].column)} style={{ height: h }} />
            <span className={cn('text-[11px] font-medium', last ? 'text-foreground' : 'text-muted-foreground')}>{d.label}</span>
          </div>
        );
      })}
    </div>
  );
});

/** Ranked horizontal bars (e.g. workers per skill). */
export const RankBars = memo(function RankBars({ data, unit, onPick, offset = 0 }: {
  data: { name: string; value: number }[]; unit?: string; onPick?: (name: string) => void;
  /** Where the row colours start, so two charts side by side do not look the same. */
  offset?: number;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-2.5">
      {data.map((d, i) => {
        const hue = HUE[cycleHue(i, offset)];
        const inner = (
          <>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 font-medium"><span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', hue.bar)} aria-hidden /><span className="truncate">{d.name}</span></span>
              <span className={cn('shrink-0 font-semibold tabular-nums', hue.icon)}>{num(d.value)}{unit ? ` ${unit}` : ''}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={cn('h-full rounded-full transition-all duration-700', hue.bar)} style={{ width: `${(d.value / max) * 100}%` }} />
            </div>
          </>
        );
        return (
          <li key={d.name}>
            {onPick ? <button type="button" onClick={() => onPick(d.name)} className="w-full rounded-md text-left hover:opacity-80">{inner}</button> : inner}
          </li>
        );
      })}
    </ul>
  );
});

/** Ring split into parts (e.g. workers vs employers). */
export const Donut = memo(function Donut({ parts, size = 132, label }: { parts: { name: string; value: number; color: string }[]; size?: number; label?: string }) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  const r = 42; const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={parts.map((p) => `${p.name}: ${p.value}`).join(', ')}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="12" />
        {total > 0 && parts.map((p) => {
          const len = (p.value / total) * c;
          const el = <circle key={p.name} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="12"
            strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 50 50)" strokeLinecap="butt" className="transition-all duration-700" />;
          offset += len;
          return el;
        })}
        <text x="50" y="48" textAnchor="middle" className="fill-foreground" style={{ fontSize: 18, fontWeight: 700 }}>{num(total)}</text>
        {label && <text x="50" y="62" textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 8 }}>{label}</text>}
      </svg>
      <ul className="space-y-2 text-sm">
        {parts.map((p) => (
          <li key={p.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
            <span className="text-muted-foreground">{p.name}</span>
            <span className="font-semibold tabular-nums">{num(p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
});
