import { motion } from "framer-motion";
import type { MutableRefObject } from "react";
import { GLOW, LAYERS, SPACING } from "./flow-pulse";
import type { FlowGeometry } from "./useFlowLanes";

type PathRefs = MutableRefObject<(SVGPathElement | null)[]>;

/** The lines between the cards, with the light that runs along them. */
export function FlowLines({ geo, still, strokes, glows }: { geo: FlowGeometry | null; still: boolean; strokes: PathRefs; glows: PathRefs }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-visible text-primary" width={geo?.w ?? 0} height={geo?.h ?? 0}>
      <defs>
        {/* Sized in page units: a straight line has no height, so a relative box would clip it. */}
        <filter id="flow-glow" filterUnits="userSpaceOnUse" x={-40} y={-40} width={(geo?.w ?? 0) + 80} height={(geo?.h ?? 0) + 80}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {geo?.lanes.map((lane, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={lane.d} className="stroke-foreground/[0.14]" strokeWidth={1} />
          {!still && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }} stroke="currentColor">
              <path ref={(n) => { glows.current[i] = n; }} d={lane.d} strokeWidth={6} strokeDasharray={`${GLOW} ${SPACING - GLOW}`} filter="url(#flow-glow)" />
              {LAYERS.map((l, k) => (
                <path
                  key={l.len}
                  ref={(n) => { strokes.current[i * LAYERS.length + k] = n; }}
                  d={lane.d}
                  strokeOpacity={l.opacity}
                  strokeWidth={l.width}
                  strokeDasharray={`${l.len} ${SPACING - l.len}`}
                  strokeDashoffset={SPACING}
                />
              ))}
            </motion.g>
          )}
        </g>
      ))}
    </svg>
  );
}
