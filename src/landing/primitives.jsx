import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function useInView({ once = true, rootMargin = '0px 0px -2% 0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, rootMargin]);

  return [ref, inView];
}

export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} className={`lp-reveal ${inView ? 'is-in' : ''} ${className}`} style={{ '--d': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

export function ExternalLink({ href, className, children }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const VARIANTS = {
  solid: 'border-term bg-term text-ink hover:bg-term-bright hover:border-term-bright',
  ghost: 'border-line-strong bg-ink/40 text-paper hover:border-term hover:text-term',
  dark: 'border-ink bg-ink text-term hover:bg-ink-3',
  outlineDark: 'border-ink/40 text-ink hover:bg-ink/10',
};

export function Btn({ to, href, variant = 'solid', size = 'md', icon = true, className = '', children, ...rest }) {
  const sizing = size === 'sm' ? 'h-9 gap-2 px-4 text-[11px]' : 'h-12 gap-3 px-5 text-[13px]';
  const cls = `lp-spring-btn group inline-flex items-center whitespace-nowrap border font-mono font-medium uppercase tracking-[0.1em] ${sizing} ${VARIANTS[variant]} ${className}`;
  const body = (
    <>
      {children}
      {icon && (
        <ArrowUpRight
          aria-hidden="true"
          className={`lp-spring-icon ${size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} group-hover:-translate-y-0.5 group-hover:translate-x-0.5`}
          strokeWidth={2}
        />
      )}
    </>
  );
  if (to) return <Link to={to} className={cls} {...rest}>{body}</Link>;
  return <ExternalLink href={href} className={cls}>{body}</ExternalLink>;
}

export function SectionHead({ id, title, sub, className = '' }) {
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <h2 id={id} className="font-sans text-[clamp(2rem,4.6vw,3.5rem)] font-semibold leading-[1] tracking-[-0.035em] text-paper">
        {title}
      </h2>
      {sub && <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-dim">{sub}</p>}
    </Reveal>
  );
}

export function CountUp({ value, prefix = '', suffix = '', duration = 1400 }) {
  const [ref, inView] = useInView();
  const numRef = useRef(null);

  useEffect(() => {
    if (!inView || !numRef.current) return;
    const el = numRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = String(value);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref}>
      <span className="sr-only">{`${prefix}${value}${suffix}`}</span>
      <span aria-hidden="true">
        {prefix}
        <span ref={numRef}>0</span>
        {suffix}
      </span>
    </span>
  );
}
