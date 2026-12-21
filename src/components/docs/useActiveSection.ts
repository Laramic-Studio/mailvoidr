import { useEffect, useState } from "react";

/** The id of the section currently being read. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  const idKey = ids.join("|");

  useEffect(() => {
    const list = idKey ? idKey.split("|") : [];
    if (list.length === 0) return;

    const update = () => {
      const atBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = list.filter((id) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= 120;
      });
      setActive(atBottom ? list[list.length - 1] : (passed[passed.length - 1] ?? list[0]));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [idKey]);

  return active;
}
