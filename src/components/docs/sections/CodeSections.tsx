import { useState } from "react";
import { CodePanel } from "@/components/avara/CodePanel";
import { PillTabs } from "@/components/avara/PillTabs";
import type { LanguageTab } from "@/components/ui/code-block";
import type { DocsSection } from "@/content/docs/types";
import { SectionShell } from "./SectionShell";

const MAX_HEIGHT = 480;

const SHIKI_LANG: Record<string, string> = {
  bash: "bash",
  json: "json",
  javascript: "javascript",
  typescript: "typescript",
  text: "text",
  php: "php",
  go: "go",
  python: "python",
};

const FILENAME: Record<string, string> = { bash: "Terminal", json: "JSON", text: "Plain text" };

export function CodeSection({ section }: { section: Extract<DocsSection, { kind: "code" }> }) {
  return (
    <SectionShell id={section.id} title={section.title} body={section.body}>
      <CodePanel
        className="mt-5"
        language={SHIKI_LANG[section.language] ?? section.language}
        filename={FILENAME[section.language] ?? section.title}
        code={section.code}
        maxHeight={MAX_HEIGHT}
      />
    </SectionShell>
  );
}

/** The dashboard's code look: language pills above one code panel. */
export function LanguageCode({ tabs }: { tabs: LanguageTab[] }) {
  const [label, setLabel] = useState(tabs[0]?.label ?? "");
  const tab = tabs.find((item) => item.label === label) ?? tabs[0];
  if (!tab) return null;

  return (
    <div className="mt-5 space-y-3">
      <PillTabs label="Language" items={tabs.map((item) => ({ value: item.label, label: item.label }))} value={tab.label} onChange={setLabel} />
      <CodePanel code={tab.code} copyText={tab.copyCode} language={tab.language ?? "text"} filename={tab.filename} maxHeight={MAX_HEIGHT} />
    </div>
  );
}

export function SendTabsSection({ section, languageTabs }: { section: Extract<DocsSection, { kind: "send-tabs" }>; languageTabs: LanguageTab[] }) {
  return (
    <SectionShell id={section.id} title={section.title} body={section.body}>
      <LanguageCode tabs={languageTabs} />
    </SectionShell>
  );
}
