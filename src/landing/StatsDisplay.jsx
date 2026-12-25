import React, { useEffect, useState } from 'react';
import { Reveal } from './primitives';
import { getLiveStats } from '../services/api';

const fmt = (n) => {
  if (n == null || Number.isNaN(Number(n))) return '—';
  const v = Number(n);
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return String(v);
};

export default function StatsDisplay() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getLiveStats()
      .then((d) => {
        if (alive && d) setStats(d);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const items = [
    { label: 'Global queries', value: fmt(stats?.totalQueries) },
    { label: 'UDP answers', value: fmt(stats?.udpAnswers) },
    { label: 'TCP answers', value: fmt(stats?.tcpAnswers) },
    { label: 'Active zones', value: fmt(stats?.totalZones) },
    { label: 'Total records', value: fmt(stats?.totalRecords) },
    { label: 'Avg latency', value: stats?.avgLatency != null ? `${stats.avgLatency}ms` : '—' },
  ];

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
            {items.map((s) => (
              <div key={s.label} className="flex flex-col-reverse bg-card px-5 py-5 transition-colors duration-200 hover:bg-ink-3">
                <dt className="mt-1.5 text-xs text-dim">{s.label}</dt>
                <dd className="text-2xl font-semibold tabular-nums tracking-tight text-paper">
                  {loading ? (
                    <span className="inline-block h-7 w-16 animate-pulse rounded bg-white/[0.08]" aria-hidden="true" />
                  ) : (
                    s.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
