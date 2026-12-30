import gsap from "gsap";
import type { Letters } from "./letters";
import type { Play } from "./play";

/** Lets people throw the dot, and makes letters sway when the mouse brushes past. Returns the clean-up. */
export function listenToPointer(els: HTMLElement[], stop: HTMLElement, play: Play, letters: Letters, onGrab: () => void) {
  let held: { id: number; dx: number; dy: number; moved: number } | null = null;
  let last = { x: 0, y: 0, t: 0 };
  let speed = { x: 0, y: 0 };

  const track = (e: PointerEvent) => {
    const dt = Math.max(1, e.timeStamp - last.t) / 1000;
    const mix = Math.min(1, dt / 0.04);
    speed = { x: speed.x + ((e.clientX - last.x) / dt - speed.x) * mix, y: speed.y + ((e.clientY - last.y) / dt - speed.y) * mix };
    const by = Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    return by;
  };

  const brush = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && !held) return;
    els.forEach((el, i) => {
      const b = el.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return;
      letters.push(i, Math.max(-0.5, Math.min(0.5, speed.y / 1500)), Math.max(-30, Math.min(30, speed.x / 40)));
    });
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    if (!play.hold()) return;
    stop.setPointerCapture(e.pointerId);
    onGrab();
    held = { id: e.pointerId, dx: Number(gsap.getProperty(stop, "x")) - e.clientX, dy: Number(gsap.getProperty(stop, "y")) - e.clientY, moved: 0 };
    last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    speed = { x: 0, y: 0 };
  };

  const move = (e: PointerEvent) => {
    const by = track(e);
    if (held && e.pointerId === held.id) {
      held.moved += by;
      gsap.set(stop, { x: e.clientX + held.dx, y: Math.min(0, e.clientY + held.dy) });
    }
    brush(e);
  };

  const up = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    const { moved } = held;
    held = null;
    if (moved < 5) play.kick();
    else if (e.timeStamp - last.t > 90) play.release(0, 0);
    else play.release(speed.x, speed.y);
  };

  stop.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  return () => {
    stop.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}
