import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, AlertTriangle, ChevronRight, Copy, Globe, History, Inbox, Layers, Plus, Radar, RotateCcw,
  RotateCw, ShieldCheck, ShieldOff, Trash2,
} from 'lucide-react';
import { getAudit, getEdgeOverview, getZones } from '../services/api';
import { useAppUser } from '../components/app/user-context';
import { Banner, Panel, PanelEmpty, PanelHeader, PanelLink } from '../components/app/Panel';
import { Button } from '../components/ui/button';
import CreateZoneDialog from '../components/zone/CreateZoneDialog';
import { cn } from '../lib/utils';

const STATUS = {
  active: { label: 'Active', text: 'text-term', dot: 'bg-term' },
  suspended: { label: 'Suspended', text: 'text-destructive', dot: 'bg-destructive' },
  pending_ownership: { label: 'Verify ownership', text: 'text-amber-500', dot: 'bg-amber-500' },
  pending_verification: { label: 'Awaiting NS', text: 'text-amber-500', dot: 'bg-amber-500' },
  pending: { label: 'Awaiting NS', text: 'text-amber-500', dot: 'bg-amber-500' },
};

const ACTIONS = {
  'zone.create': { icon: Globe, label: 'Created zone' },
  'zone.delete': { icon: Trash2, label: 'Deleted zone' },
  'zone.clone': { icon: Copy, label: 'Cloned records' },
  'record.create': { icon: Plus, label: 'Added record' },
  'record.delete': { icon: Trash2, label: 'Deleted record' },
  'records.batch': { icon: Layers, label: 'Batch update' },
  'change.revert': { icon: RotateCcw, label: 'Reverted change' },
  'dnssec.enable': { icon: ShieldCheck, label: 'Enabled DNSSEC' },
  'dnssec.disable': { icon: ShieldOff, label: 'Disabled DNSSEC' },
};

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] } }),
};

const stripDot = (name = '') => name.replace(/\.$/, '');
const isPending = (z) => String(z.status || '').startsWith('pending');

