import { ChartNoAxesColumn, FilePenLine, FlaskConical, Lock } from 'lucide-react';
import { CopyAction } from '@/components/avara/CopyAction';
import { Panel } from '@/components/avara/Panel';

const CAN_DO = [
  { icon: FlaskConical, text: 'Send test emails to your sandbox and check their spam score' },
  { icon: ChartNoAxesColumn, text: 'Read your email logs, analytics, domains and webhooks' },
  { icon: FilePenLine, text: 'Turn a design into a template you can edit, and draft campaigns' },
];

const LIMITS = ['It can’t delete anything', 'It can’t send a campaign, only draft it', 'It sends real email only if you allow it'];

const PROMPTS = [
  'Turn this screenshot into an email template I can edit.',
  'Send a test welcome email to my sandbox and check its spam score.',
  'Did the password reset to ada@example.com get delivered?',
  'Which of my domains still need DNS records?',
  'Draft a campaign for my beta list announcing the new dashboard.',
];

/** What a connected app may and may not do. */
export function AgentAbilities() {
  return (
    <Panel title="What it can do">
      <ul className="space-y-3 px-6 text-[13.5px]">
        {CAN_DO.map(({ icon: Icon, text }) => (
          <li key={text} className="flex gap-3">
            <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {text}
          </li>
        ))}
      </ul>
      <ul className="mx-6 mb-6 mt-4 space-y-2.5 border-t border-foreground/[0.06] pt-4 text-[13px] text-muted-foreground">
        {LIMITS.map((text) => (
          <li key={text} className="flex gap-3">
            <Lock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            {text}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Things to ask once an app is connected. */
export function AgentPrompts() {
  return (
    <Panel title="Try asking">
      <ul className="divide-y divide-foreground/[0.06] px-6 pb-3">
        {PROMPTS.map((prompt) => (
          <li key={prompt} className="flex items-center gap-3 py-2.5 text-[13.5px]">
            <p className="min-w-0 flex-1">{prompt}</p>
            <CopyAction text={prompt} label="prompt" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
