import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '@/components/icons';
import { Spinner } from './spinner';

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[background,color,box-shadow,transform] active:scale-[.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow-lift',
        tonal: 'bg-primary-soft text-accent-foreground hover:bg-primary-soft/70',
        outline: 'border border-input bg-card text-foreground hover:bg-accent hover:text-accent-foreground',
        ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
        danger: 'bg-negative text-white shadow-sm hover:bg-negative/90',
        'danger-ghost': 'text-negative hover:bg-negative-soft',
        link: 'h-auto rounded-none p-0 text-primary underline-offset-4 hover:underline',
      },
      size: { default: 'h-10 px-5', sm: 'h-8 px-3.5 text-xs', lg: 'h-12 px-7 text-base', icon: 'h-9 w-9 rounded-full' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows a spinner and blocks clicks. */
  loading?: boolean;
  icon?: IconName;
  trailing?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, loading, icon, trailing, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    const iconSize = size === 'sm' ? 16 : 18;
    if (asChild) return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props}>{children}</Comp>;
    return (
      <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading}
        aria-busy={loading || undefined} {...props}>
        {loading ? <Spinner size={iconSize} /> : icon ? <Icon name={icon} size={iconSize} /> : null}
        {children}
        {trailing}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { buttonVariants };
