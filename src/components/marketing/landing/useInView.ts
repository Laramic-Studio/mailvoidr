import { useEffect, useState, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";

/** True once the element has scrolled into view (immediately under reduced motion). */
export function useInView(ref: RefObject<Element | null>, { threshold = 0.3, rootMargin = "0px" } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, rootMargin]);
  return inView;
}
