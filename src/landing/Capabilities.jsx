import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, CalendarClock, Check, Pause, Play, Rocket, ShieldCheck, Webhook } from 'lucide-react';
import { SectionHead, useInView } from './primitives';
import { useSession } from './use-session';

const AUTO_ADVANCE_MS = 4000;
const PANEL_SPRING = { type: 'spring', duration: 0.62, bounce: 0.28 };
const ITEM_SPRING = { type: 'spring', duration: 0.54, bounce: 0.34 };

const TABS = [
  {
    id: 'deployments',
    label: 'Deployments',
    icon: Rocket,
    title: 'Review changes before they go live',
    body: 'Group edits together, preview what changes, publish once, and undo any update in one click.',
    bullets: [
      'Batch edits together',
      'Preview changes before publish',
      'Full change history',
      'One-click rollback',
    ],
  },
  {
    id: 'scheduling',
    label: 'Scheduling',
    icon: CalendarClock,
    title: 'Schedule changes & temporary records',
    body: 'Run updates automatically at a future time, or create short-lived records that delete themselves.',
    bullets: [
      'Schedule record adds or removals',
      'Temporary records (30m to 7 days)',
      'Built for domain checks & launches',
      'Cancel scheduled runs anytime',
    ],
  },
  {
    id: 'dnssec',
    label: 'DNSSEC',
    icon: ShieldCheck,
    title: 'Turn on DNSSEC in one click',
    body: 'Protect your domain from spoofing with one toggle and copy the DS record straight to your registrar.',
    bullets: [
      'One-click zone signing',
      'Ready-to-copy DS record',
      'Clear signed status',
      'Simple off switch anytime',
    ],
  },
  {
    id: 'automation',
    label: 'Webhooks & API',
    icon: Webhook,
    title: 'Connect DNS to your workflow',
    body: 'Create scoped API tokens for scripts and get notified automatically whenever a zone or record changes.',
    bullets: [
      'Read and write API tokens',
      'Instant webhook notifications',
      'Signed event payloads',
      'Revoke access anytime',
    ],
  },
];

