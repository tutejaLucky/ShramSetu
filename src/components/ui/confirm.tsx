import { useState, type ReactNode } from 'react';
import * as A from '@radix-ui/react-alert-dialog';
import { Button } from './button';
import { Textarea } from './input';
import { Icon, type IconName } from '@/components/icons';
import { cn } from '@/lib/utils';

interface ConfirmProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body?: ReactNode;
  confirmLabel: string;
  tone?: 'default' | 'danger';
  icon?: IconName;
  /** Asks for a reason (required) before confirming, e.g. when rejecting. */
  reasonLabel?: string;
  onConfirm: (reason: string) => unknown;
}

/** Asks before doing something that affects other people or cannot be undone. */
export function Confirm({ open, onOpenChange, title, body, confirmLabel, tone = 'default', icon, reasonLabel, onConfirm }: ConfirmProps) {
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState('');
  const danger = tone === 'danger';
  const go = async () => {
    setBusy(true);
    try { await onConfirm(reason.trim()); onOpenChange(false); setReason(''); } catch { /* the caller shows the error */ } finally { setBusy(false); }
  };
  return (
    <A.Root open={open} onOpenChange={(o) => { if (!busy) { onOpenChange(o); if (!o) setReason(''); } }}>
      <A.Portal>
        <A.Overlay className="fixed inset-0 z-50 bg-brand-deep/35 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <A.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card p-6 shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <div className={cn('mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full', danger ? 'bg-negative-soft text-negative' : 'bg-primary-soft text-primary')}>
            <Icon name={icon ?? (danger ? 'WarningAmber' : 'HelpOutline')} size={24} />
          </div>
          <A.Title className="text-lg font-semibold">{title}</A.Title>
          {body ? <A.Description asChild><div className="mt-1.5 text-sm text-muted-foreground">{body}</div></A.Description>
            : <A.Description className="sr-only">{title}</A.Description>}
          {reasonLabel && (
            <div className="mt-4 space-y-1.5">
              <label className="text-sm font-medium" htmlFor="confirm-reason">{reasonLabel}</label>
              <Textarea id="confirm-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} autoFocus
                placeholder="The person will see this reason" className="min-h-[80px]" />
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <A.Cancel asChild><Button variant="ghost" disabled={busy}>Cancel</Button></A.Cancel>
            <Button variant={danger ? 'danger' : 'default'} loading={busy} disabled={Boolean(reasonLabel) && reason.trim().length < 3} onClick={go}>
              {confirmLabel}
            </Button>
          </div>
        </A.Content>
      </A.Portal>
    </A.Root>
  );
}
