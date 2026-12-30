import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const TONE = { danger: 'bg-danger-soft text-danger', warning: 'warning-line text-warning', success: 'bg-success-soft text-success' };

/** A line that says something went wrong, needs a look, or worked. Pass `role="alert"` when it must be read out at once. */
export const Notice = ({ tone, className, ...props }: HTMLAttributes<HTMLParagraphElement> & { tone: keyof typeof TONE }) => (
  <p className={cn('break-words rounded-md px-4 py-3 text-[15px] leading-normal', TONE[tone], className)} {...props} />
);
