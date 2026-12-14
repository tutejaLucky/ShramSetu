import type { ReactNode } from 'react';
import * as M from '@radix-ui/react-dropdown-menu';
import { Icon, type IconName } from '@/components/icons';
import { cn } from '@/lib/utils';

export interface MenuItem { label: string; icon?: IconName; onSelect: () => void; danger?: boolean; disabled?: boolean; hidden?: boolean }

export function Menu({ trigger, items, align = 'end', label }: { trigger?: ReactNode; items: MenuItem[]; align?: 'start' | 'end'; label?: string }) {
  const visible = items.filter((i) => !i.hidden);
  if (!visible.length) return null;
  return (
    <M.Root modal={false}>
      <M.Trigger asChild>
        {trigger ?? (
          <button type="button" aria-label={label ?? 'More actions'} onClick={(e) => e.stopPropagation()}
            className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground">
            <Icon name="MoreVert" />
          </button>
        )}
      </M.Trigger>
      <M.Portal>
        <M.Content align={align} sideOffset={6} onClick={(e) => e.stopPropagation()}
          className="z-50 min-w-[190px] overflow-hidden rounded-lg border bg-card p-1 shadow-lift data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          {visible.map((i) => (
            <M.Item key={i.label} disabled={i.disabled} onSelect={i.onSelect}
              className={cn('flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none data-[disabled]:pointer-events-none data-[highlighted]:bg-accent data-[disabled]:opacity-50',
                i.danger && 'text-negative data-[highlighted]:bg-negative-soft')}>
              {i.icon && <Icon name={i.icon} size={18} />}
              {i.label}
            </M.Item>
          ))}
        </M.Content>
      </M.Portal>
    </M.Root>
  );
}
