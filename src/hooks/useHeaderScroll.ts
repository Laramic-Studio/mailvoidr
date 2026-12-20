import { useEffect, useState } from 'react';

/** Whether the page has left the top, and whether the header should tuck away while reading down. */
export function useHeaderScroll(canHide: boolean) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    function handleScroll() {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (canHide) setHidden((now) => (y > 240 && y > lastY + 2 ? true : y < lastY - 2 ? false : now));
      lastY = y;
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [canHide]);

  return { scrolled, hidden };
}
