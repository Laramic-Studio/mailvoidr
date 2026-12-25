import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { DocsSection } from "@/content/docs/types";
import { SectionShell } from "./SectionShell";

const LINK = "group inline-flex items-center gap-2 rounded-full py-1 text-[15px] text-primary";

function LinkLabel({ text }: { text: string }) {
  return (
    <>
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
      <span className="group-hover:underline">{text}</span>
    </>
  );
}

export function LinksSection({ section }: { section: Extract<DocsSection, { kind: "links" }> }) {
  return (
    <SectionShell id={section.id} title={section.title} body={section.body}>
      <ul className="mt-4 space-y-1">
        {section.links.map((item) => (
          <li key={item.href}>
            {item.href.startsWith("http") ? (
              <a href={item.href} target="_blank" rel="noreferrer" className={LINK}>
                <LinkLabel text={item.label} />
              </a>
            ) : (
              <Link to={item.href} className={LINK}>
                <LinkLabel text={item.label} />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
