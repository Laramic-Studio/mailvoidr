/**
 * Shared look for the components in this folder.
 * Adapted from Avara UI (https://avaraui.com), MIT License, © AlgorizeTech.
 */
export const SOFT = "ease-[cubic-bezier(0.22,1,0.36,1)]";
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** A recessed surface: inputs, table header, tab rails. */
export const WELL = "bg-[#F4F4F3] dark:bg-white/[0.05]";
export const WELL_HOVER = "hover:bg-[#ECECEA] dark:hover:bg-white/[0.09]";
/** The raised card everything sits on. */
export const TRAY =
  "rounded-[1.75rem] bg-card ring-1 ring-black/[0.04] dark:ring-border/60 shadow-[0_1px_2px_rgb(0_0_0/0.03),0_12px_28px_-20px_rgb(0_0_0/0.12)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-24px_rgb(0_0_0/0.22)]";
/** A sheet that floats just off the screen edge. */
export const DRAWER =
  "inset-y-2 right-2 flex h-auto w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden rounded-[1.75rem] border border-border/60 bg-card p-0 sm:inset-y-3 sm:right-3 sm:max-w-xl";
/** Behind a dialog. `dialog-veil` and `dialog-panel` (index.css) fade and blur both in and out. */
export const DIALOG_VEIL = "dialog-veil fixed inset-0 z-50 bg-black/25 backdrop-blur-[3px] dark:bg-black/50";
/** A centred dialog. On phones it is a sheet just above the bottom edge. */
export const DIALOG_PANEL =
  "dialog-panel fixed inset-x-2 bottom-2 z-50 mx-auto grid h-fit max-h-[88dvh] w-[calc(100%-1rem)] max-w-lg gap-4 overflow-y-auto rounded-[1.75rem] bg-card p-6 text-foreground shadow-[0_24px_48px_-24px_rgb(0_0_0/0.28)] outline-none ring-1 ring-black/[0.04] [scrollbar-width:none] dark:ring-border/60 sm:inset-y-0 sm:my-auto";
/** The raised pill that slides along a rail. */
export const RAISED = "bg-card dark:bg-white/[0.12] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_14px_-6px_rgba(0,0,0,0.16)]";
/** The field that opens a menu: select, multi-select. */
export const MENU_TRIGGER =
  "flex h-11 w-full items-center justify-between gap-2.5 whitespace-nowrap rounded-full pl-4 pr-2.5 text-left text-[13.5px] font-medium outline-none ring-2 ring-transparent transition-[background-color,box-shadow] duration-500 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
/** The round chevron at the end of a MENU_TRIGGER. It turns over while the menu is open. */
export const MENU_CHEVRON =
  "grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [[data-state=open]>&]:rotate-180";
/** The floating panel a menu opens. `menu-panel` (index.css) blurs it in and out. */
export const MENU_PANEL =
  "menu-panel z-50 overflow-hidden rounded-[1.5rem] bg-popover text-popover-foreground shadow-[0_24px_48px_-24px_rgb(0_0_0/0.28)] ring-1 ring-black/[0.05] dark:ring-border/60";
export const MENU_ITEM =
  "relative flex w-full cursor-pointer select-none items-center gap-3 rounded-[1rem] py-2 pl-3 pr-10 text-[13.5px] font-medium text-muted-foreground outline-none transition-colors duration-300 focus:text-foreground data-[state=checked]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50";
/** The small tile behind an option's icon. */
export const MENU_TILE = "hidden h-6 w-6 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-white/[0.07] sm:grid";
