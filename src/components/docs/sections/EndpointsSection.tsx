import { CopyAction } from "@/components/avara/CopyAction";
import { TRAY } from "@/components/avara/styles";
import type { DocsSection } from "@/content/docs/types";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";

export function EndpointsSection({ section }: { section: Extract<DocsSection, { kind: "endpoints" }> }) {
  return (
    <SectionShell id={section.id} title={section.title} body={section.body}>
      <ul className={cn(TRAY, "mt-5 divide-y divide-foreground/[0.06] rounded-[1.5rem] px-2 py-1")}>
        {section.endpoints.map((endpoint) => (
          <li key={`${endpoint.method} ${endpoint.path}`} className="flex items-center gap-3 py-2 pl-3 pr-1">
            <span
              className={cn(
                "w-12 shrink-0 rounded-full py-0.5 text-center font-code text-[11.5px] font-medium",
                endpoint.method === "POST" ? "bg-primary/10 text-primary" : "bg-foreground/[0.06] text-muted-foreground",
              )}
            >
              {endpoint.method}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-x-4 gap-y-0.5 sm:flex-row sm:items-center sm:justify-between">
              <code className="text-[13px] text-foreground [overflow-wrap:anywhere]">{endpoint.path}</code>
              {endpoint.description ? <span className="text-[13px] text-muted-foreground sm:text-right">{endpoint.description}</span> : null}
            </div>
            <CopyAction text={endpoint.path} label={endpoint.path} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
