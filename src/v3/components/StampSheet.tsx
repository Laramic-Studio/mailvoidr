import { useRef } from "react";
import { cn } from "@/lib/utils";
import { Stamp, STAMPS } from "./Stamp";
import { reducedMotion } from "./ui";

/** A stamp that lifts towards the pointer, like peeling it off the sheet. */
export function TiltStamp({ id, className, rotate = 0 }: { id: string; className?: string; rotate?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const stamp = STAMPS.find((s) => s.id === id)!;
  return (
    <div
      ref={ref}
      className={cn("[perspective:900px]", className)}
      onPointerMove={(e) => {
        if (reducedMotion() || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const el = ref.current!.firstElementChild as HTMLElement;
        el.style.transform = `rotate(${rotate}deg) rotateX(${-y * 22}deg) rotateY(${x * 22}deg) translateZ(24px)`;
        el.style.filter = `drop-shadow(${-x * 18}px ${14 - y * 10}px 14px rgba(4,10,7,.38))`;
      }}
      onPointerLeave={() => {
        const el = ref.current!.firstElementChild as HTMLElement;
        el.style.transform = `rotate(${rotate}deg)`;
        el.style.filter = "";
      }}
    >
      <div className="transition-[transform,filter] duration-300 [transition-timing-function:var(--ease)]" style={{ transform: `rotate(${rotate}deg)` }}>
        <Stamp stamp={stamp} />
      </div>
    </div>
  );
}
