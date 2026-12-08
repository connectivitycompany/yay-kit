let usedPointer = false;

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => (usedPointer = true), { capture: true, passive: true });
  window.addEventListener("keydown", () => (usedPointer = false), { capture: true, passive: true });
}

export const lastInputWasPointer = () => usedPointer;

export const isTouchDevice = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

/**
 * For Radix `onOpenAutoFocus`: when the overlay was opened with a mouse or finger,
 * focus the panel itself instead of its first field, so phones don't pop the keyboard
 * and nothing looks pre-selected. Keyboard users keep the default (first focusable).
 */
const TABBABLE =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [contenteditable=""], [contenteditable="true"], button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
const NOT_TYPING = new Set(["button", "checkbox", "radio", "range", "color", "file", "submit", "reset", "image"]);

const opensKeyboard = (el: Element | null) =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement && !NOT_TYPING.has(el.type)) ||
  (el instanceof HTMLElement && el.isContentEditable);

/**
 * For an overlay's onOpenAutoFocus: when it was opened by mouse or touch and
 * the first thing focus would land on is a text field, focus the panel
 * instead, so phones don't pop the keyboard up uninvited. Buttons (an alert's
 * Cancel, a close button) still get focus as usual; keyboard users always do.
 */
export const focusPanelOnPointerOpen = (event: Event) => {
  if (event.defaultPrevented || !lastInputWasPointer()) return;
  const panel = event.currentTarget as HTMLElement | null;
  if (!panel || !opensKeyboard(panel.querySelector(TABBABLE))) return;
  event.preventDefault();
  panel.focus({ preventScroll: true });
};
