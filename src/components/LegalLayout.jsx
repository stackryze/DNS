import { Link, useLocation } from 'react-router-dom';
import '../landing/landing.css';
import SiteHeader from '../landing/SiteHeader';
import SiteFooter from '../landing/SiteFooter';

export function Section({ title, children }) {
  return (
    <section className="space-y-3 border-t border-line pt-8">
      <h2 className="text-lg font-semibold leading-snug tracking-tight text-paper">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-dim">{children}</div>
    </section>
  );
}

const legalNav = [
  { to: '/terms', label: 'Terms' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/aup', label: 'Acceptable Use' },
  { to: '/abuse', label: 'Report Abuse' },
];

export default function LegalLayout({ title, updated, children }) {
  const { pathname } = useLocation();

  return (
    <div className="lp lp-onyx relative flex min-h-[100dvh] flex-col bg-ink font-sans text-paper antialiased">
      <SiteHeader />

      <main className="flex-1 border-b border-line pt-[4.5rem]">
        <div className="lp-container">
          <div className="border-x border-line px-6 py-14 sm:px-10 sm:py-20">
            <div className="mx-auto max-w-3xl">
              <div className="border-b border-line pb-8">
                <p className="text-sm font-medium text-term">Legal</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-paper sm:text-5xl">
                  {title}
                </h1>
                <p className="mt-3 text-sm text-dim">Last updated {updated}</p>
              </div>

              <nav aria-label="Legal pages" className="mt-6 flex flex-wrap gap-3">
                {legalNav.map((item) => {
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={`lp-tab-btn text-sm font-medium ${active ? 'is-active' : ''}`}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-dim">
                {children}
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter sans />
    </div>
  );
}
