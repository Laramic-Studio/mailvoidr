import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PillButton } from '@/components/avara/PillButton';
import { fieldClass } from '@/components/newsletter/classes';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { WhitelistActions } from '@/hooks/useWhitelistActions';

function AddIpForm({ actions }: { actions: WhitelistActions }) {
  const [ip, setIp] = useState('');
  const [label, setLabel] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (ip.trim()) void actions.addIp(ip.trim(), label.trim());
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Add a server IP</DialogTitle>
        <DialogDescription className="text-[13px]">
          Recipients see “via mailvoidr.com” next to your address. To avoid that,{' '}
          <Link to="/dashboard/domains" className="text-foreground underline underline-offset-4">
            verify a domain
          </Link>{' '}
          instead.
        </DialogDescription>
      </DialogHeader>
      <label className="block text-[13px]">
        Public IP address
        <input data-testid="ip-whitelist-input" value={ip} onChange={(event) => setIp(event.target.value)} placeholder="203.0.113.10" autoComplete="off" spellCheck={false} className={`${fieldClass} mt-1.5 font-code`} />
      </label>
      <label className="block text-[13px]">
        Name (optional)
        <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Production server" className={`${fieldClass} mt-1.5`} />
      </label>
      <DialogFooter>
        <PillButton onClick={() => actions.setAdding(false)}>Cancel</PillButton>
        <PillButton type="submit" primary busy={actions.addPending} disabled={actions.addPending || !ip.trim()} data-testid="ip-whitelist-add">
          Add IP
        </PillButton>
      </DialogFooter>
    </form>
  );
}

export function AddIpDialog({ actions }: { actions: WhitelistActions }) {
  return (
    <Dialog open={actions.adding} onOpenChange={actions.setAdding}>
      <DialogContent className="max-w-md">
        <AddIpForm actions={actions} />
      </DialogContent>
    </Dialog>
  );
}
