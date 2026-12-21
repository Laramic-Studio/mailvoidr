import { Link } from "react-router-dom";
import { Notice } from "@/components/avara/Notice";
import type { DocsSection } from "@/content/docs/types";
import { BODY } from "../styles";
import { InlineText } from "./InlineText";
import { SectionShell } from "./SectionShell";

export function ProseSection({ section }: { section: Extract<DocsSection, { kind: "prose" }> }) {
  const { callout } = section;
  return (
    <SectionShell id={section.id} title={section.title}>
      <div className="mt-3 space-y-3">
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph} className={BODY}>
            <InlineText text={paragraph} />
          </p>
        ))}
      </div>
      {callout ? (
        <Notice tone="good" className="mt-5">
          <strong className="block font-medium">{callout.title}</strong>
          <span className="text-muted-foreground">
            <InlineText text={callout.body} />
            {callout.link ? (
              <>
                {" "}
                <Link className="text-primary hover:underline" to={callout.link.to}>
                  {callout.link.label}
                </Link>
                .
              </>
            ) : null}
          </span>
        </Notice>
      ) : null}
    </SectionShell>
  );
}
