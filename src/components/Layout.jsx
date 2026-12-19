import React, { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, BookOpen, Check, ChevronDown, ChevronsUpDown, Command as CommandIcon, Globe, LayoutGrid,
  LifeBuoy, LogOut, Menu, Plus, Radar, ScrollText, Search, Server, Settings, Shield, UserCircle, X,
} from 'lucide-react';
import { getMe, getZones } from '../services/api';
import CommandMenu from './CommandMenu';
import LogoMark from './app/LogoMark';
import { AppUserContext } from './app/user-context';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { cn } from '../lib/utils';

const ACCOUNT_URL = 'https://auth.stackryze.com/en/account';

const DNS_NAV = [
  { label: 'Overview', to: '/dashboard', icon: LayoutGrid },
  { label: 'Zones', to: '/zones', icon: Server, match: (p) => p === '/zones' || p.startsWith('/zones/') },
  { label: 'DNS Checker', to: '/dns-checker', icon: Radar },
  { label: 'Edge Monitoring', to: '/edge', icon: Activity },
];

const ACCOUNT_NAV = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Security', href: `${ACCOUNT_URL}/security`, icon: Shield },
  { label: 'Support', href: `${ACCOUNT_URL}/support`, icon: LifeBuoy },
];

const APP_NAV = [
  { label: 'Account', href: ACCOUNT_URL, icon: UserCircle },
  { label: 'Domains', href: 'https://domain.stackryze.com', icon: Globe },
  { label: 'Transparency', href: 'https://ct.stackryze.com', icon: ScrollText },
];

const ALL_NAV = [...DNS_NAV, ...ACCOUNT_NAV];

const isActive = (item, pathname) => (item.match ? item.match(pathname) : pathname === item.to);
const stripDot = (name = '') => name.replace(/\.$/, '');

function NavLink({ item, active, onNavigate }) {
  const Icon = item.icon;
  const className = cn(
    'group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors',
    active ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
  );
  const content = (
    <>
      <Icon
        className={cn('size-4 shrink-0 transition-colors', active ? 'text-term' : 'text-muted-foreground group-hover:text-foreground')}
        strokeWidth={1.75}
      />
      {item.label}
    </>
  );

  if (item.href) {
    return <a href={item.href} className={className} onClick={onNavigate}>{content}</a>;
  }
  return (
    <Link to={item.to} className={className} aria-current={active ? 'page' : undefined} onClick={onNavigate}>
      {content}
    </Link>
  );
}

