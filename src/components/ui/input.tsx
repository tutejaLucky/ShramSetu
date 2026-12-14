import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '@/components/icons';

const base = 'w-full rounded-md border border-input bg-card px-3.5 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/70 hover:border-primary/50 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-negative';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> { icon?: IconName }

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, icon, ...props }, ref) =>
  icon ? (
    <div className="relative">
      <Icon name={icon} size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input ref={ref} className={cn(base, 'h-10 pl-10', className)} {...props} />
    </div>
  ) : (
    <input ref={ref} className={cn(base, 'h-10', className)} {...props} />
  ));
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(base, 'min-h-[96px] resize-y py-2.5 leading-relaxed', className)} {...props} />
));
Textarea.displayName = 'Textarea';

/** A native select styled like the inputs: light, accessible and works well on phones. */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...props }, ref) => (
  <div className="relative">
    <select ref={ref} className={cn(base, 'h-10 cursor-pointer appearance-none pr-9', className)} {...props}>{children}</select>
    <Icon name="ExpandMore" size={20} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
  </div>
));
Select.displayName = 'Select';
