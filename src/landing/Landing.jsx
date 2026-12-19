import React from 'react';
import './landing.css';
import SiteHeader from './SiteHeader';
import Hero from './Hero';
import StatsDisplay from './StatsDisplay';
import Features from './Features';
import Capabilities from './Capabilities';
import FeatureIndex from './FeatureIndex';
import GlobalMap from './GlobalMap';
import CtaBand from './CtaBand';
import SiteFooter from './SiteFooter';

export default function Landing() {
  return (
    <div className="lp lp-onyx relative flex min-h-[100dvh] flex-col bg-ink font-sans text-paper antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-term focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:text-ink"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <StatsDisplay />
        <Features />
        <Capabilities />
        <FeatureIndex />
        <GlobalMap />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
