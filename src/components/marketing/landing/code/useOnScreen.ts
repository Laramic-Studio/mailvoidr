import { useEffect, useState, type RefObject } from "react";

/** Whether the element has ever been on screen, and whether it is now. */
export function useOnScreen(ref: RefObject<Element>, threshold = 0.3) {
  const [seen, setSeen] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return { seen, visible };
}
