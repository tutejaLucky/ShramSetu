import { memo, useState } from 'react';
import { cn } from '@/lib/utils';
import { initials } from '@/lib/format';

const COLORS = ['bg-teal-100 text-teal-800', 'bg-cyan-100 text-cyan-800', 'bg-emerald-100 text-emerald-800', 'bg-amber-100 text-amber-800', 'bg-sky-100 text-sky-800', 'bg-rose-100 text-rose-800'];
const colorOf = (s: string) => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

export const Avatar = memo(function Avatar({ name, src, size = 36, className }: { name?: string | null; src?: string | null; size?: number; className?: string }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.38) };
  if (src && !broken) {
    return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} style={style}
      className={cn('shrink-0 rounded-full bg-muted object-cover', className)} />;
  }
  return (
    <span style={style} aria-hidden="true"
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', colorOf(name || '?'), className)}>
      {initials(name)}
    </span>
  );
});
