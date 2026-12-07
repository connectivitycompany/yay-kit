import type * as React from "react";

const ARROWS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/**
 * Radix RadioGroup sometimes only *moves focus* on the first arrow key after a
 * mouse click, without selecting the radio (the radio pattern says arrows
 * should select). Radix moves focus in a setTimeout, so we queue a check right
 * after it: if the newly focused radio isn't checked, select it.
 *
 * Use as `onKeyDown` on a RadioGroup root.
 */
export function selectFocusedRadioOnArrow(e: React.KeyboardEvent<HTMLElement>) {
  if (!ARROWS.has(e.key)) return;
  const root = e.currentTarget;
  setTimeout(() => {
    const el = root.ownerDocument.activeElement as HTMLButtonElement | null;
    if (
      el &&
      root.contains(el) &&
      el.getAttribute("role") === "radio" &&
      el.getAttribute("aria-checked") !== "true" &&
      !el.disabled
    ) {
      el.click();
    }
  }, 0);
}
