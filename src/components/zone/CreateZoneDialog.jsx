import React, { useState } from 'react';
import { Globe, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { createZone } from '../../services/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '../ui/dialog';

const DOMAIN_RE = /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z0-9-]{1,63})+$/i;

export default function CreateZoneDialog({ onCreated, remaining, size = 'md', label = 'Add domain', className }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const value = name.trim().toLowerCase();
    if (!DOMAIN_RE.test(value)) { setErr('Enter a valid domain, e.g. example.com'); return; }
    setErr(''); setCreating(true);
    try {
      await createZone(value);
      toast.success(`Zone “${value}” created`);
      setName(''); setOpen(false); onCreated?.();
    } catch (e2) {
      toast.error('Failed to create zone: ' + (e2.response?.data?.error || e2.message));
    } finally { setCreating(false); }
  };

  const limitReached = remaining != null && remaining <= 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-add-zone size={size} disabled={limitReached} title={limitReached ? 'Zone limit reached' : undefined} className={className}>
          <Plus className="size-3.5" /> {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a domain</DialogTitle>
          <DialogDescription>Create a new DNS zone. You can verify ownership and add records right after.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="zone-name">Domain name</Label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="zone-name" autoFocus placeholder="example.com" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} className="pl-10 font-mono" aria-invalid={!!err} />
            </div>
            {err && <p className="text-xs text-destructive">{err}</p>}
          </div>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={creating}>{creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create zone</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
