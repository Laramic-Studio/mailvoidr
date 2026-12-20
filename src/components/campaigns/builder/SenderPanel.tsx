import { Link } from 'react-router-dom';
import { Panel } from '@/components/avara/Panel';
import { SelectField } from '@/components/avara/SelectField';
import { TextField } from '@/components/avara/TextField';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { splitMailbox } from '@/lib/newsletter/draft';

/** Who the email comes from. Only verified domains, or ours, can be picked. */
export function SenderPanel({ builder: { draft, set, facts } }: { builder: CampaignBuilderState }) {
  return (
    <Panel title="Sender">
      <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
        <TextField label="From name" placeholder="Acme" value={draft.fromName} onChange={(fromName) => set({ fromName })} />
        <TextField label="Reply-to (optional)" type="email" value={draft.replyTo} onChange={(replyTo) => set({ replyTo })} />
        <TextField
          label="From address"
          placeholder="news"
          value={draft.mailbox}
          onChange={(value) => set(splitMailbox(value, facts.allowedDomains))}
          note={facts.fromAddress && <span className="[overflow-wrap:anywhere]">Sends as {facts.fromAddress}</span>}
        />
        <SelectField
          label="Domain"
          value={draft.domain}
          onValueChange={(domain) => set({ domain, mailbox: draft.mailbox.replace(/@.*$/, '') })}
          options={[...new Set([...facts.allowedDomains, draft.domain])].map((domain) => ({ value: domain, label: domain }))}
          note={!facts.hasVerifiedDomain && <>To use your own, <Link to="/dashboard/domains" className="text-primary hover:underline">verify a domain</Link>.</>}
        />
      </div>
    </Panel>
  );
}
