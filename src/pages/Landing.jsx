import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Globe2, Boxes, Code2, ShieldCheck, LayoutDashboard, Github, Activity } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import WorldMap from '../components/WorldMap';
import StatsDisplay from '../components/StatsDisplay';
import CountUp from '../components/CountUp';
import { CodeWindow, K, C, V, M } from '../components/CodeWindow';
import Capabilities from '../components/sections/Capabilities';
import GlobalMap from '../components/sections/GlobalMap';
import RecordTypes from '../components/sections/RecordTypes';

const EASE = [0.16, 1, 0.3, 1];

// Reveals always animate on mount so content is never invisible at rest.
function Reveal({ children, delay = 0, className }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

// Button-in-button pill CTA with a nested circular trailing icon.
function CTA({ to, href, children, tone = 'solid' }) {
  const solid = 'bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-primary-foreground';
  const glass = 'border border-white/10 bg-white/[0.03] text-foreground hover:bg-white/[0.06]';
  const inner = tone === 'solid' ? 'bg-black/15' : 'bg-white/[0.06]';
  const cls = `group inline-flex items-center gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-[15px] font-medium transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] ${tone === 'solid' ? solid : glass}`;
  const body = (
    <>
      {children}
      <span className={`flex h-9 w-9 items-center justify-center rounded-full ${inner} transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[1px]`}>
        <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
      </span>
    </>
  );
  return to ? <Link to={to} className={cls}>{body}</Link> : <a href={href} target="_blank" rel="noreferrer" className={cls}>{body}</a>;
}

const POPS = [
  { city: 'New York', region: 'North America', code: 'JFK', ns: 'ns1.stackryze.com' },
  { city: 'Frankfurt', region: 'Europe', code: 'FRA', ns: 'ns2.stackryze.com' },
  { city: 'Hyderabad', region: 'Asia', code: 'HYD', ns: 'ns3.stackryze.com' },
];

const STEPS = [
  { n: '01', title: 'Add your domain', body: 'Create a zone in seconds. We generate your records and nameservers instantly.' },
  { n: '02', title: 'Point your nameservers', body: 'Update NS records at your registrar to ns1–ns3.stackryze.com.' },
  { n: '03', title: 'Resolve worldwide', body: 'Your zone is served from nameservers in three regions the moment propagation completes.' },
];

export default function Landing() {
  return (
    <div className="flex min-h-[100dvh] flex-col text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade opacity-30" />
          <div className="container-custom grid items-center gap-16 pt-40 pb-24 lg:grid-cols-[1.1fr_0.9fr] lg:pt-44 lg:pb-32">
            <div>
              <Reveal mount delay={0.06}>
                <h1 className="text-fade mt-0 text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-[4.75rem]">
                  Authoritative DNS,<br />resolved everywhere.
                </h1>
              </Reveal>
              <Reveal mount delay={0.12}>
                <p className="mt-7 max-w-md text-lg leading-relaxed text-muted-foreground">
                  Free, open-source DNS on a globally distributed network. Manage every zone from a clean dashboard, served by resilient nameservers across three regions.
                </p>
              </Reveal>
              <Reveal mount delay={0.18}>
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <CTA to="/login">Start for free</CTA>
                  <CTA href="https://dns-docs.stackryze.com" tone="glass">Read the docs</CTA>
                </div>
              </Reveal>
              <Reveal mount delay={0.24}>
                <div className="mt-14 flex items-center gap-8">
                  {[
                    { node: <CountUp value={3} />, l: 'Global regions' },
                    { node: <CountUp value={30} prefix="<" suffix="ms" />, l: 'Median latency' },
                    { node: <CountUp value={100} suffix="%" />, l: 'Free forever' },
                  ].map((s, i) => (
                    <React.Fragment key={s.l}>
                      {i > 0 && <span className="h-8 w-px bg-white/10" />}
                      <div>
                        <div className="font-display text-[1.75rem] font-bold tracking-tight text-primary">{s.node}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{s.l}</div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Double-bezel product panel */}
            <Reveal mount delay={0.15}>
              <div className="shell">
                <div className="core overflow-hidden">
                  <div className="px-2 pt-2"><WorldMap /></div>
                  <div className="grid grid-cols-3 divide-x divide-white/[0.06] border-t border-white/[0.06]">
                    {POPS.map((r) => (
                      <div key={r.code} className="px-4 py-3.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-xs font-semibold">{r.code}</span>
                          <span className="truncate font-mono text-[10px] text-muted-foreground">{r.ns}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{r.city}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Live stats */}
        <section className="relative">
          <div className="container-custom pb-8">
            <Reveal>
              <p className="mb-6 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Live nameserver statistics</p>
              <StatsDisplay />
            </Reveal>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-28">
          <div className="container-custom py-32">
            <Reveal className="max-w-2xl">
              <h2 className="text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">Everything you need to run DNS.</h2>
              <p className="mt-5 text-lg text-muted-foreground">No enterprise tiers, no hidden limits. Fast, standards-compliant DNS with the records modern apps actually use.</p>
            </Reveal>

            <div className="mt-16 grid gap-5 lg:grid-cols-3">
              {/* Row 1: 2 cols + 1 col */}
              <Reveal delay={0.02} className="lg:col-span-2">
                <article className="group flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-border bg-card p-9 transition-colors duration-300 hover:border-border-strong">
                  <div className="flex items-start justify-between">
                    <Globe2 className="h-6 w-6 text-primary" strokeWidth={1.5} />
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-xs text-muted-foreground">JFK</span>
                      <span className="rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-xs text-muted-foreground">FRA</span>
                      <span className="rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-xs text-muted-foreground">HYD</span>
                    </div>
                  </div>
                  <div className="mt-10">
                    <h3 className="text-xl font-semibold text-foreground">Multi-region network</h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">Authoritative nameservers across North America, Europe, and Asia keep your domains resilient and highly available worldwide.</p>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={0.06} className="lg:col-span-1">
                <article className="flex h-full flex-col justify-between rounded-[1.75rem] border border-border bg-card p-9 transition-colors duration-300 hover:border-border-strong">
                  <ShieldCheck className="h-6 w-6 text-primary" strokeWidth={1.5} />
                  <div className="mt-8">
                    <h3 className="text-xl font-semibold text-foreground">Open source &amp; free</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Built on transparent, community-driven software hosted on GitHub. Free for everyone with zero vendor lock-in.</p>
                    <a href="https://github.com/stackryze/DNS" target="_blank" rel="noreferrer" className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">
                      <Github className="h-4 w-4" strokeWidth={1.5} /> Star on GitHub
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
                    </a>
                  </div>
                </article>
              </Reveal>

              {/* Row 2: 1 col + 1 col + 1 col */}
              <Reveal delay={0.10} className="lg:col-span-1">
                <article className="flex h-full flex-col justify-between rounded-[1.75rem] border border-border bg-card p-9 transition-colors duration-300 hover:border-border-strong">
                  <Boxes className="h-6 w-6 text-primary" strokeWidth={1.5} />
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-foreground">Modern record types</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Native support for SVCB, HTTPS, TLSA, CAA, MX, TXT, and all standard records.</p>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={0.14} className="lg:col-span-1">
                <article className="flex h-full flex-col justify-between rounded-[1.75rem] border border-border bg-card p-9 transition-colors duration-300 hover:border-border-strong">
                  <LayoutDashboard className="h-6 w-6 text-primary" strokeWidth={1.5} />
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-foreground">Fast, clean console</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Manage zones and records with inline editing, search filtering, and clear status indicators.</p>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={0.18} className="lg:col-span-1">
                <article className="flex h-full flex-col justify-between rounded-[1.75rem] border border-border bg-card p-9 transition-colors duration-300 hover:border-border-strong">
                  <Activity className="h-6 w-6 text-primary" strokeWidth={1.5} />
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-foreground">Edge health monitoring</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Track query health, target uptime, and latency metrics across your configured edge regions.</p>
                  </div>
                </article>
              </Reveal>

              {/* Row 3: Full-width 3-cols */}
              <Reveal delay={0.22} className="lg:col-span-3">
                <article className="flex flex-col justify-between gap-8 rounded-[1.75rem] border border-border bg-card p-9 transition-colors duration-300 hover:border-border-strong md:flex-row md:items-center">
                  <div className="max-w-md">
                    <div className="flex items-center gap-3">
                      <Code2 className="h-6 w-6 text-primary" strokeWidth={1.5} />
                      <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">REST API</span>
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-foreground">Developer API &amp; automation</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Programmatically manage zones, records, and API tokens with standards-compliant JSON endpoints or export standard BIND zone files.</p>
                  </div>
                  <div className="w-full max-w-md">
                    <CodeWindow title="dig stackryze.com" lang="shell"
                      stats={[{ label: 'status', value: 'NOERROR' }, { label: 'server', value: 'ns1.stackryze.com' }]}>
                      <div><M>$</M> <K>dig</K> stackryze.com <K>+short</K></div>
                      <div className="text-foreground">192.0.2.10</div>
                      <div className="mt-2"><C>;; ANSWER SECTION:</C></div>
                      <div><M>stackryze.com.</M> <M>300</M> <K>IN</K> <K>A</K> <span className="text-foreground">192.0.2.10</span></div>
                      <div className="mt-1"><C>;; SERVER: ns1.stackryze.com</C></div>
                    </CodeWindow>
                  </div>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Capabilities (tabbed) */}
        <Capabilities />

        {/* Record types grid */}
        <RecordTypes />

        {/* Global availability map */}
        <GlobalMap />

        {/* Quickstart */}
        <section className="border-t border-white/[0.06]">
          <div className="container-custom py-32">
            <Reveal className="max-w-2xl">
              <h2 className="text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">From registrar to resolved in minutes.</h2>
            </Reveal>
            <div className="mt-16 grid gap-5 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <Reveal key={step.n} delay={i * 0.1}>
                  <div className="h-full rounded-[1.75rem] border border-white/[0.07] bg-white/[0.02] p-9">
                    <span className="font-mono text-sm text-primary">{step.n}</span>
                    <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA — full-bleed gold band (ClickHouse-style extreme contrast) */}
        <section className="border-t border-white/[0.06]">
          <div className="container-custom py-24">
            <Reveal>
              <div className="relative overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,var(--primary-bright),var(--primary))] px-8 py-20 text-center text-primary-foreground sm:px-16">
                <h2 className="mx-auto max-w-2xl text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Point your first domain at Stackryze DNS.</h2>
                <p className="mx-auto mt-5 max-w-lg text-lg font-medium text-primary-foreground/80">Free, open, and ready when you are. Create a zone in under a minute.</p>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <Link to="/login" className="group inline-flex items-center gap-3 rounded-full bg-[oklch(0.16_0.01_92)] py-1.5 pl-6 pr-1.5 text-[15px] font-semibold text-primary transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]">
                    Start for free
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-[1px]"><ArrowUpRight className="h-4 w-4" strokeWidth={2} /></span>
                  </Link>
                  <a href="https://github.com/stackryze/DNS" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-black/15 px-6 py-3 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-black/5">
                    <Github className="h-4 w-4" strokeWidth={2} /> View on GitHub
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
