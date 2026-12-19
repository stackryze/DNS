import React from "react";
import { cn } from "../../lib/utils";

export const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-9 w-full rounded-lg border border-input bg-white/[0.03] px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 transition-[border-color,background-color,box-shadow] duration-200 hover:border-white/20 focus:outline-none focus-visible:border-white/30 focus-visible:bg-white/[0.05] focus-visible:ring-4 focus-visible:ring-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
