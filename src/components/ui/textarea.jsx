import * as React from "react";
import { cn } from "../../lib/utils";

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-20 w-full rounded-lg border border-input bg-white/[0.03] px-3.5 py-2 text-sm text-foreground transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-muted-foreground/70 hover:border-white/20 focus:outline-none focus-visible:border-white/30 focus-visible:bg-white/[0.05] focus-visible:ring-4 focus-visible:ring-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
