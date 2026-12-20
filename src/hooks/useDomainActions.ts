import { useState } from 'react';
import { useDomainMutations } from '@/hooks/useDomains';
import { toastError, toastFailure, toastSuccess } from '@/lib/toast';
import type { VerifiedDomain } from '@/types';

/** Add, verify and remove for domains, and which drawer or dialog is open. */
export function useDomainActions() {
  const { create, verify, remove } = useDomainMutations();
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<VerifiedDomain | null>(null);

  async function addDomain(domain: string) {
    try {
      const result = await create.mutateAsync(domain);
      setAdding(false);
      setOpenId(result.domain.id);
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not add domain.');
    }
  }

  async function verifyDomain(id: string) {
    setVerifyingId(id);
    try {
      const result = await verify.mutateAsync(id);
      if (result.diagnostics) {
        const hints = Object.entries(result.diagnostics)
          .filter(([, detail]) => !detail.verified && detail.hint)
          .map(([purpose, detail]) => `${purpose.toUpperCase()}: ${detail.hint}`);
        toastFailure(hints.length > 0 ? hints.join(' ') : result.message);
      } else {
        toastSuccess(result.message);
      }
    } catch (error) {
      toastError(error, 'Could not verify domain.');
    } finally {
      setVerifyingId(null);
    }
  }

  async function removeDomain() {
    if (!removing) return;
    try {
      const result = await remove.mutateAsync(removing.id);
      if (openId === removing.id) setOpenId(null);
      setRemoving(null);
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not remove domain.');
    }
  }

  return {
    adding, setAdding, addDomain, addPending: create.isPending,
    openId, setOpenId,
    verifyingId, verifyDomain,
    removing, setRemoving, removeDomain, removePending: remove.isPending,
  };
}

export type DomainActions = ReturnType<typeof useDomainActions>;
