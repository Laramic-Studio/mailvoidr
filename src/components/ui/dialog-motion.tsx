import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"

import { blurIn } from "@/components/avara/motion"
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll"

/* Adapted from Avara UI (https://avaraui.com), MIT License, © AlgorizeTech. */

const GROW_MS = 520
/** How far through the growth the real panel takes over. */
const LANDED = 0.78
/** A dialog opening later than this after a click was not opened by it. */
const RECENT_MS = 400

let lastClick: { box: DOMRect; radius: string; at: number } | null = null

if (typeof window !== "undefined") {
  window.addEventListener(
    "click",
    (event) => {
      const el = (event.target as Element | null)?.closest?.("button, a, [role='menuitem']")
      // Measured now, because the button may be gone by the time the dialog shows.
      lastClick = el
        ? { box: el.getBoundingClientRect(), radius: getComputedStyle(el).borderTopLeftRadius, at: performance.now() }
        : null
    },
    true,
  )
}

const boxStyle = (box: DOMRect, borderRadius: string) => ({
  left: `${box.left}px`,
  top: `${box.top}px`,
  width: `${box.width}px`,
  height: `${box.height}px`,
  borderRadius,
})

/** A blank panel swells out of the clicked button, then the real one takes its place. */
function growFrom(panel: HTMLElement) {
  const from = lastClick
  if (!from || from.box.width === 0 || performance.now() - from.at > RECENT_MS || !panel.animate) return false

  const drop = document.createElement("span")
  drop.className = "pointer-events-none fixed z-50 bg-card ring-1 ring-black/[0.04] dark:ring-border/60"
  panel.before(drop)
  panel.dataset.grown = ""
  const timing = { duration: GROW_MS, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
  drop.animate([boxStyle(from.box, from.radius), boxStyle(panel.getBoundingClientRect(), "28px")], timing)
  panel.animate([{ opacity: 0 }, { opacity: 0, offset: LANDED, easing: "step-start" }, { opacity: 1 }], { duration: GROW_MS })
  window.setTimeout(() => drop.remove(), GROW_MS * LANDED)
  return true
}

/** Plays the opening of a dialog panel once, when it appears. */
export function useDialogEntrance(forwarded: React.ForwardedRef<HTMLDivElement>) {
  return React.useCallback(
    (panel: HTMLDivElement | null) => {
      if (typeof forwarded === "function") forwarded(panel)
      else if (forwarded) forwarded.current = panel
      if (!panel || panel.dataset.entered !== undefined) return
      panel.dataset.entered = ""
      if (prefersReducedMotion()) return

      const grown = growFrom(panel)
      const form = panel.querySelector<HTMLElement>(":scope > form")
      const parts = Array.from((form ?? panel).children).filter((el) => !el.hasAttribute("data-dialog-chrome"))
      blurIn(parts as HTMLElement[], 40, grown ? GROW_MS * LANDED - 40 : 120)
    },
    [forwarded],
  )
}

/** On phones the dialog is a sheet. Pulling this handle down, or flicking it, closes it. */
export function SheetHandle() {
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const drag = React.useRef<{ y: number; at: number } | null>(null)

  const panelOf = (el: Element) => el.closest<HTMLElement>("[role='dialog']")
  const pulled = (event: React.PointerEvent) => Math.max(0, event.clientY - (drag.current?.y ?? event.clientY))

  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    const panel = panelOf(event.currentTarget)
    if (!drag.current || !panel) return
    const distance = pulled(event)
    const speed = distance / Math.max(1, event.timeStamp - drag.current.at)
    drag.current = null
    if (distance > 110 || (distance > 24 && speed > 0.6)) return closeRef.current?.click()
    panel.style.transform = ""
    if (distance > 0) panel.animate?.([{ transform: `translateY(${distance}px)` }, { transform: "none" }], { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
  }

  return (
    <div
      aria-hidden
      data-dialog-chrome=""
      onPointerDown={(event) => {
        drag.current = { y: event.clientY, at: event.timeStamp }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const panel = panelOf(event.currentTarget)
        if (drag.current && panel) panel.style.transform = `translateY(${pulled(event)}px)`
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className="absolute inset-x-0 top-0 flex h-8 cursor-grab touch-none items-center justify-center active:cursor-grabbing sm:hidden"
    >
      <span className="h-1.5 w-10 rounded-full bg-foreground/15" />
      <DialogPrimitive.Close ref={closeRef} tabIndex={-1} className="hidden" />
    </div>
  )
}
