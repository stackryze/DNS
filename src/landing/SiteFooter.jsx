import React from 'react';
import { Link } from 'react-router-dom';
import { Github } from 'lucide-react';
import { ExternalLink } from './primitives';
import LogoMark from '../components/app/LogoMark';
import { DOCS_URL, GITHUB_URL } from './data';

const COLS = [
  {
    title: 'Product',
    links: [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'DNS Checker', to: '/dns-checker' },
      { label: 'Docs', href: DOCS_URL },
      { label: 'Status', href: 'https://status.stackryze.com' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Stackryze', href: 'https://stackryze.com' },
      { label: 'Domains', href: 'https://domain.stackryze.com' },
      { label: 'GitHub', href: GITHUB_URL },
      { label: 'Sponsor', href: 'https://github.com/sponsors/sudheerbhuvana/' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', to: '/terms' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Acceptable Use', to: '/aup' },
      { label: 'Report Abuse', to: '/abuse' },
    ],
  },
];

const MONO = {
  link: 'font-mono text-[12px] text-dim transition-colors duration-200 hover:text-term',
  brand: 'font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-paper',
  blurb: 'font-mono text-[12px] leading-relaxed text-dim',
  heading: 'font-mono text-[11px] font-normal uppercase tracking-[0.18em] text-paper',
  meta: 'font-mono text-[11px] uppercase tracking-[0.1em] text-dim',
};

const SANS = {
  link: 'text-[13px] text-dim transition-colors duration-200 hover:text-paper',
  brand: 'text-[15px] font-semibold text-paper',
  blurb: 'text-sm leading-relaxed text-dim',
  heading: 'font-sans text-[13px] font-semibold leading-normal tracking-normal text-paper',
  meta: 'text-xs text-dim',
};

export default function SiteFooter({ sans = true }) {
  const t = sans ? SANS : MONO;

  return (
    <footer className="relative z-10">
      <div className="lp-container">
        <div className="grid gap-px md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="px-2 py-12 md:px-0">
            <Link to="/" className="flex items-center gap-2.5">
              <LogoMark className="size-[22px] text-paper" />
              <span className="font-serif-display text-[19px] text-paper">Stackryze DNS</span>
            </Link>
            <p className={`mt-5 max-w-xs ${t.blurb}`}>
              Free, open-source, globally distributed authoritative DNS for developers.
            </p>
          </div>
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="px-2 py-12 md:px-6">
              <h2 className={t.heading}>{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link to={l.to} className={t.link}>{l.label}</Link>
                    ) : (
                      <ExternalLink href={l.href} className={t.link}>{l.label}</ExternalLink>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="overflow-hidden border-t border-white/[0.07] px-4 pt-8 pb-3 sm:px-6 sm:pt-12 sm:pb-4"
        >
          <span className="lp-footer-wordmark">Stackryze</span>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] px-2 py-6 sm:flex-row sm:items-center md:px-0">
          <p className={t.meta}>© 2026 Stackryze DNS. All rights reserved.</p>
          <ExternalLink
            href={GITHUB_URL}
            className={`inline-flex items-center gap-2 transition-colors hover:text-paper ${t.meta}`}
          >
            <Github aria-hidden="true" className="h-3.5 w-3.5" />
            Open source
          </ExternalLink>
        </div>
      </div>
    </footer>
  );
}
