import { forwardRef, useState } from 'react';
import { Icon } from '@/components/icons';
import { Input, type InputProps } from './input';

/** A password field with a show/hide button. Props (id, aria-*) go to the input, so it works inside Field. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type'>>(({ className, ...props }, ref) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input ref={ref} icon="Lock" type={show ? 'text' : 'password'} className={`pr-11 ${className ?? ''}`} {...props} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-accent">
        <Icon name={show ? 'VisibilityOff' : 'Visibility'} size={18} />
      </button>
    </div>
  );
});
PasswordInput.displayName = 'PasswordInput';
