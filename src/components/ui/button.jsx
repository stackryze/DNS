import React from 'react';
import { cn } from '../../lib/utils';

const base =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-sans font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] select-none [&_svg]:shrink-0';

const variants = {
  primary:
    'border-transparent bg-paper text-ink shadow-[0_1px_0_rgb(255_255_255/0.25)_inset] hover:bg-white',
  secondary:
    'border-line bg-white/[0.06] text-paper hover:bg-white/[0.1]',
  outline:
    'border-line-strong bg-transparent text-paper hover:border-white/25 hover:bg-white/[0.04]',
  ghost:
    'border-transparent bg-transparent text-dim hover:bg-white/[0.06] hover:text-paper',
  destructive:
    'border-transparent bg-destructive text-destructive-foreground hover:brightness-110',
  link:
    'border-transparent bg-transparent text-term underline-offset-4 hover:underline p-0 h-auto',
};

const sizes = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-9 px-3.5 text-sm',
  lg: 'h-11 px-5 text-[15px]',
  icon: 'h-8 w-8 p-0',
};

export const Button = React.forwardRef(
  ({ className, variant = 'primary', size = 'md', asChild = false, children, ...props }, ref) => {
    const classes = cn(base, variants[variant], sizes[size], className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ref,
        className: cn(classes, children.props.className),
        ...props,
      });
    }
    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { variants as buttonVariants };
