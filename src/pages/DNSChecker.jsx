import React, { useState } from 'react';
import { Search, CheckCircle, XCircle, AlertCircle, Loader2, RefreshCw, Globe, Layers } from 'lucide-react';
import { checkDnsRecord, checkPropagation } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroup, SelectLabel, SelectSeparator } from '../components/ui/select';
import { Panel, PanelHeader } from '../components/app/Panel';
import { cn } from '../lib/utils';

const RECORD_GROUPS = [
  { label: 'Common', types: ['A', 'AAAA', 'CNAME', 'NS', 'SOA'] },
  { label: 'Mail & text', types: ['MX', 'TXT', 'SPF', 'DMARC', 'DKIM'] },
  { label: 'Services', types: ['SRV', 'CAA', 'PTR', 'NAPTR', 'URI'] },
  { label: 'Modern', types: ['HTTPS', 'SVCB', 'TLSA', 'SSHFP', 'LOC'] },
  { label: 'DNSSEC', types: ['DS', 'DNSKEY', 'RRSIG', 'NSEC', 'CDS'] },
];

const QUICK_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'CAA', 'HTTPS'];
const SCAN_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SOA', 'CAA', 'HTTPS', 'SRV', 'DS', 'DNSKEY'];

const TYPE_HINTS = {
  A: 'IPv4 address', AAAA: 'IPv6 address', CNAME: 'Canonical name alias', NS: 'Authoritative nameservers', SOA: 'Start of authority',
  MX: 'Mail exchangers', TXT: 'Free-form text', SPF: 'Sender policy (TXT at apex)', DMARC: 'Policy at _dmarc', DKIM: 'Key at default._domainkey',
  SRV: 'Service location', CAA: 'Allowed certificate authorities', PTR: 'Reverse pointer', NAPTR: 'Naming authority pointer', URI: 'URI mapping',
  HTTPS: 'HTTPS service binding', SVCB: 'Service binding', TLSA: 'DANE certificate association', SSHFP: 'SSH host key fingerprint', LOC: 'Geographic location',
  DS: 'Delegation signer', DNSKEY: 'Zone signing keys', RRSIG: 'Record signatures', NSEC: 'Authenticated denial', CDS: 'Child DS for rollover',
};

// SPF, DMARC and DKIM are TXT lookups at well-known names.
function resolveQuery(domain, type) {
  if (type === 'SPF') return { name: domain, type: 'TXT', filter: (r) => String(r).includes('v=spf1') };
  if (type === 'DMARC') return { name: `_dmarc.${domain}`, type: 'TXT' };
  if (type === 'DKIM') return { name: `default._domainkey.${domain}`, type: 'TXT' };
  return { name: domain, type };
}

// Normalize either { results:[{resolver,records,status}] } or a keyed object into rows.
function normalizeResolvers(data, filter) {
  if (!data) return [];
  const list = Array.isArray(data.results)
    ? data.results
    : Array.isArray(data.details)
      ? data.details
      : Object.values(data.results || data.details || {});
  return list.map((r, i) => {
    let records = r.records || r.currentNS || [];
    if (!Array.isArray(records)) records = [records];
    if (filter) records = records.filter(filter);
    return {
      id: i,
      provider: r.provider || r.resolver || r.name || 'Resolver',
      records,
      ok: r.status === 'success' || r.status === 'ok' || r.success || r.hasStackryzeNS || records.length > 0,
      error: r.error || (r.status === 'error' ? 'Query failed' : null),
    };
  });
}

const fmt = (rec) => (typeof rec === 'object' && rec !== null
  ? (rec.exchange ? `${rec.priority ?? ''} ${rec.exchange}`.trim() : Object.values(rec).join(' '))
  : String(rec));

async function lookup(domain, type) {
  const q = resolveQuery(domain, type);
  const data = await checkDnsRecord(q.name, q.type);
  return { type, name: q.name, rows: normalizeResolvers(data, q.filter) };
}