function firstName(name) {
  const first = name?.trim().split(/\s+/)[0];
  if (!first) return '';
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

function relativeTime(date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function ListSkeleton({ rows = 3 }) {
  return (
    <div className="py-1">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-[46px] items-center justify-between px-4">
          <span className="inline-block h-3 w-40 animate-pulse rounded bg-muted" />
          <span className="inline-block h-3 w-14 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  const user = useAppUser();
  const [zones, setZones] = useState([]);
  const [limits, setLimits] = useState({ zoneLimit: 3, remainingZones: 3 });
  const [audit, setAudit] = useState([]);
  const [edge, setEdge] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [zonesError, setZonesError] = useState(false);

  const load = useCallback(async () => {
    setZonesError(false);
    const [z, a, e] = await Promise.allSettled([getZones(), getAudit(6), getEdgeOverview()]);
    if (z.status === 'fulfilled') {
      setZones(z.value.zones || z.value || []);
      if (z.value.limits) setLimits(z.value.limits);
    } else {
      setZonesError(true);
    }
    setAudit(a.status === 'fulfilled' ? a.value.logs || [] : []);
    setEdge(e.status === 'fulfilled' ? e.value.overview || [] : []);
    setLoaded(true);
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => ({
    total: zones.length,
    records: zones.reduce((sum, z) => sum + (z.records_count || 0), 0),
    pending: zones.filter(isPending),
    suspended: zones.filter((z) => z.status === 'suspended').length,
  }), [zones]);

  const recentZones = useMemo(
    () => [...zones].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5),
    [zones],
  );

  const remaining = limits.remainingZones ?? (limits.zoneLimit - zones.length);
  const greetingName = firstName(user?.name || user?.username);

  return (
    <motion.div initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={fadeUp} custom={0} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl text-foreground sm:text-[28px]">
            Welcome back{greetingName ? `, ${greetingName}` : ''}
          </h2>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            {loaded
              ? `${stats.total} zone${stats.total === 1 ? '' : 's'} · ${stats.records} record${stats.records === 1 ? '' : 's'} served from the Stackryze anycast network`
              : 'Loading your DNS…'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 rounded-lg px-3">
            <Link to="/dns-checker"><Radar className="size-3.5" /> Check propagation</Link>
          </Button>
          <CreateZoneDialog size="sm" remaining={remaining} onCreated={load} className="h-8 gap-1.5 rounded-lg px-3" />
        </div>
      </motion.div>

      {loaded && (stats.pending.length > 0 || stats.suspended > 0) && (
        <motion.div variants={fadeUp} custom={1} className="space-y-3">
          {stats.pending.length > 0 && (
            <Banner tone="warning" icon={AlertTriangle} title={`${stats.pending.length} zone${stats.pending.length > 1 ? 's are' : ' is'} waiting on delegation`}>
              Point {stats.pending.map((z) => stripDot(z.name)).join(', ')} at ns1–ns3.stackryze.com at your registrar.{' '}
              <Link to={`/zones/${stats.pending[0]._id}`} className="font-medium underline underline-offset-2">Open zone</Link>
            </Banner>
          )}
          {stats.suspended > 0 && (
            <Banner tone="danger" icon={AlertTriangle}>
              {stats.suspended} zone{stats.suspended > 1 ? 's are' : ' is'} suspended and not resolving.{' '}
              <a href="https://auth.stackryze.com/en/account/support" className="font-medium underline underline-offset-2">Contact support</a>
            </Banner>
          )}
        </motion.div>
      )}

      <motion.div variants={fadeUp} custom={2} className="grid items-start gap-4 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <PanelHeader title="Zones" description="Recently updated" action={<PanelLink to="/zones">View all</PanelLink>} />
          {!loaded ? (
            <ListSkeleton />
          ) : zonesError ? (
            <div className="flex items-center justify-between gap-3 px-4 py-4 text-[13px] text-muted-foreground">
              <span>Couldn't load zones.</span>
              <button onClick={load} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-foreground/90 hover:bg-accent">
                <RotateCw className="size-3.5" /> Retry
              </button>
            </div>
          ) : recentZones.length === 0 ? (
            <PanelEmpty icon={Inbox}>No zones yet. Add a domain to start serving DNS.</PanelEmpty>
          ) : (
            <div className="py-1">
              {recentZones.map((zone) => {
                const s = STATUS[zone.status] || { label: zone.status, text: 'text-muted-foreground', dot: 'bg-muted-foreground' };
                return (
                  <Link
                    key={zone._id}
                    to={`/zones/${zone._id}`}
                    className="group grid h-[48px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 text-[13px] transition-colors hover:bg-accent/40 sm:grid-cols-[minmax(0,1fr)_7.5rem_4.5rem_auto]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Globe className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                      <span className="truncate font-mono text-[12.5px] text-foreground/90">{stripDot(zone.name)}</span>
                    </span>
                    <span className={cn('hidden items-center gap-1.5 text-xs font-medium sm:flex', s.text)}>
                      <span className={cn('size-1.5 rounded-full', s.dot)} />
                      {s.label}
                    </span>
                    <span className="hidden text-right text-xs tabular-nums text-muted-foreground sm:block">
                      {zone.records_count || 0} rec
                    </span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="sm:hidden"><span className={cn('inline-block size-1.5 rounded-full', s.dot)} /></span>
                      <span className="hidden w-14 text-right md:inline">{relativeTime(zone.updatedAt)}</span>
                      <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelHeader title="Edge health" description="Probes from your edge agents" icon={Activity} action={<PanelLink to="/edge">Details</PanelLink>} />
          {!loaded ? (
            <ListSkeleton />
          ) : edge.length === 0 ? (
            <div className="px-4 py-4 text-[13px] text-muted-foreground">
              <p>No edge agents reporting yet.</p>
              <Link to="/edge" className="mt-1 inline-flex items-center gap-1 font-medium text-foreground/90 hover:text-foreground">
                Deploy an agent <ChevronRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <div className="py-1">
              {edge.map((e, i) => {
                const healthy = e.successRate >= 99 && !e.targetsDown;
                const degraded = !healthy && e.successRate >= 90;
                return (
                  <div key={`${e.region}-${e.zoneName}-${i}`} className="flex h-[52px] items-center justify-between gap-3 px-4 text-[13px]">
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-foreground/90">
                        <span className={cn('size-1.5 shrink-0 rounded-full', healthy ? 'bg-term' : degraded ? 'bg-amber-500' : 'bg-destructive')} />
                        <span className="truncate">{e.region}</span>
                      </span>
                      <span className="mt-0.5 block truncate pl-3.5 font-mono text-[11.5px] text-muted-foreground">{e.zoneName}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-4 text-xs tabular-nums">
                      <span className="text-right"><span className="text-foreground">{Math.round(e.latencyP50)}</span><span className="text-muted-foreground">ms</span></span>
                      <span className={cn('w-12 text-right', healthy ? 'text-term' : degraded ? 'text-amber-500' : 'text-destructive')}>
                        {e.successRate.toFixed(1)}%
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </motion.div>

      <motion.div variants={fadeUp} custom={3}>
        <Panel>
          <PanelHeader title="Recent changes" description="Audit log across all zones" icon={History} />
          {!loaded ? (
            <ListSkeleton rows={4} />
          ) : audit.length === 0 ? (
            <PanelEmpty icon={History}>No changes yet. Record edits will show up here.</PanelEmpty>
          ) : (
            <div className="py-1">
              {audit.map((log) => {
                const meta = ACTIONS[log.action] || { icon: Activity, label: log.action };
                const Icon = meta.icon;
                return (
                  <Link
                    key={log._id}
                    to={log.zoneId ? `/zones/${log.zoneId}` : '/zones'}
                    className="group flex h-[48px] items-center justify-between gap-3 px-4 text-[13px] transition-colors hover:bg-accent/40"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-background/60">
                        <Icon className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0 truncate">
                        <span className="text-foreground/90">{meta.label}</span>
                        {log.target && <span className="text-muted-foreground"> · {log.target}</span>}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                      {log.zoneName && <span className="hidden max-w-[14rem] truncate font-mono text-[11.5px] sm:inline">{log.zoneName}</span>}
                      <span className="w-14 text-right tabular-nums">{relativeTime(log.createdAt)}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </Panel>
      </motion.div>
    </motion.div>
  );
}
