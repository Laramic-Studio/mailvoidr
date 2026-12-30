import { motion, useReducedMotion } from "framer-motion";

const TRAIL = "M0 300 C 90 262, 210 262, 300 196 S 430 40, 560 26";

/** The paper plane climbing out of the valley, with its dotted trail behind it. */
export function PlaneTrail({ className }: { className?: string }) {
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 620 306" className={className} aria-hidden>
      <defs>
        {/* Uncovers the trail from left to right; the dots themselves stay put. */}
        <mask id="plane-trail">
          <motion.path
            d={TRAIL}
            fill="none"
            stroke="#fff"
            strokeWidth="14"
            initial={still ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.7, duration: 2, ease: [0.22, 1, 0.36, 1] }}
          />
        </mask>
      </defs>
      <path d={TRAIL} fill="none" stroke="#c4eed4" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.01 11" mask="url(#plane-trail)" />
      <motion.g initial={still ? false : { opacity: 0, x: -30, y: 12 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
        <g transform="translate(562 -4) rotate(14) scale(2.1)" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
          <path d="m21.854 2.147-10.94 10.939" />
        </g>
      </motion.g>
    </svg>
  );
}
