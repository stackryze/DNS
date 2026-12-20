import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Btn, Reveal } from './primitives';
import { useSession } from './use-session';

const FILTERS = ['All', 'Setup', 'Email'];
const ROW_SPRING = { type: 'spring', duration: 0.48, bounce: 0.24 };

const OPS_ITEMS = [
  {
    code: '01',
    title: 'Provider templates',
    sub: 'Connect Vercel, Netlify, GitHub Pages, Google Workspace, or Microsoft 365 in one click.',
    category: 'Setup',
    meta: 'One-click presets',
  },
  {
    code: '02',
    title: 'Live DNS import',
    sub: 'Scan any active domain and pull in the records you want when moving over.',
    category: 'Setup',
    meta: 'Auto-scan',
  },
  {
    code: '03',
    title: 'Bulk import & backup',
    sub: 'Paste a zone file or CSV to add many records at once, and export backups anytime.',
    category: 'Setup',
    meta: 'BIND & CSV',
  },
  {
    code: '04',
    title: 'Zone cloning',
    sub: 'Copy every record from one domain into another to set up matching environments fast.',
    category: 'Setup',
    meta: 'One-step copy',
  },
  {
    code: '05',
    title: 'SPF & DMARC builder',
    sub: 'Create clean email policies for Google Workspace, Microsoft 365, SES, and SendGrid.',
    category: 'Email',
    meta: 'Guided setup',
  },
  {
    code: '06',
    title: 'Health diagnostics',
    sub: 'Check your domain’s DNS, email setup, and website status in one click.',
    category: 'Email',
    meta: 'Live check',
  },
];

export default function FeatureIndex() {
  const authed = useSession();
  const [filter, setFilter] = useState('All');
  const [reduceMotion, setReduceMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const visible =
    filter === 'All' ? OPS_ITEMS : OPS_ITEMS.filter((item) => item.category === filter);

  return (
    <section aria-labelledby="feature-index-title" className="border-b border-white/[0.07]">
      <div className="lp-container py-24 lg:py-32">
        <Reveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-term">
                More tools
              </p>
              <h2
                id="feature-index-title"
                className="mt-2 font-sans text-[clamp(1.75rem,3.4vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-paper"
              >
                Less setup, fewer mistakes.
              </h2>
            </div>

            <Btn to={authed ? '/dashboard' : '/login'} size="sm" variant="solid" className="shrink-0 self-start sm:self-end">
              Open dashboard
            </Btn>
          </div>
        </Reveal>

        <Reveal delay={50} className="mt-10">
          <div role="group" aria-label="Filter tools" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const selected = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(f)}
                  className={`lp-tab-btn cursor-pointer ${selected ? 'is-active' : ''}`}
                >
                  <span>{f}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={80} className="mt-8">
          <ul className="overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-sm">
            {visible.map((item, i) => (
              <motion.li
                key={`${filter}-${item.code}`}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        opacity: { duration: 0.24, ease: 'easeOut', delay: i * 0.04 },
                        y: { ...ROW_SPRING, delay: i * 0.04 },
                      }
                }
                className="group grid grid-cols-1 gap-2 border-b border-white/[0.07] px-5 py-5 transition-colors duration-150 last:border-b-0 hover:bg-accent/40 md:grid-cols-[3rem_minmax(0,1.6fr)_6.5rem_10.5rem] md:items-center md:gap-6"
              >
                <span className="font-mono text-[12px] tabular-nums text-dim">
                  {item.code}
                </span>

                <div className="min-w-0">
                  <h3 className="font-sans text-[15px] font-semibold tracking-[-0.015em] text-paper">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-dim">
                    {item.sub}
                  </p>
                </div>

                <div>
                  <span className="inline-flex w-fit rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-0.5 text-[11.5px] font-medium text-dim">
                    {item.category}
                  </span>
                </div>

                <p className="text-[13px] text-paper/80 md:text-right">
                  {item.meta}
                </p>
              </motion.li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