export default function DNSChecker() {
  const [domain, setDomain] = useState('');
  const [recordType, setRecordType] = useState('A');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null); // { mode, domain, ... }

  const run = async (mode, typeOverride) => {
    const d = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!d) return;
    const type = typeOverride || recordType;
    if (typeOverride) setRecordType(typeOverride);
    setLoading(true); setError(null); setResult(null);
    try {
      if (mode === 'propagation') {
        const data = await checkPropagation(d);
        setResult({ mode, domain: data.domain || d, rows: normalizeResolvers(data), propagation: data });
      } else if (mode === 'scan') {
        const settled = await Promise.allSettled(SCAN_TYPES.map((t) => lookup(d, t)));
        const sections = settled.map((s, i) => (s.status === 'fulfilled'
          ? s.value
          : { type: SCAN_TYPES[i], name: d, rows: [], error: s.reason?.response?.data?.error || 'Lookup failed' }));
        setResult({ mode, domain: d, sections });
      } else {
        const section = await lookup(d, type);
        setResult({ mode, domain: d, ...section });
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Lookup failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div>
        <h2 className="text-2xl text-foreground sm:text-[28px]">DNS Checker</h2>
        <p className="mt-1.5 text-[13px] text-muted-foreground">Look up any record type across public resolvers, scan a whole domain, or verify nameserver propagation.</p>
      </div>

      <Panel className="p-4 md:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_13rem]">
          <div className="space-y-1.5">
            <label htmlFor="dns-domain" className="block text-xs font-medium text-muted-foreground">Domain name</label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="dns-domain" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" className="pl-10 font-mono" onKeyDown={(e) => e.key === 'Enter' && run('check')} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-muted-foreground">Record type</label>
            <Select value={recordType} onValueChange={setRecordType}>
              <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-80">
                {RECORD_GROUPS.map((g, gi) => (
                  <React.Fragment key={g.label}>
                    {gi > 0 && <SelectSeparator />}
                    <SelectGroup>
                      <SelectLabel>{g.label}</SelectLabel>
                      {g.types.map((t) => (
                        <SelectItem key={t} value={t}>
                          <span className="font-mono">{t}</span>
                          <span className="ml-2 text-xs text-muted-foreground">{TYPE_HINTS[t]}</span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </React.Fragment>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-muted-foreground">Quick:</span>
          {QUICK_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              disabled={loading || !domain.trim()}
              onClick={() => run('check', t)}
              className={cn(
                'rounded-md border px-2 py-0.5 font-mono text-[11.5px] transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                recordType === t ? 'border-term/40 bg-term/10 text-term' : 'border-white/[0.08] bg-white/[0.03] text-foreground/80 hover:border-white/[0.16] hover:text-foreground',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.07] pt-4 sm:flex-row">
          <Button size="sm" onClick={() => run('check')} disabled={loading || !domain.trim()} className="h-9 flex-1 rounded-lg">
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Check {recordType}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => run('scan')} disabled={loading || !domain.trim()} className="h-9 rounded-lg">
            <Layers className="size-4" /> Check all types
          </Button>
          <Button size="sm" variant="secondary" onClick={() => run('propagation')} disabled={loading || !domain.trim()} className="h-9 rounded-lg">
            <RefreshCw className="size-4" /> NS propagation
          </Button>
        </div>
      </Panel>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-[13px]">
          <AlertCircle className="size-4 shrink-0 text-destructive" />
          <span className="font-medium text-destructive">{error}</span>
        </div>
      )}

      {loading && (
        <Panel className="space-y-2 p-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
        </Panel>
      )}

      {result && !loading && result.mode === 'scan' && <ScanResults result={result} />}
      {result && !loading && result.mode !== 'scan' && <ResolverResults result={result} />}
    </div>
  );
}

function ResolverResults({ result }) {
  const title = result.propagation ? 'NS propagation' : `${result.type} records`;
  return (
    <div className="space-y-3">
      {result.propagation && (
        <Panel className="grid grid-cols-3 gap-px bg-white/[0.07]">
          <Metric label="Propagation" value={`${result.propagation.propagationPercentage ?? 0}%`} tone="text-term" />
          <Metric label="Resolvers" value={`${result.propagation.summary?.valid ?? result.rows.filter((r) => r.ok).length}/${result.propagation.summary?.total ?? result.rows.length}`} />
          <Metric label="Status" value={result.propagation.propagated ? 'Propagated' : 'Propagating…'} tone={result.propagation.propagated ? 'text-term' : 'text-amber-500'} />
        </Panel>
      )}

      <Panel>
        <PanelHeader
          title={<>{title} · <span className="font-mono text-term">{result.name || result.domain}</span></>}
          description={result.type ? TYPE_HINTS[result.type] : 'Nameservers seen by public resolvers'}
        />
        <div className="divide-y divide-white/[0.06]">
          {result.rows.length === 0 ? (
            <div className="px-4 py-10 text-center text-[13px] text-muted-foreground">No records returned.</div>
          ) : result.rows.map((r) => (
            <div key={r.id} className="flex items-start gap-3 px-4 py-3">
              <div className={cn('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md', r.error ? 'bg-destructive/10 text-destructive' : r.records.length ? 'bg-term/10 text-term' : 'bg-secondary text-muted-foreground')}>
                {r.error ? <XCircle className="size-3.5" /> : <CheckCircle className="size-3.5" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-foreground">{r.provider}</span>
                  {result.propagation && r.ok && <Badge variant="success">Stackryze NS</Badge>}
                </div>
                {r.error ? (
                  <p className="mt-1 font-mono text-xs text-destructive/80">{r.error}</p>
                ) : r.records.length === 0 ? (
                  <p className="mt-1 text-xs italic text-muted-foreground">No records</p>
                ) : (
                  <div className="mt-1 space-y-0.5">
                    {r.records.map((rec, i) => <p key={i} className="break-all font-mono text-xs text-muted-foreground">{fmt(rec)}</p>)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function ScanResults({ result }) {
  const found = result.sections.filter((s) => s.rows.some((r) => r.records.length)).length;
  return (
    <Panel>
      <PanelHeader
        title={<>All records · <span className="font-mono text-term">{result.domain}</span></>}
        description={`${found} of ${result.sections.length} record types found`}
      />
      <div className="divide-y divide-white/[0.06]">
        {result.sections.map((s) => {
          const answering = s.rows.filter((r) => r.records.length);
          const records = answering[0]?.records || [];
          const agree = answering.length;
          return (
            <div key={s.type} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-start gap-3 px-4 py-3">
              <span className={cn(
                'mt-0.5 w-fit rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-medium',
                records.length ? 'border-term/30 bg-term/10 text-term' : 'border-white/[0.08] bg-white/[0.03] text-muted-foreground',
              )}>
                {s.type}
              </span>
              <div className="min-w-0">
                {s.error ? (
                  <p className="font-mono text-xs text-destructive/80">{s.error}</p>
                ) : records.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No {s.type} records</p>
                ) : (
                  <div className="space-y-0.5">
                    {records.map((rec, i) => <p key={i} className="break-all font-mono text-xs text-foreground/85">{fmt(rec)}</p>)}
                  </div>
                )}
              </div>
              <span className="pt-0.5 text-right text-[11px] tabular-nums text-muted-foreground">
                {s.rows.length > 0 && records.length > 0 && (
                  <span className={agree === s.rows.length ? 'text-term' : 'text-amber-500'}>{agree}/{s.rows.length} resolvers</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function Metric({ label, value, tone }) {
  return (
    <div className="bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('mt-1 text-lg font-semibold tabular-nums text-foreground', tone)}>{value}</p>
    </div>
  );
}
