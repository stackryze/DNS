import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Panel({ id, className, children }) {
  return (
    <section
      id={id}
      className={cn('scroll-mt-20 overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-sm', className)}
    >
      {children}
    </section>
  );
}

export function PanelHeader({ title, description, action, icon: Icon }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />}
        <div className="min-w-0">
          <h2 className="font-sans text-[13px] font-semibold leading-normal tracking-normal text-foreground">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function PanelLink({ to, children }) {
  return (
    <Link
      to={to}
      className="rounded-md px-2 py-1 text-[13px] font-medium text-foreground/90 transition-colors hover:bg-accent hover:text-foreground"
    >
      {children}
    </Link>
  );
}

/** Clickable list row with leading icon, label and trailing value + chevron. */
export function PanelRow({ to, href, icon: Icon, label, value, mono = false }) {
  const className = 'group flex h-[46px] items-center justify-between gap-3 px-4 text-[13px] transition-colors hover:bg-accent/40';
  const content = (
    <>
      <span className="flex min-w-0 items-center gap-2.5 text-foreground/90">
        <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        <span className={cn('truncate', mono && 'font-mono text-[12.5px]')}>{label}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 font-medium tabular-nums">
        {value}
        <ChevronRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </span>
    </>
  );
  if (href) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>;
  }
  return <Link to={to} className={className}>{content}</Link>;
}

export function PanelEmpty({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2.5 px-4 py-4 text-[13px] text-muted-foreground">
      <Icon className="size-4 shrink-0" strokeWidth={1.75} />
      <span>{children}</span>
    </div>
  );
}

export function Banner({ tone = 'warning', icon: Icon, title, children }) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[13px]',
        tone === 'warning'
          ? 'border-amber-500/30 bg-amber-500/[0.07] text-amber-300'
          : 'border-destructive/40 bg-destructive/[0.07] text-destructive',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className={cn(title && 'mt-0.5 opacity-90')}>{children}</div>
      </div>
    </div>
  );
}
