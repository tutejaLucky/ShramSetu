import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/icons';
import { cn } from '@/lib/utils';

type Kind = 'success' | 'error' | 'info';
interface Toast { id: number; kind: Kind; text: string }
interface ToastApi { success: (t: string) => void; error: (t: string) => void; info: (t: string) => void }

const Ctx = createContext<ToastApi | null>(null);

/** Small, dependency-free toasts. Errors stay longer than successes. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const seq = useRef(0);
  const remove = useCallback((id: number) => setItems((x) => x.filter((t) => t.id !== id)), []);
  const push = useCallback((kind: Kind, text: string) => {
    const id = ++seq.current;
    setItems((x) => [...x.slice(-3), { id, kind, text }]);
    setTimeout(() => remove(id), kind === 'error' ? 6000 : 3500);
  }, [remove]);
  const api = useMemo<ToastApi>(() => ({
    success: (t) => push('success', t), error: (t) => push('error', t), info: (t) => push('info', t),
  }), [push]);
  return (
    <Ctx.Provider value={api}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:pr-6" aria-live="polite">
          {items.map((t) => (
            <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'}
              className={cn('pointer-events-auto flex w-full max-w-sm animate-fade-in items-start gap-3 rounded-lg px-4 py-3 text-sm font-medium shadow-lift',
                t.kind === 'error' ? 'bg-negative text-white' : t.kind === 'success' ? 'bg-brand-deep text-white' : 'bg-foreground text-background')}>
              <Icon name={t.kind === 'error' ? 'ErrorOutline' : t.kind === 'success' ? 'CheckCircle' : 'Info'} size={20} className="mt-px shrink-0" />
              <span className="flex-1">{t.text}</span>
              <button onClick={() => remove(t.id)} aria-label="Dismiss" className="-mr-1 rounded-full p-0.5 opacity-80 hover:opacity-100"><Icon name="Close" size={18} /></button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </Ctx.Provider>
  );
}

export function useToast() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useToast must be used inside ToastProvider');
  return v;
}