function NavSection({ title, items, pathname, onNavigate }) {
  return (
    <div>
      <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70">{title}</p>
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavLink key={item.label} item={item} active={!item.href && isActive(item, pathname)} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}

function SidebarContent({ pathname, onNavigate, onSignOut }) {
  return (
    <div className="flex h-full flex-col">
      <Link to="/dashboard" className="flex h-14 shrink-0 items-center gap-2.5 px-5" onClick={onNavigate}>
        <LogoMark className="size-[22px] text-foreground" />
        <span className="font-serif-display text-[19px] text-foreground">Stackryze DNS</span>
      </Link>

      <nav aria-label="Primary" className="flex-1 space-y-6 overflow-y-auto px-3 pt-4">
        <NavSection title="DNS" items={DNS_NAV} pathname={pathname} onNavigate={onNavigate} />
        <NavSection title="Account" items={ACCOUNT_NAV} pathname={pathname} onNavigate={onNavigate} />
        <NavSection title="Apps" items={APP_NAV} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      <div className="space-y-0.5 border-t border-white/[0.07] p-3">
        <a
          href="https://docs.stackryze.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
        >
          <BookOpen className="size-4" strokeWidth={1.75} />
          Documentation
        </a>
        <button
          type="button"
          onClick={onSignOut}
          className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4" strokeWidth={1.75} />
          Sign out
        </button>
      </div>
    </div>
  );
}

function UserAvatar({ user, className }) {
  const initials = (user?.name || user?.username || '?').slice(0, 1).toUpperCase();
  return (
    <Avatar className={cn('rounded-full', className)}>
      {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
      <AvatarFallback className="rounded-full bg-paper font-semibold text-ink">{initials}</AvatarFallback>
    </Avatar>
  );
}

function UserMenu({ user, onSignOut }) {
  const navigate = useNavigate();
  const displayName = user?.name || user?.username || 'Account';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group flex h-9 max-w-[240px] items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent/60">
        <UserAvatar user={user} className="size-7 text-xs" />
        <span className="hidden truncate sm:inline">{displayName}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <UserAvatar user={user} className="size-8 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-foreground">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email || 'Signed in'}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/settings')}><Settings /> Settings</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { window.location.href = `${ACCOUNT_URL}/security`; }}><Shield /> Security</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { window.location.href = ACCOUNT_URL; }}><UserCircle /> Stackryze Account</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onSignOut}><LogOut /> Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HeaderTitle({ pathname, zones }) {
  const navigate = useNavigate();
  const zoneId = pathname.startsWith('/zones/') ? pathname.split('/')[2] : null;

  if (!zoneId) {
    const title = ALL_NAV.find((n) => isActive(n, pathname))?.label ?? 'DNS';
    return <h1 className="font-sans text-[13px] font-medium leading-normal tracking-normal text-foreground">{title}</h1>;
  }

  const current = zones.find((z) => z._id === zoneId);
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-[13px] font-medium">
      <Link to="/zones" className="rounded-md px-1.5 py-1 text-muted-foreground transition-colors hover:text-foreground">Zones</Link>
      <span className="text-muted-foreground/50">/</span>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent/60">
          <span className="max-w-[14rem] truncate font-mono text-[12.5px]">{current ? stripDot(current.name) : 'Zone'}</span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Switch zone</DropdownMenuLabel>
          {zones.map((z) => (
            <DropdownMenuItem key={z._id} onSelect={() => navigate(`/zones/${z._id}`)}>
              <Globe />
              <span className="truncate">{stripDot(z.name)}</span>
              {z._id === zoneId && <Check className="ml-auto !text-term" />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => navigate('/zones')}><Plus /> Add domain</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [zones, setZones] = useState([]);

  useEffect(() => {
    document.documentElement.classList.add('onyx');
    return () => document.documentElement.classList.remove('onyx');
  }, []);

  useEffect(() => {
    getMe()
      .then((u) => { setUser(u); localStorage.setItem('sr_auth', '1'); })
      .catch(() => { localStorage.removeItem('sr_auth'); navigate('/login'); });
  }, [navigate]);

  const onZonePage = location.pathname.startsWith('/zones/');
  useEffect(() => {
    if (!onZonePage) return;
    getZones()
      .then((data) => setZones(data.zones || data || []))
      .catch(() => {});
  }, [onZonePage]);

  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('sr_auth');
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    window.location.href = `${API_URL}/auth/logout`;
  }, []);

  return (
    // translate="no": the app shell shows DNS data (record types, hostnames, values)
    // that must not be machine-translated, and page translators mutating this subtree
    // are what crash React's reconciler here.
    <AppUserContext.Provider value={user}>
      <div className="relative flex min-h-screen w-full bg-background font-sans text-foreground antialiased" translate="no">
        <div aria-hidden className="app-aurora pointer-events-none fixed inset-0 z-0" />

        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ink">
          Skip to content
        </a>

        <aside className="sticky top-0 z-10 hidden h-screen w-[232px] shrink-0 border-r border-white/[0.07] bg-background/60 backdrop-blur-xl lg:block">
          <SidebarContent pathname={location.pathname} onSignOut={handleLogout} />
        </aside>

        <AnimatePresence>
          {drawerOpen && (
            <>
              <motion.div
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerOpen(false)}
              />
              <motion.aside
                className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-white/[0.08] bg-background lg:hidden"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setDrawerOpen(false)}
                  className="absolute right-3 top-3.5 rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
                <SidebarContent pathname={location.pathname} onNavigate={() => setDrawerOpen(false)} onSignOut={handleLogout} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] bg-background/70 px-4 backdrop-blur-xl sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setDrawerOpen(true)}
                className="-ml-1.5 rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <HeaderTitle pathname={location.pathname} zones={zones} />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setCmdOpen(true)}
                aria-label="Search"
                className="flex h-8 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 text-[13px] text-muted-foreground transition-colors hover:border-white/15 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-48 md:pl-2.5 md:pr-1.5"
              >
                <Search className="size-3.5" />
                <span className="hidden flex-1 text-left md:inline">Search…</span>
                <kbd className="hidden items-center gap-0.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] md:flex">
                  <CommandIcon className="size-2.5" />K
                </kbd>
              </button>
              <UserMenu user={user} onSignOut={handleLogout} />
            </div>
          </header>

          <main id="main-content" className="flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
            <div className="mx-auto w-full max-w-[1040px]">{children}</div>
          </main>
        </div>

        <CommandMenu open={cmdOpen} onOpenChange={setCmdOpen} />
      </div>
    </AppUserContext.Provider>
  );
}
