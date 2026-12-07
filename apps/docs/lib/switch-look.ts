/**
 * Switch the site's look (theme, palette or shape style) in one clean step.
 *
 * Without this, every element with its own colour transition (buttons, chips, inputs…) fades on its own
 * timer while the page background snaps instantly, so for a moment you see mixed light and dark colours.
 * Here, per-element transitions are paused for the swap, and the whole page cross-fades at once
 * (View Transitions, where the browser has it). With reduced motion on, it's an instant, clean swap.
 */
export function switchLook(change: () => void) {
  const root = document.documentElement;

  const swap = () => {
    root.classList.add("yay-switching");
    change();
    // read layout so the new colours apply now, while transitions are still off
    void root.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("yay-switching")));
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && typeof document.startViewTransition === "function") {
    document.startViewTransition(swap);
  } else {
    swap();
  }
}
