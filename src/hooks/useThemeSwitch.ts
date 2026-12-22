import { useCallback } from "react";
import { useTheme } from "next-themes";
import { playThemeTransition } from "@/lib/themeTransition";

const query = (q: string) => typeof window.matchMedia === "function" && window.matchMedia(q).matches;

/**
 * setTheme with the full-screen switch animation. Plays only when the page actually
 * changes between light and dark, and never for people who ask for reduced motion.
 */
export function useThemeSwitch() {
  const { setTheme } = useTheme();

  return useCallback(
    (value: string) => {
      const toDark = value === "dark" || (value === "system" && query("(prefers-color-scheme: dark)"));
      const isDark = document.documentElement.classList.contains("dark");

      if (toDark === isDark || query("(prefers-reduced-motion: reduce)")) {
        setTheme(value);
        return;
      }
      playThemeTransition(toDark, () => setTheme(value));
    },
    [setTheme],
  );
}
