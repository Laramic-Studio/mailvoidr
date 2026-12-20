/** Stops a dialog from closing when the click outside it was on a toast. */
export const keepOpenForToasts =
  <E extends Event>(handler?: (event: E) => void) =>
  (event: E) => {
    if (event.target instanceof Element && event.target.closest("[data-toasts]")) event.preventDefault();
    else handler?.(event);
  };
