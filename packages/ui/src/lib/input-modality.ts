let usedPointer = false;
let watching = false;

/** Closing with Escape, or holding a modifier, doesn't make someone who is using a mouse a keyboard user. */
const NOT_A_SWITCH = new Set(["Escape", "Shift", "Control", "Alt", "Meta"]);
const QUIET = "data-quiet-focus";
const TYPING = "input, textarea, select, [contenteditable]";

/**
 * Keeps track of mouse or keyboard, and marks what gets focus back from a menu or dialog that was
 * used with a mouse or finger. The browser would draw a focus ring there; styles.css leaves it out.
 * The next key press takes the mark off, so Tab always shows the ring.
 */
export const watchInput = () => {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const on = <K extends keyof WindowEventMap>(type: K, run: (e: WindowEventMap[K]) => void) => window.addEventListener(type, run, { capture: true, passive: true });
  on("pointerdown", () => {
    usedPointer = true;
  });
  on("keydown", ({ key }) => {
    if (NOT_A_SWITCH.has(key)) return;
    usedPointer = false;
    document.activeElement?.removeAttribute(QUIET);
  });
  on("focusin", ({ target }) => {
    if (usedPointer && target instanceof HTMLElement && !target.matches(TYPING)) target.setAttribute(QUIET, "");
  });
  on("focusout", ({ target }) => {
    if (target instanceof HTMLElement) target.removeAttribute(QUIET);
  });
};

watchInput();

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
