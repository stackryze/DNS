import React, { memo, useEffect, useMemo, useState } from 'react';
import { createMap } from 'svg-dotted-map';
import { Btn, Reveal, useInView } from './primitives';
import { POPS } from './data';
import Quickstart from './Quickstart';
import { useSession } from './use-session';

const W = 200;
const H = 100;
const DOT = 0.62;
const FILTERS = ['All', 'Americas', 'Europe', 'Asia'];

let cachedWorldMap = null;
function getWorldMap() {
  if (!cachedWorldMap) {
    const map = createMap({ width: W, height: H, mapSamples: 3600 });
    const half = DOT / 2;
    const path = map.points
      .map((p) => `M${(p.x - half).toFixed(2)},${(p.y - half).toFixed(2)}h${DOT}v${DOT}h-${DOT}z`)
      .join('');
    cachedWorldMap = { path, addMarkers: map.addMarkers };
  }
  return cachedWorldMap;
}

const Dots = memo(function Dots({ path }) {
  return <path d={path} fill="rgb(255 255 255 / 0.16)" />;
});

function DotMatrix({ filter, focus }) {
  const { path, addMarkers } = useMemo(() => getWorldMap(), []);
  const pins = useMemo(
    () => addMarkers(POPS.map((p) => ({ lat: p.lat, lng: p.lng }))).map((m, i) => ({ ...m, ...POPS[i] })),
    [addMarkers]
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label="World map with nameservers in New York, Frankfurt and Hyderabad">
      <Dots path={path} />
      {pins.map((p) => {
        const on = filter === 'All' || filter === p.cont;
        const focused = p.code === focus;
        return (
          <g key={p.code} opacity={on ? 1 : 0.25} style={{ transition: 'opacity 300ms' }}>
            {focused && (
              <>
                <line x1={p.x} y1={0} x2={p.x} y2={H} stroke="#4da3ff" strokeOpacity="0.3" strokeWidth="0.15" strokeDasharray="0.8 0.8" />
                <line x1={0} y1={p.y} x2={W} y2={p.y} stroke="#4da3ff" strokeOpacity="0.3" strokeWidth="0.15" strokeDasharray="0.8 0.8" />
                <circle className="lp-pulse" cx={p.x} cy={p.y} r={1} fill="none" stroke="#4da3ff" strokeWidth="0.3" />
              </>
            )}
            <circle cx={p.x} cy={p.y} r={1} fill="#4da3ff" />
            <g transform={`translate(${p.x + 2.4} ${p.y - 2.2})`}>
              <rect width={10} height={4.4} rx={2.2} fill={focused ? '#4da3ff' : '#0f0f11'} stroke={focused ? '#4da3ff' : 'rgb(255 255 255 / 0.16)'} strokeWidth="0.2" />
              <text x={5} y={3.15} textAnchor="middle" fontSize="2.8" fontFamily="'Geist Mono', monospace" fontWeight="600" fill={focused ? '#09090b' : '#ececec'}>
                {p.code}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default function GlobalMap() {
  const authed = useSession();
  const [filter, setFilter] = useState('All');
  const [tick, setTick] = useState(0);
  const [mapRef, inView] = useInView({ rootMargin: '300px' });

  useEffect(() => {
    if (filter !== 'All' || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setTick((t) => t + 1), 3200);
    return () => clearInterval(id);
  }, [filter, inView]);

  const focusIndex = filter === 'All' ? tick % POPS.length : POPS.findIndex((p) => p.cont === filter);
  const pop = POPS[focusIndex];

  return (
    <section id="network" aria-labelledby="network-title" className="scroll-mt-20 border-b border-white/[0.07]">
      <div className="lp-container py-24 lg:py-32">
        <Reveal className="rounded-2xl border border-white/[0.08] bg-card/60 p-3 backdrop-blur-sm sm:p-4">
          <div className="grid gap-4 lg:grid-cols-12 lg:gap-8">
            <div ref={mapRef} className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-background/60 lg:col-span-7">

              <div className="absolute left-3 top-3 z-10 flex gap-2 sm:left-4 sm:top-4">
                <span className="rounded-full border border-term/30 bg-term/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-term">{pop.code}</span>
                <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-[11.5px] font-medium text-paper/90">{pop.cont}</span>
              </div>

              <div className="relative flex h-full min-h-[260px] items-center px-3 pb-4 pt-14 sm:px-6 sm:pb-32 sm:pt-16 lg:min-h-[440px]">
                <div className="w-full" style={{ aspectRatio: `${W} / ${H}` }}>
                  {inView && <DotMatrix filter={filter} focus={pop.code} />}
                </div>
              </div>

              <div
                key={pop.code}
                aria-live="polite"
                className="lp-hero-in m-3 rounded-xl border border-white/[0.08] bg-popover/90 p-4 backdrop-blur-sm sm:absolute sm:bottom-4 sm:left-4 sm:m-0 sm:w-[19rem]"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-medium text-term">{pop.code} {String(focusIndex + 1).padStart(2, '0')} / {String(POPS.length).padStart(2, '0')}</span>
                  <span className="text-dim">{pop.region}</span>
                </div>
                <p className="mt-1.5 text-base font-semibold text-paper">{pop.city}</p>
                <p className="mt-0.5 font-mono text-xs text-dim">{pop.ns}</p>
              </div>
            </div>

            <div className="flex flex-col px-1 py-2 sm:px-2 lg:col-span-5 lg:py-1">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3 text-xs text-dim">
                <span className="font-mono">{POPS.map((p) => p.code).join(' · ')}</span>
                <span className="font-mono">ns1–ns3.stackryze.com</span>
              </div>

              <h2 id="network-title" className="mt-6 font-sans text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-paper">
                Nameservers across three continents.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-dim">
                Authoritative nameservers in three regions keep your DNS resilient and highly available — no configuration required.
              </p>

              <div className="mt-8">
                <Quickstart />
              </div>

              <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
                <div>
                  <p className="text-xs text-dim">Nameserver · {pop.city}</p>
                  <p key={pop.ns} className="lp-hero-in mt-1 font-mono text-xl font-medium tracking-tight text-paper sm:text-2xl">{pop.ns}</p>
                </div>
                <Btn to={authed ? '/dashboard' : '/login'} size="sm" icon={false}>{authed ? 'Go to dashboard' : 'Start for free'}</Btn>
              </div>
            </div>
          </div>

          <div role="group" aria-label="Filter regions" className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
            {FILTERS.map((f, i) => {
              const selected = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(f)}
                  className={`lp-tab-btn ${selected ? 'is-active' : ''}`}
                >
                  <span className={`mr-2 font-mono text-[11px] ${selected ? 'text-term' : 'text-dim'}`}>{String(i + 1).padStart(2, '0')}</span>
                  {f}
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