export default function Capabilities() {
  const authed = useSession();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  // Observe the console card itself (untransformed wrapper) so nothing reveals
  // or auto-rotates until the user actually scrolls the console into view.
  const [panelRef, panelInView] = useInView({ once: false, rootMargin: '0px 0px -18% 0px' });
  const tabRefs = useRef([]);
  const tab = TABS[active];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduceMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isRunning = panelInView && !paused && !hovered && !reduceMotion;
  const showContent = panelInView || reduceMotion;

  // Auto-advance Records -> Dashboard -> DNS Checker -> API every 4s only while visible.
  useEffect(() => {
    if (!isRunning) return undefined;
    const id = window.setTimeout(() => {
      setActive((prev) => (prev + 1) % TABS.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(id);
  }, [active, isRunning]);

  const focusTab = (i) => {
    const next = (i + TABS.length) % TABS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); focusTab(active + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusTab(active - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusTab(0); }
    else if (e.key === 'End') { e.preventDefault(); focusTab(TABS.length - 1); }
  };

  return (
    <section aria-labelledby="capabilities-title" className="border-b border-white/[0.07]">
      <div className="lp-container py-24 lg:py-32">
        <SectionHead
          id="capabilities-title"
          title="Everything, in one dashboard."
          sub="Deployments, scheduling, DNSSEC, and webhooks — built directly into every zone."
        />

        <div
          ref={panelRef}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="mt-14"
        >
          <motion.div
            initial={false}
            animate={
              showContent
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 26, scale: 0.975 }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    opacity: { duration: 0.3, ease: 'easeOut' },
                    y: PANEL_SPRING,
                    scale: PANEL_SPRING,
                  }
            }
            className="overflow-hidden rounded-xl border border-white/[0.08] bg-card"
          >
            <div
              role="tablist"
              aria-label="Console capabilities"
              onKeyDown={onKeyDown}
              className="grid grid-cols-2 gap-px border-b border-white/[0.07] bg-white/[0.07] sm:grid-cols-4"
            >
              {TABS.map(({ id, label, icon: Icon }, i) => {
                const selected = i === active;
                return (
                  <button
                    key={id}
                    ref={(el) => (tabRefs.current[i] = el)}
                    id={`cap-tab-${id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`cap-panel-${id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(i)}
                    className={`group lp-spring-btn relative flex items-center justify-center gap-2 overflow-hidden px-4 py-3.5 text-[13px] font-medium ${
                      selected ? 'bg-accent text-paper' : 'bg-card text-dim hover:bg-ink-3 hover:text-paper'
                    }`}
                  >
                    <Icon aria-hidden="true" className={`h-4 w-4 ${selected ? 'text-term' : 'text-dim group-hover:text-paper'}`} strokeWidth={1.75} />
                    {label}
                    {selected && isRunning && (
                      <span
                        key={`${id}-${active}-${panelInView}`}
                        aria-hidden="true"
                        className="lp-tab-progress"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              id={`cap-panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`cap-tab-${tab.id}`}
              className="grid lg:grid-cols-12"
            >
              <div className="flex flex-col justify-between gap-10 border-b border-white/[0.07] bg-card p-8 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
                <motion.div
                  key={`${tab.id}-${showContent}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={
                    showContent
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: 12, scale: 0.98 }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          opacity: { duration: 0.24, ease: 'easeOut' },
                          y: ITEM_SPRING,
                          scale: ITEM_SPRING,
                        }
                  }
                >
                  <h3 className="font-sans text-2xl font-semibold tracking-[-0.025em] text-paper">{tab.title}</h3>
                  <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-dim">{tab.body}</p>
                </motion.div>
                <Link
                  to={authed ? '/dashboard' : '/login'}
                  className="lp-try-btn"
                >
                  <span>{authed ? 'Open dashboard' : 'Try it free'}</span>
                  <ArrowUpRight aria-hidden="true" className="lp-try-arrow h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              </div>

              <div className="bg-background/60 lg:col-span-7">
                <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-2.5">
                  <div className="flex gap-1.5" aria-hidden="true">
                    <span className="size-2.5 rounded-full bg-white/[0.12]" />
                    <span className="size-2.5 rounded-full bg-white/[0.12]" />
                    <span className="size-2.5 rounded-full bg-white/[0.12]" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-dim">{tab.label}</span>
                    {!reduceMotion && (
                      <button
                        type="button"
                        onClick={() => setPaused((p) => !p)}
                        aria-label={paused ? 'Play tab rotation' : 'Pause tab rotation'}
                        title={paused ? 'Resume auto-rotation' : 'Pause auto-rotation'}
                        className="lp-spring-btn inline-flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.1] text-dim hover:border-white/[0.2] hover:text-paper"
                      >
                        {paused ? (
                          <Play aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
                        ) : (
                          <Pause aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
                <div className="px-5 py-6 text-[13px] sm:px-8 sm:py-8">
                  <motion.p
                    key={`cmd-${tab.id}-${showContent}`}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    animate={showContent ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            opacity: { duration: 0.22, ease: 'easeOut', delay: showContent ? 0.08 : 0 },
                            x: { ...ITEM_SPRING, delay: showContent ? 0.08 : 0 },
                          }
                    }
                    className="font-mono text-xs text-term"
                  >
                    &gt; {tab.title}
                  </motion.p>
                  <ul className="mt-5 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.07]">
                    {tab.bullets.map((b, i) => (
                      <motion.li
                        key={`${tab.id}-${b}-${showContent}`}
                        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.965 }}
                        animate={
                          showContent
                            ? { opacity: 1, y: 0, scale: 1 }
                            : { opacity: 0, y: 14, scale: 0.965 }
                        }
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                opacity: { duration: 0.22, ease: 'easeOut', delay: showContent ? 0.16 + i * 0.1 : 0 },
                                y: { ...ITEM_SPRING, delay: showContent ? 0.16 + i * 0.1 : 0 },
                                scale: { ...ITEM_SPRING, delay: showContent ? 0.16 + i * 0.1 : 0 },
                              }
                        }
                        className="flex items-center gap-3.5 bg-card px-4 py-3"
                      >
                        <span className="w-5 font-mono text-[11px] text-dim">{String(i + 1).padStart(2, '0')}</span>
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-term/15 text-term">
                          <Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} />
                        </span>
                        <span className="text-paper/90">{b}</span>
                      </motion.li>
                    ))}
                  </ul>

                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
