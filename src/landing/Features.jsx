import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, ArrowUpRight, Boxes, Code2, Github, Globe2, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { ExternalLink, Reveal, SectionHead } from './primitives';
import { GITHUB_URL, POPS } from './data';

const MODERN_TYPES = ['SVCB', 'HTTPS', 'TLSA', 'CAA', 'MX', 'TXT'];

const TITLE = 'Everything you need to run DNS.';
const SUB = 'No enterprise tiers, no hidden limits. Fast, standards-compliant DNS with the records modern apps actually use.';

// Apple-style motion tokens (per apple-design & animate skills):
//   - Compositor-only properties (full transform string, clip-path, opacity).
//   - Strong ease-out curve for crisp opacity & hairline reveals.
//   - Under-damped Apple spring (duration/bounce API) for lively physical settle.
const EASE_OUT = [0.23, 1, 0.32, 1];
const TRANSFORM_SPRING = { type: 'spring', duration: 0.68, bounce: 0.24 };
const UNMASK_SPRING = { type: 'spring', duration: 0.6, bounce: 0.12 };

// All 6 cards start dead-center at (0, 0) masked to "Fast, clean console"'s exact
// pixel size, then automatically spring into place the moment the stack enters view:
//   Multi-region -> Open source -> Modern records -> Fast, clean console -> Edge health -> Developer API
const CARD_META = [
  { key: 'region', span: 'lg:col-span-2', row: 'row-1', tone: 'bg-card', delay: 0.1, z: 50 },
  { key: 'oss', span: 'lg:col-span-1', row: 'row-1', tone: 'lp-hatch-dark bg-term text-ink', delay: 0.18, z: 44 },
  { key: 'records', span: 'lg:col-span-1', row: 'row-2', tone: 'bg-card', delay: 0.26, z: 42 },
  { key: 'console', span: 'lg:col-span-1', row: 'row-2', tone: 'bg-card', delay: 0.34, z: 60, anchor: true },
  { key: 'health', span: 'lg:col-span-1', row: 'row-2', tone: 'bg-card', delay: 0.42, z: 30 },
  { key: 'api', span: 'lg:col-span-3', row: 'row-3', tone: 'bg-card', delay: 0.5, z: 20 },
];

const CONSOLE_IDX = CARD_META.findIndex((m) => m.key === 'console');

