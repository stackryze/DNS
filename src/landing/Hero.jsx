import React from 'react';
import { Btn } from './primitives';
import { DOCS_URL } from './data';
import DitherShader from './DitherShader';
import { useSession } from './use-session';

const HERO_DITHER_PALETTE = ['#07080c', '#0f1624', '#182740', '#253f69', '#3b6ca8'];

export default function Hero() {
  const authed = useSession();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-white/[0.07] pt-[4.5rem]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-background">
        <DitherShader
          src="/hero-mountains-pixel.png"
          gridSize={2}
          ditherMode="bayer"
          colorMode="custom"
          customPalette={HERO_DITHER_PALETTE}
          brightness={-0.02}
          contrast={1.12}
          threshold={0.5}
          objectFit="cover"
          decorative
          className="h-full w-full opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 50% 48%, rgb(9 9 11 / 0.58) 0%, transparent 100%), linear-gradient(180deg, rgb(9 9 11 / 0.56) 0%, rgb(9 9 11 / 0.28) 46%, rgb(9 9 11 / 0.82) 100%)',
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 48% at 50% 46%, rgb(77 163 255 / 0.08) 0%, transparent 72%)',
        }}
      />

      <div className="lp-container relative z-10 flex min-h-[calc(100dvh-4.5rem)] flex-col items-center justify-center py-20 text-center lg:py-28">
        <h1
          id="hero-title"
          className="lp-hero-in font-sans text-[clamp(1.95rem,5.2vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-paper"
          style={{ '--d': '0ms' }}
        >
          <span className="whitespace-nowrap">
            Authoritative <span className="text-term">DNS</span>,
          </span>
          <br />
          <span className="whitespace-nowrap">resolved everywhere.</span>
        </h1>

        <p
          className="lp-hero-in mt-6 max-w-[54ch] text-[15px] leading-relaxed text-dim sm:text-base"
          style={{ '--d': '110ms' }}
        >
          Free, open-source DNS on a globally distributed network. Manage every zone from a clean dashboard, served by resilient nameservers across three regions.
        </p>

        <div
          className="lp-hero-in mt-10 flex flex-wrap items-center justify-center gap-3"
          style={{ '--d': '210ms' }}
        >
          <Btn to={authed ? '/dashboard' : '/login'} icon={false}>{authed ? 'Go to dashboard' : 'Start for free'}</Btn>
          <Btn href={DOCS_URL} variant="ghost">Read the docs</Btn>
        </div>
      </div>
    </section>
  );
}
