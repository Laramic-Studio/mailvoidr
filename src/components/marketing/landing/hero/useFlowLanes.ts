import { useLayoutEffect, useRef, useState } from "react";
import { buildLane, type Lane } from "./flow-lanes";

export type FlowGeometry = { w: number; h: number; lanes: [Lane, Lane] };

/** Measures the four cards and lays the two lanes over them, again whenever the layout changes. */
export function useFlowLanes() {
  const wrap = useRef<HTMLDivElement>(null);
  const request = useRef<HTMLDivElement>(null);
  const sandbox = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<FlowGeometry | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    const meter = document.createElementNS("http://www.w3.org/2000/svg", "path");
    if (!el || typeof meter.getTotalLength !== "function") return;
    const length = (d: string) => {
      meter.setAttribute("d", d);
      return meter.getTotalLength();
    };
    const measure = () => {
      const o = el.getBoundingClientRect();
      const boxes = [request, sandbox, live, chat].map((ref) => {
        const b = ref.current?.getBoundingClientRect();
        return b && { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height };
      });
      const [R, S, L, C] = boxes;
      if (!R || !S || !L || !C) return;
      setGeo({ w: o.width, h: o.height, lanes: [buildLane(R, S, C, -1, length), buildLane(R, L, C, 1, length)] });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  return { geo, wrap, cards: { request, sandbox, live, chat } };
}
