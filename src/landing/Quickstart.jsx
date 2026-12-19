import React from 'react';

const STEPS = [
  { n: '01', title: 'Add your domain', body: 'Create a zone in seconds. We generate your records and nameservers instantly.' },
  { n: '02', title: 'Point your nameservers', body: 'Update NS records at your registrar to ns1–ns3.stackryze.com.' },
  { n: '03', title: 'Resolve worldwide', body: 'Your zone is served from nameservers in three regions the moment propagation completes.' },
];

export default function Quickstart() {
  return (
    <div>
      <h3 id="quickstart-title" className="font-sans text-lg font-semibold tracking-tight text-paper">
        From registrar to resolved in minutes.
      </h3>
      <ol aria-labelledby="quickstart-title" className="mt-4 overflow-hidden rounded-xl border border-white/[0.08] bg-card/60">
        {STEPS.map((s) => (
          <li key={s.n} className="group grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-white/[0.07] px-4 py-3.5 transition-colors duration-200 last:border-b-0 hover:bg-accent/40">
            <span className="flex size-6 items-center justify-center rounded-md border border-white/[0.08] bg-background/60 font-mono text-[11px] text-term">{s.n}</span>
            <div>
              <p className="text-[13.5px] font-medium text-paper">{s.title}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-dim">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
