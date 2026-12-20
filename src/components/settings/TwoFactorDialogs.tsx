import { useState, type FormEvent } from 'react';
import { Check, Copy } from 'lucide-react';
import { CopyRow } from '@/components/avara/CopyRow';
import { PillButton } from '@/components/avara/PillButton';
import { WELL } from '@/components/avara/styles';
import { TextField } from '@/components/avara/TextField';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCopy } from '@/hooks/useCopy';
import { useLastValue } from '@/hooks/useLastValue';
import type { TwoFactor } from '@/hooks/useTwoFactor';
import { cn } from '@/lib/utils';
import type { TwoFactorSetup } from '@/types';

function SetupForm({ setup, twoFactor }: { setup: TwoFactorSetup; twoFactor: TwoFactor }) {
  const [code, setCode] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void twoFactor.confirm(code.trim());
  };

  return (
    <form onSubmit={submit} className="min-w-0 space-y-4">
      <DialogHeader>
        <DialogTitle>Turn on two-factor</DialogTitle>
        <DialogDescription className="text-[13px]">Scan this with an authenticator app, then type the 6-digit code it shows.</DialogDescription>
      </DialogHeader>
      {/* The QR code is drawn by our own server. */}
      <div className="mx-auto w-fit rounded-[1.25rem] bg-white p-3" dangerouslySetInnerHTML={{ __html: setup.qr_svg }} />
      <dl>
        <CopyRow label="Setup key" value={setup.secret_key} />
      </dl>
      <TextField label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={setCode} data-testid="two-factor-code" />
      <DialogFooter>
        <PillButton onClick={twoFactor.cancelSetup}>Cancel</PillButton>
        <PillButton type="submit" primary busy={twoFactor.confirming} disabled={twoFactor.confirming || code.trim().length < 6}>
          Turn on
        </PillButton>
      </DialogFooter>
    </form>
  );
}

function TurnOffForm({ twoFactor }: { twoFactor: TwoFactor }) {
  const [password, setPassword] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void twoFactor.turnOff(password);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Turn off two-factor?</DialogTitle>
        <DialogDescription className="text-[13px]">Your password alone will be enough to sign in.</DialogDescription>
      </DialogHeader>
      <TextField label="Your password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
      <DialogFooter>
        <PillButton onClick={() => twoFactor.setTurningOff(false)}>Cancel</PillButton>
        <PillButton type="submit" danger busy={twoFactor.turnOffPending} disabled={twoFactor.turnOffPending || !password}>
          Turn off
        </PillButton>
      </DialogFooter>
    </form>
  );
}

function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const { copied, copy } = useCopy();
  return (
    <>
      <DialogHeader>
        <DialogTitle>Recovery codes</DialogTitle>
        <DialogDescription className="text-[13px]">Keep these somewhere safe. Each one signs you in once if you lose your phone.</DialogDescription>
      </DialogHeader>
      <ul className={cn('grid gap-x-6 gap-y-2 rounded-[1.25rem] p-5 font-code text-[13px] sm:grid-cols-2', WELL)}>
        {codes.map((code) => (
          <li key={code} className="break-all">{code}</li>
        ))}
      </ul>
      <DialogFooter>
        <PillButton icon={copied ? Check : Copy} onClick={() => void copy(codes.join('\n'))}>
          {copied ? 'Copied' : 'Copy all'}
        </PillButton>
        <PillButton primary onClick={onDone}>Done</PillButton>
      </DialogFooter>
    </>
  );
}

export function TwoFactorDialogs({ twoFactor }: { twoFactor: TwoFactor }) {
  const setup = useLastValue(twoFactor.setup);
  const codes = useLastValue(twoFactor.codes);

  return (
    <>
      <Dialog open={Boolean(twoFactor.setup)} onOpenChange={(open) => !open && twoFactor.cancelSetup()}>
        <DialogContent className="max-w-md">{setup && <SetupForm setup={setup} twoFactor={twoFactor} />}</DialogContent>
      </Dialog>
      <Dialog open={twoFactor.turningOff} onOpenChange={twoFactor.setTurningOff}>
        <DialogContent className="max-w-md">
          <TurnOffForm twoFactor={twoFactor} />
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(twoFactor.codes)} onOpenChange={(open) => !open && twoFactor.hideCodes()}>
        <DialogContent className="max-w-md">{codes && <RecoveryCodes codes={codes} onDone={twoFactor.hideCodes} />}</DialogContent>
      </Dialog>
    </>
  );
}
