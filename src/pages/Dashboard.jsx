import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getZones, cloneZone } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Globe, ArrowUpDown, Loader2, Search, ChevronRight, RotateCw, Inbox, MoreHorizontal, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Label } from '../components/ui/label';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/table';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import CreateZoneDialog from '../components/zone/CreateZoneDialog';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/dropdown-menu';
import { cn } from '../lib/utils';

const STATUS = {
  active: { label: 'Active', variant: 'success', dot: 'bg-success' },
  suspended: { label: 'Suspended', variant: 'destructive', dot: 'bg-destructive' },
  pending_ownership: { label: 'Verify ownership', variant: 'warning', dot: 'bg-warning' },
  pending_verification: { label: 'Pending setup', variant: 'warning', dot: 'bg-warning' },
  pending: { label: 'Pending setup', variant: 'warning', dot: 'bg-warning' },
};

function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, variant: 'default', dot: 'bg-muted-foreground' };
  return <Badge variant={s.variant}><span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />{s.label}</Badge>;
}

function SortHeader({ label, active, onClick, className }) {
  return (
    <TableHead className={className}>
      <button onClick={onClick} className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
        {label}<ArrowUpDown className={cn('h-3.5 w-3.5', active ? 'text-primary' : 'opacity-40')} />
      </button>
    </TableHead>
  );
}

