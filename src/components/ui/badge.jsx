import React from 'react';
import { cn } from '../../lib/utils';

const variants = {
  default: 'bg-white/[0.06] text-dim ring-white/10',
  primary: 'bg-term/10 text-term ring-term/20',
  success: 'bg-term/10 text-term ring-term/20',
  warning: 'bg-warning/10 text-warning ring-warning/20',
  destructive: 'bg-destructive/10 text-destructive ring-destructive/25',
  outline: 'bg-transparent text-paper ring-line-strong',
};

export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ring-1 ring-inset',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
