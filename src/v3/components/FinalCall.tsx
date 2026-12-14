import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ConnectBox } from "./ConnectBox";
import { Btn, MARK } from "./ui";

/** The logo unfolds as you arrive: an envelope opening. */
export function FinalCall({ title = "Go tell your agent", body = "Free for 3,000 emails a month. No card." }: { title?: string; body?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const up = useTransform(scrollYProgress, [0.35, 0.95], [150, 0]);
  const down = useTransform(scrollYProgress, [0.35, 0.95], [-150, 0]);
  return (
    <section ref={ref} className="on-mint relative overflow-hidden bg-mint text-ink">
      <div className="wrap grid min-h-[86vh] items-center gap-16 py-24 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10">
          <h2 className="d1 max-w-[8ch]">{title}</h2>
          <p className="lede mt-6 text-ink/80">{body}</p>
          <ConnectBox tone="mint" className="mt-10" />
          <div className="mt-6 flex flex-wrap gap-3">
            <Btn to="/register" tone="ink">
              Create an account
            </Btn>
            <Btn to="/docs/quickstart" tone="line">
              Read the quickstart
            </Btn>
          </div>
        </div>
        <svg viewBox="-10 -10 532 532" aria-hidden className="w-full max-w-[620px] justify-self-center overflow-visible text-ink max-lg:hidden">
          <motion.path d={MARK.top} fill="currentColor" style={{ y: up }} />
          <motion.path d={MARK.bottom} fill="currentColor" style={{ y: down }} />
          <path d={MARK.body} fill="currentColor" stroke="#3ecf8e" strokeWidth="18" />
        </svg>
      </div>
    </section>
  );
}
