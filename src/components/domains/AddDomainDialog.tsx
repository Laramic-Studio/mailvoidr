import { useState, type FormEvent } from 'react';
import { PillButton } from '@/components/avara/PillButton';
import { fieldClass } from '@/components/newsletter/classes';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { DomainActions } from '@/hooks/useDomainActions';

function AddDomainForm({ actions }: { actions: DomainActions }) {
  const [domain, setDomain] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (domain.trim()) void actions.addDomain(domain.trim());
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Add a domain</DialogTitle>
        <DialogDescription className="text-[13px]">
          We recommend a subdomain like <span className="font-code">mail.yourcompany.com</span>.
        </DialogDescription>
      </DialogHeader>
      <label className="block text-[13px]">
        Domain
        <input data-testid="domain-add-input" value={domain} onChange={(event) => setDomain(event.target.value)} placeholder="mail.yourcompany.com" className={`${fieldClass} mt-1.5 font-code`} />
      </label>
      <DialogFooter>
        <PillButton onClick={() => actions.setAdding(false)}>Cancel</PillButton>
        <PillButton type="submit" primary busy={actions.addPending} disabled={actions.addPending || !domain.trim()}>
          Add domain
        </PillButton>
      </DialogFooter>
    </form>
  );
}

export function AddDomainDialog({ actions }: { actions: DomainActions }) {
  return (
    <Dialog open={actions.adding} onOpenChange={actions.setAdding}>
      <DialogContent data-testid="domain-add-modal" className="max-w-md">
        <AddDomainForm actions={actions} />
      </DialogContent>
    </Dialog>
  );
}
