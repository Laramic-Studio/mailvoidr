import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Notice } from '@/components/avara/Notice';
import { PanelSkeleton } from '@/components/avara/PanelSkeleton';
import { PillTabs } from '@/components/avara/PillTabs';
import { BackLink } from '@/components/BackLink';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { EmailTab } from '@/components/signup-forms/EmailTab';
import { FormControls } from '@/components/signup-forms/FormControls';
import { FormPreview } from '@/components/signup-forms/FormPreview';
import { FormTab } from '@/components/signup-forms/FormTab';
import { PageTab } from '@/components/signup-forms/PageTab';
import { ShareTab } from '@/components/signup-forms/ShareTab';
import { useFormBuilder } from '@/hooks/useFormBuilder';

const TABS = [
  { value: 'form', label: 'Form' },
  { value: 'email', label: 'Confirmation email' },
  { value: 'page', label: 'Thank-you page' },
  { value: 'share', label: 'Share' },
];

function Builder({ id }: { id: string }) {
  const builder = useFormBuilder(id);
  const [tab, setTab] = useState('form');
  const { form, query } = builder;

  if (!form) {
    return query.isError ? (
      <QueryErrorState error={query.error} subject="this form" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
    ) : (
      <PanelSkeleton label="Loading form" />
    );
  }

  return (
    <>
      <PageHeader
        title={form.name}
        description={form.audience_name ? `Adds people to ${form.audience_name}.` : undefined}
        actions={<FormControls form={form} canEdit={builder.canEdit} />}
      />
      <div className="space-y-5">
        {form.status !== 'active' && <Notice tone="warn" testId="form-paused">This form is paused. Its link says the form is unavailable.</Notice>}
        <PillTabs testId="form-tab" label="Form section" items={TABS} value={tab} onChange={setTab} />
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            {tab === 'form' && <FormTab builder={builder} form={form} />}
            {tab === 'email' && <EmailTab builder={builder} form={form} />}
            {tab === 'page' && <PageTab builder={builder} form={form} />}
            {tab === 'share' && <ShareTab form={form} />}
          </div>
          <aside className="min-w-0 lg:sticky lg:top-4"><FormPreview form={form} tab={tab} /></aside>
        </div>
      </div>
    </>
  );
}

export default function FormBuilder() {
  const { id = '' } = useParams();
  return (
    <DashboardLayout>
      <BackLink to="/dashboard/forms">Signup forms</BackLink>
      <Builder key={id} id={id} />
    </DashboardLayout>
  );
}