function useMediaQuery(query) {
  const [match, setMatch] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setMatch(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return match;
}

function CardText({ title, children, dark = false }) {
  return (
    <div>
      <h3
        className={`font-sans text-[1.15rem] font-semibold tracking-[-0.02em] ${
          dark ? 'text-ink' : 'text-paper'
        }`}
      >
        {title}
      </h3>
      <p
        className={`mt-1.5 max-w-[44ch] text-[13px] leading-relaxed ${
          dark ? 'text-ink/80' : 'text-dim'
        }`}
      >
        {children}
      </p>
    </div>
  );
}

const CARD_BODIES = {
  region: (
    <>
      <div className="flex items-start justify-between gap-4">
        <Globe2 aria-hidden="true" className="h-5 w-5 text-term" strokeWidth={1.6} />
        <ul aria-label="Regions" className="grid grid-cols-3 overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.03]">
          {POPS.map((p, i) => (
            <li
              key={p.code}
              className={`px-4 py-1.5 font-mono text-[13px] font-medium text-paper ${
                i > 0 ? 'border-l border-white/[0.08]' : ''
              }`}
            >
              {p.code}
            </li>
          ))}
        </ul>
      </div>
      <CardText title="Multi-region network">
        Nameservers in New York, Frankfurt, and Hyderabad keep your domains online worldwide.
      </CardText>
    </>
  ),
  oss: (
    <>
      <ShieldCheck aria-hidden="true" className="h-5 w-5 text-ink" strokeWidth={1.7} />
      <div className="space-y-4">
        <CardText title="Open source & free" dark>
          Fully open source on GitHub. Free for everyone with zero vendor lock-in.
        </CardText>
        <ExternalLink
          href={GITHUB_URL}
          className="group inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink/35 bg-ink/10 px-3 text-[13px] font-medium text-ink transition-colors hover:border-ink/60 hover:bg-ink/20"
        >
          <Github aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
          Star on GitHub
          <ArrowUpRight
            aria-hidden="true"
            className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </ExternalLink>
      </div>
    </>
  ),
  records: (
    <>
      <div className="flex items-start justify-between gap-4">
        <Boxes aria-hidden="true" className="h-5 w-5 text-term" strokeWidth={1.6} />
        <div aria-hidden="true" className="grid grid-cols-3 gap-1">
          {MODERN_TYPES.map((t) => (
            <span
              key={t}
              className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-center font-mono text-[10.5px] font-medium text-paper/90"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      <CardText title="Modern record types">
        Supports SVCB, HTTPS, TLSA, CAA, MX, TXT, and every standard record.
      </CardText>
    </>
  ),
  console: (
    <>
      <LayoutDashboard aria-hidden="true" className="h-5 w-5 text-term" strokeWidth={1.6} />
      <CardText title="Fast, clean dashboard">
        Add records, switch zones, and manage every domain from one fast interface.
      </CardText>
    </>
  ),
  health: (
    <>
      <div className="flex items-start justify-between gap-4">
        <Activity aria-hidden="true" className="h-5 w-5 shrink-0 text-term" strokeWidth={1.6} />
        <svg
          aria-hidden="true"
          viewBox="0 0 300 48"
          className="lp-heartbeat h-9 w-44 text-term"
          fill="none"
        >
          <path
            d="M0 24 H90 L102 6 L114 42 L126 24 H185 L194 12 L204 36 L214 24 H300"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </div>
      <CardText title="Edge health monitoring">
        Track uptime, response speed, and query health across every edge node.
      </CardText>
    </>
  ),
  api: (
    <div className="grid h-full grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-center gap-3">
          <Code2 aria-hidden="true" className="h-5 w-5 text-term" strokeWidth={1.6} />
          <span className="rounded-full border border-term/30 bg-term/10 px-2 py-0.5 text-[11px] font-medium text-term">
            REST API
          </span>
        </div>
        <CardText title="Developer REST API">
          Manage zones and records from scripts or CI/CD with clean JSON endpoints.
        </CardText>
      </div>
      <figure className="overflow-hidden rounded-xl border border-white/[0.08] bg-background/60">
        <figcaption className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-2 font-mono text-[11px] text-dim">
          <span className="whitespace-nowrap text-paper">dig stackryze.com</span>
          <span className="flex items-center gap-3 whitespace-nowrap">
            <span>
              status <span className="text-term">NOERROR</span>
            </span>
            <span className="hidden border-l border-white/[0.08] pl-3 sm:inline">
              server <span className="text-paper">ns1.stackryze.com</span>
            </span>
          </span>
        </figcaption>
        <pre className="overflow-hidden px-3.5 py-2 font-mono text-[11px] leading-[1.42] text-dim">
          <code>
            <span className="text-term">$</span> <span className="text-paper">dig</span> stackryze.com <span className="text-paper">+short</span>
            {'\n'}
            <span className="text-paper">192.0.2.10</span>
            {'\n'}
            <span className="opacity-65">;; ANSWER SECTION:</span>
            {'\n'}
            stackryze.com. 300 <span className="text-term">IN</span> A <span className="text-paper">192.0.2.10</span>
            {'\n'}
            <span className="opacity-65">;; SERVER: ns1.stackryze.com</span>
          </code>
        </pre>
      </figure>
    </div>
  ),
};

const ROW_HEIGHT = {
  'row-1': 'h-[clamp(224px,27vh,276px)]',
  'row-2': 'h-[clamp(168px,21vh,220px)]',
  'row-3': 'h-[clamp(178px,22vh,226px)]',
};

const ROW_PAD = {
  'row-1': 'p-5 lg:p-6',
  'row-2': 'p-5 lg:p-6',
  'row-3': 'px-5 py-4 lg:px-6 lg:py-5',
};

const STATIC_ROW_HEIGHT = {
  'row-1': 'min-h-[250px] p-6',
  'row-2': 'min-h-[210px] p-6',
  'row-3': 'min-h-[200px] p-6',
};

function SpringBentoCard({ meta, idx, geometry, started, measured, cardRef }) {
  const isAnchor = Boolean(meta.anchor);
  const startTransform = `translate3d(${geometry.x}px, ${geometry.y}px, 0) scale(${isAnchor ? 1 : 0.96})`;
  const startClip = `inset(${geometry.clipY}px ${geometry.clipX}px ${geometry.clipY}px ${geometry.clipX}px)`;
  const settledTransform = 'translate3d(0px, 0px, 0) scale(1)';
  const settledClip = 'inset(0px 0px 0px 0px)';

  // Enter in declared order; exit symmetrically in reverse order when scrolling back up.
  const reverseDelay = (CARD_META.length - 1 - idx) * 0.045;
  const activeDelay = started ? meta.delay : reverseDelay;
  const opacityDelay = started ? meta.delay : reverseDelay + 0.18;

  return (
    <motion.article
      ref={cardRef}
      initial={false}
      animate={
        started
          ? {
              transform: settledTransform,
              opacity: 1,
            }
          : {
              transform: startTransform,
              opacity: isAnchor ? 1 : 0,
            }
      }
      transition={{
        transform: { ...TRANSFORM_SPRING, delay: activeDelay },
        opacity: { duration: started ? 0.22 : 0.2, ease: EASE_OUT, delay: opacityDelay },
      }}
      style={{
        zIndex: meta.z,
        visibility: measured ? 'visible' : 'hidden',
      }}
      className={`relative will-change-transform ${meta.span} ${ROW_HEIGHT[meta.row]}`}
    >
      <motion.div
        initial={false}
        animate={{
          clipPath: started ? settledClip : startClip,
        }}
        transition={{
          clipPath: { ...UNMASK_SPRING, delay: activeDelay },
        }}
        className={`flex h-full w-full flex-col justify-between overflow-hidden ${ROW_PAD[meta.row]} ${meta.tone}`}
      >
        {CARD_BODIES[meta.key]}
      </motion.div>

      {/* Crisp anchor card border while centered; fades out smoothly as shared 1px grid appears. */}
      {isAnchor && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: started ? 0 : 1 }}
          transition={{ duration: 0.28, ease: EASE_OUT, delay: started ? meta.delay + 0.32 : 0.12 }}
          className="pointer-events-none absolute inset-0 rounded-xl border border-white/15 shadow-[0_28px_60px_-24px_rgb(0_0_0/0.92)]"
        />
      )}
    </motion.article>
  );
}

function AutoRevealFeatures() {
  const gridRef = useRef(null);
  const cardRefs = useRef([]);
  const [geometries, setGeometries] = useState(() =>
    CARD_META.map(() => ({ x: 0, y: 0, clipX: 0, clipY: 0 })),
  );
  const [measured, setMeasured] = useState(false);
  const [started, setStarted] = useState(false);

  // Open as soon as "Fast, clean console" comes into view; fold smoothly back to the
  // exact same centered state when scrolling back up (with hysteresis to avoid flicker).
  useEffect(() => {
    if (!measured) return;
    const gridEl = gridRef.current;
    if (!gridEl) return;

    let rafId = 0;
    const evaluate = () => {
      rafId = 0;
      const rect = gridEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      setStarted((prev) => {
        if (!prev) {
          return rect.top <= vh * 0.66 && rect.bottom >= vh * 0.15;
        }
        // Collapse symmetrically back into the centered box when scrolling up above it.
        if (rect.top >= vh * 0.78) return false;
        return prev;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(evaluate);
    };

    rafId = window.requestAnimationFrame(evaluate);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [measured]);

  // Measure each card's resting bento slot strictly relative to `gridRef` (`position: relative`)
  // before first paint so all 6 cards start dead-center at `Fast, clean console`'s exact size.
  useLayoutEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const measure = () => {
      const gcx = gridEl.clientWidth / 2;
      const gcy = gridEl.clientHeight / 2;
      const consoleEl = cardRefs.current[CONSOLE_IDX];
      const baseW = consoleEl?.offsetWidth || 0;
      const baseH = consoleEl?.offsetHeight || 0;

      const next = CARD_META.map((_, i) => {
        const el = cardRefs.current[i];
        if (!el) return { x: 0, y: 0, clipX: 0, clipY: 0 };
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const scx = el.offsetLeft + w / 2;
        const scy = el.offsetTop + h / 2;
        const clipX = baseW > 0 ? Math.max(0, Math.round((w - baseW) / 2)) : 0;
        const clipY = baseH > 0 ? Math.max(0, Math.round((h - baseH) / 2)) : 0;
        return {
          x: Math.round(gcx - scx),
          y: Math.round(gcy - scy),
          clipX,
          clipY,
        };
      });
      setGeometries(next);
      setMeasured(true);
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(gridEl);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-b border-white/[0.07]">
      <div className="lp-container py-20 lg:py-24">
        <div className="max-w-2xl">
          <h2
            id="features-title"
            className="font-sans text-[clamp(1.75rem,3.4vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-paper"
          >
            {TITLE}
          </h2>
          <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-dim">
            {SUB}
          </p>
        </div>

        <motion.div
          ref={gridRef}
          initial={false}
          animate={{
            backgroundColor: started ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0)',
            borderColor: started ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0)',
          }}
          transition={{ duration: 0.3, ease: EASE_OUT, delay: started ? 0.6 : 0 }}
          className="relative mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-xl border"
        >
          {CARD_META.map((meta, i) => (
            <SpringBentoCard
              key={meta.key}
              meta={meta}
              idx={i}
              geometry={geometries[i]}
              started={started}
              measured={measured}
              cardRef={(el) => {
                cardRefs.current[i] = el;
              }}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default function Features() {
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  if (!isDesktop || reduce) {
    return (
      <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-b border-white/[0.07]">
        <div className="lp-container py-20 lg:py-24">
          <SectionHead id="features-title" title={TITLE} sub={SUB} />
          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.07] md:grid-cols-2 lg:grid-cols-3">
            {CARD_META.map((meta, i) => (
              <Reveal
                as="article"
                key={meta.key}
                delay={i * 50}
                className={`flex flex-col justify-between ${meta.span} ${STATIC_ROW_HEIGHT[meta.row]} ${meta.tone}`}
              >
                {CARD_BODIES[meta.key]}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return <AutoRevealFeatures />;
}
