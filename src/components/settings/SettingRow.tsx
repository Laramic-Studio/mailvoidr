import type { ReactNode } from 'react';

/** One setting: what it is on the left, its control on the right. Rows stack inside a Panel. */
export function SettingRow({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-5 border-t border-foreground/[0.06] px-6 py-4 first:border-t-0 first:pt-1">
      <div className="min-w-0">
        <p className="text-[13.5px] font-medium">{title}</p>
        {description && <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
