import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Btn, ExternalLink } from './primitives';
import { DOCS_URL } from './data';
import LogoMark from '../components/app/LogoMark';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const LINKS = [
  { label: 'Features', to: '/#features' },
  { label: 'Network', to: '/#network' },
  { label: 'DNS Checker', to: '/dns-checker' },
  { label: 'Docs', href: DOCS_URL, external: true },
];

function NavItem({ link, className, onClick }) {
  if (link.to) return <Link to={link.to} className={className} onClick={onClick}>{link.label}</Link>;
  if (link.external) return <ExternalLink href={link.href} className={className}>{link.label}</ExternalLink>;
  return <a href={link.href} className={className} onClick={onClick}>{link.label}</a>;
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => (typeof window !== 'undefined' ? window.scrollY > 64 : false));
  const [authed, setAuthed] = useState(() => localStorage.getItem('sr_auth') === '1');

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/auth/me`, { credentials: 'include' })
      .then((r) => {
        if (!alive) return;
        setAuthed(r.ok);
        if (r.ok) localStorage.setItem('sr_auth', '1');
        else localStorage.removeItem('sr_auth');
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 32 : y > 64));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`lp-nav-wrap pointer-events-none fixed inset-x-0 top-0 z-40 ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="lp-nav-bar pointer-events-auto relative w-full">
        <div className="lp-nav-inner flex items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" className="flex shrink-0 items-center justify-self-start gap-2.5">
            <LogoMark className="size-[22px] text-paper" />
            <span className="font-serif-display text-[19px] text-paper">Stackryze DNS</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-4 md:flex lg:gap-7">
            {LINKS.map((l) => (
              <NavItem
                key={l.label}
                link={l}
                className="whitespace-nowrap rounded-md px-1 py-1 text-[13px] font-medium text-dim transition-colors duration-200 hover:text-paper"
              />
            ))}
          </nav>

          <div className="hidden items-center justify-self-end gap-2 md:flex">
            <Link
              to="/login"
              className="whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium text-dim transition-colors hover:bg-white/[0.05] hover:text-paper"
            >
              Sign in
            </Link>
            <Btn to={authed ? '/dashboard' : '/login'} size="sm" icon={false}>Get started</Btn>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="lp-mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-paper md:hidden"
          >
            {open ? <X className="h-4 w-4" strokeWidth={1.6} /> : <Menu className="h-4 w-4" strokeWidth={1.6} />}
          </button>
        </div>

        {open && (
          <nav
            id="lp-mobile-nav"
            aria-label="Mobile"
            className="lp-nav-menu-in absolute inset-x-2 top-[calc(100%+0.5rem)] rounded-xl border border-white/[0.08] bg-popover/95 shadow-[var(--shadow-elev-3)] backdrop-blur-md md:hidden"
          >
            <div className="smooth-stagger flex flex-col px-5 py-2">
              {LINKS.map((l) => (
                <NavItem
                  key={l.label}
                  link={l}
                  onClick={() => setOpen(false)}
                  className="border-b border-white/[0.07] py-3 text-sm font-medium text-dim hover:text-paper"
                />
              ))}
              <div className="flex gap-2 py-4">
                <Btn to="/login" size="sm" variant="ghost" icon={false} className="flex-1 justify-center">Sign in</Btn>
                <Btn to={authed ? '/dashboard' : '/login'} size="sm" className="flex-1 justify-center">Get started</Btn>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
