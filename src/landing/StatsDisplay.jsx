import React from 'react';
import { Reveal } from './primitives';

// TODO: replace placeholders with getLiveStats() from services/api.
const STATS = [
  { label: 'Global queries', value: '1.2M' },
  { label: 'UDP answers', value: '1.1M' },
  { label: 'TCP answers', value: '84.3K' },
  { label: 'Active zones', value: '2.4K' },
  { label: 'Total records', value: '18.6K' },
  { label: 'Avg latency', value: '24ms' },
];

export default function StatsDisplay() {
  return (
    <section aria-labelledby="stats-title" className="border-b border-white/[0.07]">
      <div className="lp-container py-14">
        <Reveal>
          <h2 id="stats-title" className="mb-4 flex items-center gap-2.5 font-sans text-[13px] font-medium tracking-normal text-dim">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="lp-pulse absolute inset-0 rounded-full bg-term" />
              <span className="relative size-2 rounded-full bg-term" />
            </span>
            Live nameserver statistics
          </h2>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.07] sm:grid-cols-3 lg:grid-cols-6">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse bg-card px-5 py-5 transition-colors duration-200 hover:bg-ink-3">
                <dt className="mt-1.5 text-xs text-dim">{s.label}</dt>
                <dd className="text-2xl font-semibold tabular-nums tracking-tight text-paper" data-placeholder="true">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
