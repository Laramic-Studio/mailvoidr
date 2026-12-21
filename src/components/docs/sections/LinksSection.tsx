import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { DocsSection } from "@/content/docs/types";
import { SectionShell } from "./SectionShell";

export function LinksSection({ section }: { section: Extract<DocsSection, { kind: "links" }> }) {
  return (
    <SectionShell id={section.id} title={section.title} body={section.body}>
      <ul className="mt-4 space-y-1">
        {section.links.map((item) => (
          <li key={item.href}>
            <Link to={item.href} className="group inline-flex items-center gap-2 rounded-full py-1 text-[15px] text-primary">
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              <span className="group-hover:underline">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
