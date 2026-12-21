import { StatusPill } from "@/components/avara/StatusPill";
import { TRAY } from "@/components/avara/styles";
import { INCIDENT_STATUS_LABEL } from "@/content/marketing/status";
import { cn } from "@/lib/utils";
import type { StatusComponent, StatusIncident } from "@/types/status";

const when = (iso: string) =>
  new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

/** A posted problem and every update on it, newest first. */
export function IncidentCard({ incident, components }: { incident: StatusIncident; components: StatusComponent[] }) {
  const resolved = incident.resolved_at !== null;
  const affected = incident.components.map((id) => components.find((c) => c.id === id)?.name ?? id).join(", ");

  return (
    <article data-testid="status-incident" className={cn(TRAY, "p-6")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[17px] font-medium">{incident.title}</h3>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {affected} · {when(incident.started_at)}
            {resolved && incident.resolved_at ? ` to ${when(incident.resolved_at)}` : ""}
          </p>
        </div>
        <StatusPill
          status={incident.status}
          label={INCIDENT_STATUS_LABEL[incident.status]}
          tone={resolved ? "success" : incident.impact === "major" ? "error" : "warn"}
        />
      </div>
      <ol className="mt-5 space-y-4 border-l border-border pl-4">
        {incident.updates.map((update) => (
          <li key={update.created_at + update.status}>
            <div className="text-[12.5px] text-muted-foreground">
              <span className="font-medium text-foreground">{INCIDENT_STATUS_LABEL[update.status]}</span> · {when(update.created_at)}
            </div>
            <p className="mt-1 whitespace-pre-line text-pretty text-[14.5px] leading-relaxed text-foreground/85">{update.message}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}
