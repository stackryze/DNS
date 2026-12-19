import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';
import Landing from './landing/Landing';
import Auth from './pages/Auth';
import Layout from './components/Layout';
import { TooltipProvider } from './components/ui/tooltip';
import { Toaster } from './components/ui/sonner';
import './index.css';

// Code-split app pages so the public landing page ships a small initial bundle.
const Overview = lazy(() => import('./pages/Overview'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ZoneDetails = lazy(() => import('./pages/ZoneDetails'));
const DNSChecker = lazy(() => import('./pages/DNSChecker'));
const Edge = lazy(() => import('./pages/Edge'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Terms = lazy(() => import('./pages/legal/Terms'));
const AUP = lazy(() => import('./pages/legal/AUP'));
const Privacy = lazy(() => import('./pages/legal/Privacy'));
const Abuse = lazy(() => import('./pages/legal/Abuse'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function DocsRedirect() {
  React.useEffect(() => {
    window.location.replace('https://docs.stackryze.com');
  }, []);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

const APP_PATHS = ['/dashboard', '/zones', '/dns-checker', '/edge', '/settings'];

function SupportPill() {
  const { pathname } = useLocation();
  if (APP_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <a
      href="https://auth.stackryze.com/en/account/support"
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-6 right-6 z-50 hidden items-center gap-2.5 rounded-lg border border-white/[0.12] bg-[#0f0f11]/90 py-2 pl-2 pr-3.5 text-[13px] font-medium text-[#ececec] shadow-[0_18px_44px_-16px_rgb(6_16_30/0.85)] backdrop-blur-md transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-term/60 active:scale-[0.97] md:flex"
    >
      <span className="flex items-center justify-center rounded-md bg-term/[0.12] p-1.5 text-term">
        <LifeBuoy className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span>Need support?</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default function App() {
  return (
    <TooltipProvider delayDuration={200}>
      <Router>
        <ScrollToTop />
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/signup" element={<Auth />} />
          <Route path="/auth/callback" element={<Auth />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/aup" element={<AUP />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/abuse" element={<Abuse />} />
          <Route path="/api-docs" element={<DocsRedirect />} />
          <Route path="/docs" element={<DocsRedirect />} />

          {/* Protected (app shell) */}
          <Route
            path="/*"
            element={
              <Layout>
                <Routes>
                  <Route path="/dashboard" element={<Overview />} />
                  <Route path="/zones" element={<Dashboard />} />
                  <Route path="/zones/:id" element={<ZoneDetails />} />
                  <Route path="/dns-checker" element={<DNSChecker />} />
                  <Route path="/edge" element={<Edge />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
        </Suspense>
        <SupportPill />
      </Router>
      <Toaster />
    </TooltipProvider>
  );
}
