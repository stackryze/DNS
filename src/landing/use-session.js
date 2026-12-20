import { useSyncExternalStore } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const STORAGE_KEY = 'sr_auth';

// Shared signed-in flag for public pages. Seeded from localStorage for a
// flicker-free first paint, then confirmed against /auth/me. Uses plain
// fetch so a 401 here never triggers the app's redirect-to-login handler.
let authed = typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY) === '1';
let inflight = null;
const listeners = new Set();

function set(next) {
  if (next) localStorage.setItem(STORAGE_KEY, '1');
  else localStorage.removeItem(STORAGE_KEY);
  if (next === authed) return;
  authed = next;
  listeners.forEach((l) => l());
}

function refresh() {
  if (inflight) return inflight;
  inflight = fetch(`${API_URL}/auth/me`, { credentials: 'include', cache: 'no-store' })
    .then((r) => set(r.ok))
    .catch(() => {})
    .finally(() => { inflight = null; });
  return inflight;
}

// Pages restored from the back/forward cache keep their pre-sign-in state,
// so re-check on restore and whenever the tab becomes visible again.
function onPageShow(e) { if (e.persisted) refresh(); }
function onVisibility() { if (document.visibilityState === 'visible') refresh(); }
function onStorage(e) { if (e.key === STORAGE_KEY) set(e.newValue === '1'); }

function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener('pageshow', onPageShow);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('storage', onStorage);
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener('pageshow', onPageShow);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('storage', onStorage);
    }
  };
}

export function useSession() {
  return useSyncExternalStore(subscribe, () => authed, () => false);
}
