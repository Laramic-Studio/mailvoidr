import { useEffect, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useThemeSwitch } from "@/hooks/useThemeSwitch";
import { PillButton } from "@/components/avara/PillButton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Auto", icon: Monitor },
];

/** Light, dark, or whatever the device uses. */
export function ThemeMenu() {
  const { theme } = useTheme();
  const setTheme = useThemeSwitch();
  const [mounted, setMounted] = useState(false);
  // The saved theme is only known in the browser.
  useEffect(() => setMounted(true), []);
  const current = THEMES.find(({ value }) => mounted && value === theme) ?? THEMES[2];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PillButton data-testid="theme-menu-trigger" aria-label={`Theme: ${current.label}`} className="w-9 px-0">
          <current.icon className="h-4 w-4" />
        </PillButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-40">
        {THEMES.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem key={value} data-testid={`theme-${value}`} onClick={() => setTheme(value)}>
            <Icon />
            {label}
            {value === current.value && <Check className="ml-auto text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
