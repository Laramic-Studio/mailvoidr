import type { ReactNode } from "react";
import { BODY, SECTION_TITLE } from "../styles";
import { InlineText } from "./InlineText";

/** A guide section: its anchor, title, optional opening line, then its content. */
export function SectionShell({ id, title, body, children }: { id: string; title: string; body?: string; children?: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className={SECTION_TITLE}>{title}</h2>
      {body ? (
        <p className={`mt-3 ${BODY}`}>
          <InlineText text={body} />
        </p>
      ) : null}
      {children}
    </section>
  );
}
