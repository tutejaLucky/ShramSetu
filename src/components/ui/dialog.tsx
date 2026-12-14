import type { ReactNode } from 'react';
import * as D from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/icons';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** 'side' slides in from the right (for details and long forms). */
  variant?: 'center' | 'side';
  width?: string;
}

export function Dialog({ open, onOpenChange, title, description, children, footer, variant = 'center', width }: DialogProps) {
  const side = variant === 'side';
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-brand-deep/35 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <D.Content
          className={cn(
            'fixed z-50 flex max-h-[100dvh] flex-col bg-card shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out',
            side
              ? 'inset-y-0 right-0 w-full data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:rounded-l-2xl'
              : 'left-1/2 top-1/2 max-h-[90dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            width ?? (side ? 'sm:max-w-xl' : 'max-w-lg'),
          )}
        >
          <div className="flex items-start gap-3 border-b px-6 py-4">
            <div className="min-w-0 flex-1">
              <D.Title className="text-lg font-semibold leading-snug">{title}</D.Title>
              {description ? <D.Description className="mt-0.5 text-sm text-muted-foreground">{description}</D.Description>
                : <D.Description className="sr-only">{title}</D.Description>}
            </div>
            <D.Close className="-mr-2 rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Close">
              <Icon name="Close" />
            </D.Close>
          </div>
          <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-5">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-background/60 px-6 py-3.5">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
