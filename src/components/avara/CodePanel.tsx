import { CodeRenderer } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";
import { CopyAction } from "./CopyAction";
import { WELL } from "./styles";

/** Code to copy, with the file it belongs in. Follows the light and dark theme. */
export function CodePanel({
  code,
  copyText = code,
  language,
  filename,
  maxHeight,
  className,
}: {
  code: string;
  /** What the copy button copies, when it differs from what is shown (a hidden password). */
  copyText?: string;
  language: string;
  filename: string;
  /** Scroll the code past this many pixels. */
  maxHeight?: number;
  className?: string;
}) {
  return (
    <div data-testid="code-block" className={cn("min-w-0 overflow-hidden rounded-[1.25rem]", WELL, className)}>
      <div className="flex items-center justify-between gap-3 pl-4 pr-2 pt-2">
        <span className="truncate font-code text-[12px] text-muted-foreground">{filename}</span>
        <CopyAction text={copyText} label="code" testId="code-copy-btn" />
      </div>
      <div className="[&_.text-sm]:text-[12.5px] [&_code]:font-code [&_pre]:font-code">
        <CodeRenderer code={code} language={language} scrollable={maxHeight !== undefined} maxHeight={maxHeight} bodyClassName="bg-transparent [scrollbar-width:thin]" />
      </div>
    </div>
  );
}
