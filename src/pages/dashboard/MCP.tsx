import { BookOpen } from 'lucide-react';
import { PillLink } from '@/components/avara/PillLink';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { AgentAbilities, AgentPrompts } from '@/components/mcp/AgentGuide';
import { ConnectedApps } from '@/components/mcp/ConnectedApps';
import { ConnectPanel } from '@/components/mcp/ConnectPanel';
import { PageHeader } from '@/components/PageHeader';

export default function MCP() {
  return (
    <DashboardLayout>
      <PageHeader
        title="MCP"
        description="Let Claude, ChatGPT, Cursor or another AI app work with the email in this workspace."
        actions={
          <PillLink to="/docs/ai-agents" icon={BookOpen}>
            Docs
          </PillLink>
        }
      />
      <div className="grid items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <ConnectPanel />
          <ConnectedApps />
        </div>
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <AgentAbilities />
          <AgentPrompts />
        </div>
      </div>
    </DashboardLayout>
  );
}