function CloneDialog({ source, zones, onOpenChange, onDone }) {
  const [targetId, setTargetId] = useState('');
  const [cloning, setCloning] = useState(false);
  const targets = zones.filter((z) => z._id !== source?._id);

  const doClone = async () => {
    if (!targetId) return;
    setCloning(true);
    try {
      const res = await cloneZone(source._id, targetId);
      if (res.created > 0) toast.success(`Copied ${res.created} record${res.created > 1 ? 's' : ''}`);
      if (res.errors?.length) toast.warning(`${res.errors.length} skipped (duplicates or limits)`);
      if (res.created === 0) toast.message('No records were copied');
      onDone?.();
      onOpenChange(false);
    } catch (err) {
      toast.error('Clone failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setCloning(false);
    }
  };

  return (
    <Dialog open={!!source} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Clone records</DialogTitle>
          <DialogDescription>Copy all records from <span className="font-mono text-foreground">{source?.name}</span> into another zone.</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label>Target zone</Label>
          <Select value={targetId} onValueChange={setTargetId}>
            <SelectTrigger><SelectValue placeholder="Choose a zone…" /></SelectTrigger>
            <SelectContent>
              {targets.length === 0 ? <SelectItem value="none" disabled>No other zones</SelectItem> : targets.map((z) => <SelectItem key={z._id} value={z._id}>{z.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={doClone} disabled={!targetId || cloning}>{cloning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />} Clone records</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [zones, setZones] = useState([]);
  const [limits, setLimits] = useState({ zoneLimit: 3, remainingZones: 3 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState({ key: 'updatedAt', dir: 'desc' });
  const [cloneSource, setCloneSource] = useState(null);

  const fetchZones = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await getZones();
      setZones(data.zones || data || []);
      if (data.limits) setLimits(data.limits);
    } catch (err) {
      setError('Failed to load zones. Please check your connection.');
      console.error(err);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchZones(); }, [fetchZones]);

  const counts = useMemo(() => ({
    total: zones.length,
    active: zones.filter((z) => z.status === 'active').length,
    pending: zones.filter((z) => String(z.status || '').startsWith('pending')).length,
    suspended: zones.filter((z) => z.status === 'suspended').length,
  }), [zones]);

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

  const visible = useMemo(() => {
    let list = zones.filter((z) => z.name.toLowerCase().includes(query.toLowerCase()));
    if (statusFilter !== 'all') {
      list = list.filter((z) => statusFilter === 'pending' ? String(z.status || '').startsWith('pending') : z.status === statusFilter);
    }
    const { key, dir } = sort;
    const mul = dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (key === 'name') return a.name.localeCompare(b.name) * mul;
      let av = key === 'records_count' ? (a.records_count || 0) : new Date(a.updatedAt).getTime();
      let bv = key === 'records_count' ? (b.records_count || 0) : new Date(b.updatedAt).getTime();
      return (av > bv ? 1 : av < bv ? -1 : 0) * mul;
    });
  }, [zones, query, statusFilter, sort]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-sans text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-[28px]">Zones</h2>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            {loading ? 'Loading zones…' : (
              <>
                <span className="text-foreground">{counts.total}</span> of {limits.zoneLimit} zones used
                <span className="mx-1.5 text-muted-foreground/40">·</span>
                <span className="text-term">{counts.active}</span> active
                {counts.pending > 0 && <><span className="mx-1.5 text-muted-foreground/40">·</span><span className="text-amber-500">{counts.pending}</span> pending</>}
                {counts.suspended > 0 && <><span className="mx-1.5 text-muted-foreground/40">·</span><span className="text-destructive">{counts.suspended}</span> suspended</>}
              </>
            )}
          </p>
        </div>
        <CreateZoneDialog size="sm" onCreated={fetchZones} remaining={limits.remainingZones ?? (limits.zoneLimit - zones.length)} className="h-8 gap-1.5 rounded-lg px-3" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search domains…" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" aria-label="Search domains" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-44"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <ZonesSkeleton />
      ) : error ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-destructive/20 bg-destructive/5 p-12 text-center">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button variant="outline" onClick={fetchZones}><RotateCw className="h-4 w-4" /> Retry</Button>
        </div>
      ) : visible.length === 0 ? (
        <EmptyState hasZones={zones.length > 0} onClear={() => { setQuery(''); setStatusFilter('all'); }} />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-sm md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <SortHeader label="Domain" active={sort.key === 'name'} onClick={() => toggleSort('name')} />
                  <TableHead>Status</TableHead>
                  <SortHeader label="Records" active={sort.key === 'records_count'} onClick={() => toggleSort('records_count')} />
                  <SortHeader label="Updated" active={sort.key === 'updatedAt'} onClick={() => toggleSort('updatedAt')} />
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((zone) => (
                  <TableRow key={zone._id} className="group cursor-pointer hover:bg-white/[0.025]" onClick={() => navigate(`/zones/${zone._id}`)}>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-dim ring-1 ring-inset ring-line transition-colors duration-200 group-hover:text-paper">
                          <Globe className="h-4 w-4" strokeWidth={1.7} />
                        </span>
                        <span className="font-medium text-paper">{zone.name.replace(/\.$/, '')}</span>
                      </div>
                    </TableCell>
                    <TableCell><StatusBadge status={zone.status} /></TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">{zone.records_count || 0}</TableCell>
                    <TableCell className="text-muted-foreground">{new Date(zone.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Zone actions" className="opacity-60 group-hover:opacity-100 data-[state=open]:opacity-100"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => navigate(`/zones/${zone._id}`)}><ChevronRight /> Open zone</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => setCloneSource(zone)}><Copy /> Clone records…</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {visible.map((zone) => (
              <button key={zone._id} onClick={() => navigate(`/zones/${zone._id}`)} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-card/60 p-4 text-left transition-colors hover:border-line-strong">
                <div className="min-w-0">
                  <p className="truncate font-medium text-paper">{zone.name.replace(/\.$/, '')}</p>
                  <div className="mt-2 flex items-center gap-2"><StatusBadge status={zone.status} /><span className="text-xs text-muted-foreground">{zone.records_count || 0} records</span></div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        </>
      )}

      <CloneDialog source={cloneSource} zones={zones} onOpenChange={(o) => !o && setCloneSource(null)} onDone={fetchZones} />
    </div>
  );
}

function ZonesSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-card/60">
      <div className="border-b border-border px-4 py-3"><Skeleton className="h-4 w-24" /></div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 last:border-0">
          <Skeleton className="h-4 w-48" /><Skeleton className="h-5 w-20 rounded-full" /><Skeleton className="h-4 w-10" /><Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasZones, onClear }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card/40 py-20 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-secondary"><Inbox className="h-7 w-7 text-muted-foreground" /></div>
      <h3 className="text-lg font-semibold text-foreground">{hasZones ? 'No matching domains' : 'No domains yet'}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{hasZones ? 'Try a different search or clear the filters.' : 'Add your first domain to start managing DNS records.'}</p>
      {hasZones && <Button variant="outline" className="mt-6" onClick={onClear}>Clear filters</Button>}
    </div>
  );
}
