import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/** A short tag, 13px. It carries its meaning in words, not only colour. `agent` is for what the agent offers or does. */
const badgeVariants = cva('inline-flex min-h-6 max-w-full items-center gap-1 rounded-sm px-2 py-0.5 text-[13px] font-medium leading-tight', {
  variants: {
    tone: {
      neutral: 'bg-quiet text-ink',
      agent: 'bg-accent-soft text-ink',
      success: 'bg-success-soft text-success',
      warning: 'warning-line text-warning',
      danger: 'bg-coral text-on-accent',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export const Badge = ({ className, tone, ...props }: BadgeProps) => <span className={cn(badgeVariants({ tone }), className)} {...props} />;
