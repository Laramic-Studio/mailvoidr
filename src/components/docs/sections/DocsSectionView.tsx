import type { buildDocsLanguageTabs } from "@/content/docs/samples";
import type { DocsSection } from "@/content/docs/types";
import { CodeSection, SendTabsSection } from "./CodeSections";
import { EndpointsSection } from "./EndpointsSection";
import { LinksSection } from "./LinksSection";
import { ProseSection } from "./ProseSection";
import { TableSection } from "./TableSection";

/** Picks the right look for one section of a guide. */
export function DocsSectionView({
  section,
  languageTabs,
}: {
  section: DocsSection;
  languageTabs: ReturnType<typeof buildDocsLanguageTabs>;
}) {
  switch (section.kind) {
    case "prose":
      return <ProseSection section={section} />;
    case "code":
      return <CodeSection section={section} />;
    case "send-tabs":
      return <SendTabsSection section={section} languageTabs={languageTabs} />;
    case "links":
      return <LinksSection section={section} />;
    case "endpoints":
      return <EndpointsSection section={section} />;
    case "table":
      return <TableSection section={section} />;
    default:
      return null;
  }
}
