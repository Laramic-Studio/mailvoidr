import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { buildCodeSamples, CODE_SAMPLE_LANGS, type CodeSampleId } from "@/content/marketing/code-samples";
import { CopyIcon, useCopy } from "./ui";

// Public docs URL, so a local .env never leaks into the sample. Tracking flags are paid-only, so they're dropped here.
const SAMPLES = buildCodeSamples("https://api.mailvoidr.com/api/v1/mail/send");
const clean = (s: string) => s.replace(/^.*track_(opens|clicks).*\n/gm, "").replace(/(here\.<\/p>"),(\n\s*}')/, "$1$2");

export function CodeDesk() {
  const [id, setId] = useState<CodeSampleId>("send_node");
  const [html, setHtml] = useState<Partial<Record<CodeSampleId, string>>>({});
  const { copied, copy } = useCopy();
  const lang = CODE_SAMPLE_LANGS.find((l) => l.id === id)!;
  const code = useMemo(() => clean(SAMPLES[id]), [id]);

  useEffect(() => {
    if (html[id]) return;
    let off = false;
    void import("shiki").then(({ codeToHtml }) =>
      codeToHtml(code, { lang: lang.language, theme: "vesper", colorReplacements: { "#ffc799": "#3ecf8e", "#99ffe4": "#a9efcd", "#101010": "#131715" } }).then((h) => {
        if (!off) setHtml((m) => ({ ...m, [id]: h }));
      }),
    );
    return () => {
      off = true;
    };
  }, [id, code, lang.language, html]);

  return (
    <div className="overflow-hidden rounded-[14px] bg-desk">
      <div className="flex items-center justify-between gap-4 px-3 pt-3">
        <div role="tablist" aria-label="Language" className="noscroll flex gap-1 overflow-x-auto">
          {CODE_SAMPLE_LANGS.map((l) => (
            <button
              key={l.id}
              role="tab"
              type="button"
              aria-selected={l.id === id}
              onClick={() => setId(l.id)}
              className={cn("h-9 shrink-0 rounded-lg px-3 text-[14px] transition-colors", l.id === id ? "bg-[#28302c] text-fog" : "text-ash hover:text-fog")}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button type="button" aria-label="Copy code" onClick={() => copy(code)} className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-colors hover:bg-tray", copied ? "text-mint" : "text-ash")}>
          <CopyIcon done={Boolean(copied)} />
        </button>
      </div>
      <div className="noscroll h-[430px] overflow-auto p-6" tabIndex={0} aria-label={`${lang.label} example`}>
        {html[id] ? <div dangerouslySetInnerHTML={{ __html: html[id]! }} /> : <pre className="text-[13px] leading-[1.75] text-ash">{code}</pre>}
      </div>
      <div className="flex items-center gap-3 bg-tray px-6 py-4 text-[14px]">
        <span className="rounded-md bg-mint px-2 py-0.5 font-semibold tabular-nums text-ink">202</span>
        <span className="text-ash">Accepted and queued. Follow it with the id you get back.</span>
      </div>
    </div>
  );
}
