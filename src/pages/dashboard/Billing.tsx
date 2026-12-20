import { PanelSkeleton } from '@/components/avara/PanelSkeleton';
import { BillingNotices } from '@/components/billing/BillingNotices';
import { ComparePlans } from '@/components/billing/ComparePlans';
import { CurrentPlanPanel } from '@/components/billing/CurrentPlanPanel';
import { ExtraEmailsCard } from '@/components/billing/ExtraEmailsCard';
import { FoundingCelebration } from '@/components/billing/FoundingCelebration';
import { PlansSection } from '@/components/billing/PlansSection';
import { RenewalCard } from '@/components/billing/RenewalCard';
import { VolumePanel } from '@/components/billing/VolumePanel';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useBilling } from '@/hooks/useBilling';
import { useCheckoutReturn } from '@/hooks/useCheckoutReturn';
import { usePlanPicker } from '@/hooks/usePlanPicker';

export default function Billing() {
  const query = useBilling();
  const picker = usePlanPicker();
  const { celebration, dismiss } = useCheckoutReturn();
  const billing = query.data;
  const subscription = billing?.subscription;
  const canManage = billing?.can_manage_billing !== false;
  const paying = Boolean(subscription?.is_active) && billing?.plan?.slug !== 'free';

  return (
    <DashboardLayout>
      {celebration && <FoundingCelebration number={celebration.number} of={celebration.of} planName={celebration.plan} onClose={dismiss} />}
      <PageHeader title="Billing" description="Your plan, what you've used, and how you pay." />
      {billing ? (
        <div className="space-y-5">
          <BillingNotices billing={billing} picker={picker} />
          <CurrentPlanPanel billing={billing} />
          {paying && subscription && (
            <div className="grid gap-5 lg:grid-cols-2">
              <RenewalCard subscription={subscription} autoRenewEnabled={billing.auto_renew_enabled ?? false} cardSetupOffer={canManage ? billing.card_setup : null} />
              {canManage && billing.topup && <ExtraEmailsCard offer={billing.topup} subscription={subscription} />}
            </div>
          )}
          <PlansSection picker={picker} autoCharge={billing.auto_renew_enabled ?? false} />
          <VolumePanel picker={picker} />
          <ComparePlans currentSlug={picker.context.currentSlug} />
        </div>
      ) : query.isError ? (
        <QueryErrorState error={query.error} subject="billing" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
      ) : (
        <PanelSkeleton label="Loading billing" />
      )}
    </DashboardLayout>
  );
}
