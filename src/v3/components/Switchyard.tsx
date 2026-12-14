import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { reducedMotion } from "./ui";

const N = 7;

/**
 * Test and live keys as a physical switch. Each envelope reads the switch when it reaches the gate:
 * test drops it into the tray, live lets it leave.
 */
export function Switchyard() {
  const [live, setLive] = useState(false);
  const [count, setCount] = useState({ caught: 0, sent: 0 });
  const mode = useRef(live);
  mode.current = live;
  const belt = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const host = belt.current!;
    const still = reducedMotion();
    const st = Array.from({ length: N }, (_, i) => ({ u: i / N, route: null as null | "test" | "live", fall: 0 }));
    let raf = 0;
    let last = performance.now();
    let running = false;

    const paint = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const gate = 0.5;
      st.forEach((s, i) => {
        const el = items.current[i];
        if (!el) return;
        const ew = el.offsetWidth;
        let x = s.u * (w + ew * 2) - ew;
        let y = 0;
        let r = 0;
        let o = 1;
        if (s.route === "test") {
          const f = s.fall;
          x = gate * (w + ew * 2) - ew + f * ew * 0.22;
          y = f * f * h * 0.6;
          r = f * 16;
          o = f > 0.86 ? (1 - f) / 0.14 : 1;
        }
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${r}deg)`;
        el.style.opacity = String(o);
        el.dataset.route = s.route ?? "";
      });
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      st.forEach((s) => {
        if (s.route === "test") {
          s.fall += dt * 1.15;
          if (s.fall >= 1) {
            // rejoin the back of the queue, evenly spaced
            s.u = Math.min(...st.filter((o) => o !== s && !o.route).map((o) => o.u), 0.14) - 1 / N;
            s.route = null;
            s.fall = 0;
          }
          return;
        }
        const before = s.u;
        s.u += dt * 0.105;
        if (before < 0.5 && s.u >= 0.5) {
          if (mode.current) {
            s.route = "live";
            setCount((c) => ({ ...c, sent: c.sent + 1 }));
          } else {
            s.route = "test";
            s.fall = 0;
            setCount((c) => ({ ...c, caught: c.caught + 1 }));
          }
        }
        if (s.u > 1) {
          s.u = Math.min(...st.filter((o) => o !== s && !o.route).map((o) => o.u), 0.14) - 1 / N;
          s.route = null;
        }
      });
      paint();
      raf = requestAnimationFrame(tick);
    };
    paint();
    if (still) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className={cn("relative overflow-hidden py-24 transition-colors duration-700 md:py-32", live ? "on-mint bg-mint text-ink" : "bg-desk text-fog")}>
      <div className="wrap grid items-end gap-x-16 gap-y-10 lg:grid-cols-[1.25fr_1fr]">
        <h2 className="d2 max-w-[13ch]">{live ? "Now it's real mail" : "It can't email your users by accident"}</h2>
        <div>
          <p className={cn("lede max-w-[44ch] transition-colors duration-700", live ? "text-ink/80" : "text-ash")}>
            {live
              ? "A live key sends from domains you've verified. You create it, you choose its scopes, and you can revoke it the moment you want to."
              : "Give your agent a test key and everything it sends lands in your sandbox, whatever address it typed. Going live is a separate key that only you can hand over."}
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={live}
            aria-label="Live key"
            onClick={() => setLive((v) => !v)}
            className={cn("relative mt-8 grid h-16 w-full max-w-[340px] grid-cols-2 rounded-[14px] p-1.5 text-[16px] font-semibold transition-colors duration-500", live ? "bg-[#2aa871]" : "bg-[#080a09]")}
          >
            <span
              aria-hidden
              className={cn("absolute bottom-1.5 left-1.5 top-1.5 w-[calc(50%-6px)] rounded-[9px] transition-[transform,background-color] duration-500 [transition-timing-function:var(--ease)]", live ? "translate-x-full bg-ink" : "bg-signal")}
            />
            <span className={cn("relative z-10 grid place-items-center transition-colors duration-300", live ? "text-ink/70" : "text-ink")}>Test key</span>
            <span className={cn("relative z-10 grid place-items-center transition-colors duration-300", live ? "text-mint" : "text-ash")}>Live key</span>
          </button>
        </div>
      </div>

      <div ref={belt} aria-hidden className="relative mt-20 h-[340px] md:h-[420px]">
        {Array.from({ length: N }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              items.current[i] = el;
            }}
            className="group absolute left-0 top-0 h-[92px] w-[144px] will-change-transform md:h-[128px] md:w-[200px]"
          >
            <svg viewBox="0 0 200 128" className="h-full w-full">
              <rect width="200" height="128" rx="6" fill="#f1f5f2" />
              <rect x="16" y="16" width="44" height="6" rx="3" fill="#0c1410" opacity=".6" />
              <rect x="16" y="28" width="30" height="6" rx="3" fill="#0c1410" opacity=".35" />
              <rect x="76" y="72" width="70" height="8" rx="4" fill="#0c1410" opacity=".75" />
              <rect x="76" y="88" width="52" height="8" rx="4" fill="#0c1410" opacity=".4" />
              <rect x="158" y="12" width="30" height="36" fill={["#3ecf8e", "#ff6b3d", "#17513a"][i % 3]} />
              <g className="opacity-0 transition-opacity duration-200 group-data-[route=live]:opacity-100" fill="none" stroke="#0c1410" strokeWidth="2.500">
                <circle cx="132" cy="32" r="18" />
                <circle cx="132" cy="32" r="11" />
                <path d="M152 24q6-5 12 0t12 0 12 0M152 32q6-5 12 0t12 0 12 0M152 40q6-5 12 0t12 0 12 0" />
              </g>
            </svg>
          </div>
        ))}
        {/* belt with a trapdoor at the gate */}
        <div className={cn("absolute left-0 top-[96px] h-3 w-[calc(50%-60px)] transition-colors duration-700 md:top-[132px] md:w-[calc(50%-88px)]", live ? "bg-ink" : "bg-[#2b3530]")} />
        <div className={cn("absolute right-0 top-[96px] h-3 w-[calc(50%-100px)] transition-colors duration-700 md:top-[132px] md:w-[calc(50%-140px)]", live ? "bg-ink" : "bg-[#2b3530]")} />
        <div
          className={cn(
            "absolute left-[calc(50%-60px)] top-[96px] h-3 w-[160px] origin-left transition-[transform,background-color] duration-500 [transition-timing-function:var(--ease)] md:left-[calc(50%-88px)] md:top-[132px] md:w-[228px]",
            live ? "bg-ink" : "rotate-[78deg] bg-signal",
          )}
        />
        {/* tray */}
        <div className={cn("absolute bottom-0 left-1/2 w-[300px] -translate-x-[38%] transition-[transform,opacity] duration-700 [transition-timing-function:var(--ease)] md:w-[420px]", live ? "translate-y-[70%] opacity-40" : "")}>
          <div className={cn("flex h-[112px] items-center justify-between rounded-t-[14px] px-6 transition-colors duration-700 md:h-[136px]", live ? "bg-[#2aa871]" : "bg-[#232b27]")}>
            <div>
              <div className="text-[20px] font-semibold tracking-[-0.02em]">Sandbox</div>
              <div className={cn("text-[14px]", live ? "text-ink/70" : "text-ash")}>caught on this page</div>
            </div>
            <div className="text-[52px] font-[600] leading-none tracking-[-0.04em] tabular-nums md:text-[64px]">{count.caught}</div>
          </div>
        </div>
        <div className={cn("absolute right-5 top-[148px] text-right transition-opacity duration-500 md:right-10 md:top-[180px]", live ? "opacity-100" : "opacity-0")}>
          <div className="text-[52px] font-[600] leading-none tracking-[-0.04em] tabular-nums md:text-[64px]">{count.sent}</div>
          <div className="mt-1 text-[14px] text-ink/70">out the door</div>
        </div>
      </div>
    </section>
  );
}
