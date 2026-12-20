import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MenuList } from "./MenuList";
import { FOCUS, MENU_CHEVRON, MENU_ITEM, MENU_PANEL, MENU_TRIGGER, WELL, WELL_HOVER } from "./styles";

export interface MultiOption {
  value: string;
  label: string;
  leading?: ReactNode;
}

const CHIP = "pop-in inline-flex h-7 items-center gap-1.5 rounded-full bg-card text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-white/[0.08]";

/** The select, but several options can be on. The first pick shows as a removable chip, the rest as "+2". Adapted from Avara UI (MIT). */
export function MultiSelect({
  options,
  value,
  onChange,
  allLabel,
  label,
  testId,
}: {
  options: readonly MultiOption[];
  value: string[];
  onChange: (value: string[]) => void;
  /** Shown when nothing is picked, and as the first option that clears the rest. */
  allLabel: string;
  label: string;
  testId: string;
}) {
  const picked = options.filter((option) => value.includes(option.value));
  const names = picked.map((option) => option.label).join(", ");
  const toggle = (key: string) => onChange(value.includes(key) ? value.filter((v) => v !== key) : [...value, key]);

  const item = (key: string, on: boolean, onToggle: () => void, text: string, leading?: ReactNode) => (
    <Menu.CheckboxItem
      key={key}
      data-pill=""
      data-testid={`${testId}-${key}`}
      checked={on}
      onCheckedChange={onToggle}
      onSelect={(event) => event.preventDefault()}
      className={MENU_ITEM}
    >
      {leading}
      <span className="truncate">{text}</span>
      <Menu.ItemIndicator className="absolute right-3 text-primary">
        <Check className="pop-in h-4 w-4" />
      </Menu.ItemIndicator>
    </Menu.CheckboxItem>
  );

  return (
    <div className="relative">
      <Menu.Root modal={false}>
        <Menu.Trigger data-testid={testId} aria-label={`${label}: ${names || allLabel}`} className={cn(MENU_TRIGGER, WELL, WELL_HOVER)}>
          <span className="truncate">{picked.length === 0 && allLabel}</span>
          <span className={MENU_CHEVRON}>
            <ChevronDown className="h-4 w-4" />
          </span>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content align="start" sideOffset={8} className={cn(MENU_PANEL, "min-w-[max(12rem,var(--radix-dropdown-menu-trigger-width))] p-1.5")}>
            <MenuList>
              {item("all", picked.length === 0, () => onChange([]), allLabel)}
              {options.map((o) => item(o.value, value.includes(o.value), () => toggle(o.value), o.label, o.leading))}
            </MenuList>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>

      {/* Laid over the field, because a button cannot hold another button. */}
      {picked.length > 0 && (
        <div className="pointer-events-none absolute inset-y-0 left-2 right-10 flex items-center gap-1.5">
          <span key={picked[0].value} className={cn(CHIP, "min-w-0 pl-2.5 pr-1")}>
            {picked[0].leading}
            <span className="truncate">{picked[0].label}</span>
            <button
              type="button"
              aria-label={`Remove ${picked[0].label}`}
              onClick={() => toggle(picked[0].value)}
              className={cn("pointer-events-auto grid h-5 w-5 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground", FOCUS)}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
          {picked.length > 1 && <span className={cn(CHIP, "shrink-0 px-2.5 tabular-nums")}>+{picked.length - 1}</span>}
        </div>
      )}
    </div>
  );
}
