import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { useTwoFactor } from '@/hooks/useTwoFactor';
import type { SettingsSnapshot } from '@/types';
import { PasswordPanel } from './PasswordPanel';
import { SettingRow } from './SettingRow';
import { TwoFactorDialogs } from './TwoFactorDialogs';

export function SecuritySettings({ settings }: { settings: SettingsSnapshot }) {
  const twoFactor = useTwoFactor();
  const on = settings.profile.two_factor_enabled;

  return (
    <>
      <Panel title="Two-factor authentication" description={on ? 'On. Signing in needs a code from your phone.' : 'Off. Add a code from your phone when you sign in.'}
        action={
          !on && (
            <PillButton primary data-testid="two-factor-enable" busy={twoFactor.starting} disabled={twoFactor.starting} onClick={() => void twoFactor.start()}>
              Turn on
            </PillButton>
          )
        }
      >
        {on && (
          <div className="pb-2">
            <SettingRow title="Recovery codes" description="Sign in with one of these if you lose your phone">
              <PillButton data-testid="two-factor-codes" busy={twoFactor.loadingCodes} disabled={twoFactor.loadingCodes} onClick={() => void twoFactor.showCodes()}>
                Show codes
              </PillButton>
            </SettingRow>
            <SettingRow title="Turn off two-factor" description="Your password alone will be enough to sign in">
              <PillButton data-testid="two-factor-disable" onClick={() => twoFactor.setTurningOff(true)}>Turn off</PillButton>
            </SettingRow>
          </div>
        )}
      </Panel>
      <PasswordPanel />
      <TwoFactorDialogs twoFactor={twoFactor} />
    </>
  );
}
