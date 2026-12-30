import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/** 44px high, 10px radius, a dark outline and a small shadow; on a dark panel both are off. The main action is gold, the one that deletes is coral. A pressed button goes down a pixel. */
export const buttonVariants = cva(
  'inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-base font-medium leading-none no-underline transition-[color,background-color,border-color,box-shadow,translate] duration-150 ease-calm hover:no-underline active:translate-y-px disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'border-[1.5px] border-edge bg-accent text-on-accent shadow-lift hover:bg-accent-hover active:shadow-lift-down',
        secondary: 'border-[1.5px] border-edge-line bg-surface text-ink shadow-lift hover:bg-quiet active:shadow-lift-down',
        ghost: 'px-2.5 text-ink hover:bg-ink/6',
        danger: 'border-[1.5px] border-edge-line bg-transparent text-danger shadow-lift hover:bg-danger-soft active:shadow-lift-down',
        remove: 'border-[1.5px] border-edge bg-coral text-on-accent shadow-lift hover:bg-coral-hover active:shadow-lift-down',
      },
    },
    defaultVariants: { variant: 'primary' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, asChild, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp ref={ref} className={cn(buttonVariants({ variant }), className)} {...(asChild ? {} : { type: 'button' })} {...props} />;
});
Button.displayName = 'Button';
