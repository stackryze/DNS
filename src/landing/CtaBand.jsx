import React from 'react';
import { Github } from 'lucide-react';
import { Btn, ExternalLink, Reveal } from './primitives';
import { GITHUB_URL } from './data';
import { useSession } from './use-session';

export default function CtaBand() {
  const authed = useSession();
  return (
    <section aria-labelledby="cta-title" className="lp-hatch-dark relative overflow-hidden bg-term text-ink">
      <div className="lp-container grid gap-10 py-20 lg:grid-cols-12 lg:items-center lg:py-28">
        <Reveal className="lg:col-span-8">
          <h2 id="cta-title" className="font-sans text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.045em]">
            Point your first domain at Stackryze DNS.
          </h2>
          <p className="mt-6 max-w-[48ch] text-lg font-medium text-ink/75">
            Free, open, and ready when you are. Create a zone in under a minute.
          </p>
        </Reveal>
        <Reveal delay={100} className="flex w-full flex-col items-stretch gap-3 lg:col-span-4 lg:items-end">
          <Btn to={authed ? '/dashboard' : '/login'} variant="dark" className="w-full justify-center lg:w-72">
            {authed ? 'Go to dashboard' : 'Start for free'}
          </Btn>
          <ExternalLink
            href={GITHUB_URL}
            className="inline-flex h-12 w-full items-center justify-center gap-2.5 whitespace-nowrap border border-ink/40 px-5 font-mono text-[13px] font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:bg-ink/10 active:translate-y-px lg:w-72"
          >
            <Github aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            View on GitHub
          </ExternalLink>
        </Reveal>
      </div>
    </section>
  );
}
