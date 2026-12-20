import { useState } from 'react';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';
import { toastError, toastFailure } from '@/lib/toast';
import type { TwoFactorSetup } from '@/types';

/** Turning two-factor on and off, the recovery codes, and which of those dialogs is open. */
export function useTwoFactor() {
  const { enableTwoFactor, confirmTwoFactor, disableTwoFactor, recoveryCodes } = useSettingsMutations();
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [turningOff, setTurningOff] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);

  async function start() {
    try {
      setSetup((await enableTwoFactor.mutateAsync()).setup);
    } catch (error) {
      toastError(error, 'Could not start two-factor setup.');
    }
  }

  async function showCodes() {
    try {
      const { recovery_codes } = await recoveryCodes.mutateAsync();
      if (recovery_codes.length > 0) setCodes(recovery_codes);
      else toastFailure('There are no recovery codes for your account.');
    } catch (error) {
      toastError(error, 'Could not load your recovery codes.');
    }
  }

  async function confirm(code: string) {
    if (!(await report(() => confirmTwoFactor.mutateAsync(code), 'Two-factor is on.', "That code didn't work. Try the newest one."))) return;
    setSetup(null);
    // The moment to save them: without these, a lost phone locks the account.
    await showCodes();
  }

  async function turnOff(password: string) {
    if (await report(() => disableTwoFactor.mutateAsync(password), 'Two-factor is off.', 'Could not turn off two-factor.')) setTurningOff(false);
  }

  return {
    setup, start, starting: enableTwoFactor.isPending, cancelSetup: () => setSetup(null),
    confirm, confirming: confirmTwoFactor.isPending,
    turningOff, setTurningOff, turnOff, turnOffPending: disableTwoFactor.isPending,
    codes, showCodes, loadingCodes: recoveryCodes.isPending, hideCodes: () => setCodes(null),
  };
}

export type TwoFactor = ReturnType<typeof useTwoFactor>;
