import { useState } from 'react';
import { useWhitelistedIpMutations } from '@/hooks/useWhitelistedIps';
import { toastError, toastSuccess } from '@/lib/toast';
import type { WhitelistedSendingIp } from '@/types';

/** Adding and removing whitelisted IPs, and which dialog is open. */
export function useWhitelistActions() {
  const { create, remove } = useWhitelistedIpMutations();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<WhitelistedSendingIp | null>(null);

  async function addIp(ipAddress: string, label: string) {
    try {
      await create.mutateAsync({ ip_address: ipAddress, label: label || null });
      setAdding(false);
      toastSuccess(`${ipAddress} added.`);
    } catch (error) {
      toastError(error, 'Could not add this IP address.');
    }
  }

  async function removeIp() {
    if (!removing) return;
    try {
      await remove.mutateAsync(removing.id);
      setRemoving(null);
      toastSuccess(`${removing.ip_address} removed.`);
    } catch (error) {
      toastError(error, 'Could not remove this IP address.');
    }
  }

  return { adding, setAdding, addIp, addPending: create.isPending, removing, setRemoving, removeIp, removePending: remove.isPending };
}

export type WhitelistActions = ReturnType<typeof useWhitelistActions>;
