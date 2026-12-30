import type { Court } from "./throwDot";

/** Where the letters and the footer's edges are, measured from the dot's own place on the baseline. */
export function measureCourt(row: HTMLElement, letters: HTMLElement[], stop: HTMLElement): Court {
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(row);
  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) ctx.font = `${fontWeight} ${fontSize} ${fontFamily}`;

  const homeX = stop.offsetLeft + stop.offsetWidth / 2;
  const homeY = stop.offsetTop + stop.offsetHeight;
  const rowBox = row.getBoundingClientRect();
  const footer = (row.closest("footer") ?? row).getBoundingClientRect();

  return {
    em: parseFloat(fontSize),
    radius: stop.offsetWidth / 2,
    left: footer.left - rowBox.left - homeX,
    right: footer.right - rowBox.left - homeX,
    top: Math.max(footer.top, 0) - rowBox.top - homeY,
    letters: letters.map((el) => {
      const ink = ctx?.measureText(el.dataset.letter ?? "");
      return {
        left: el.offsetLeft - homeX + el.offsetWidth * 0.06,
        right: el.offsetLeft - homeX + el.offsetWidth * 0.96,
        top: -(ink?.actualBoundingBoxAscent ?? 0),
      };
    }),
  };
}
