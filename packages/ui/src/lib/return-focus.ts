import { useRef } from "react";
import { focusPanelOnPointerOpen } from "./input-modality";

/** What has focus where the dialog lives. In a shadow root or an iframe, `document` only knows the box around it. */
const focusedNear = (e: Event) => {
  const root = e.target && "getRootNode" in e.target ? (e.target as Node).getRootNode() : document;
  const near = "activeElement" in root ? (root.activeElement as HTMLElement | null) : null;
  return near ?? (document.activeElement as HTMLElement | null);
};

type AutoFocusHandler = ((event: Event) => void) | undefined;

/**
 * Radix only sends focus back to a <…Trigger>. Dialogs opened from state
 * (a row, a pin, a keyboard shortcut) would drop focus on <body> when they
 * close. This remembers what had focus when the dialog opened and returns
 * focus there — unless the caller handled it (preventDefault) or that
 * element is gone, in which case Radix's own behaviour runs.
 */
export const useReturnFocus = (onOpenAutoFocus: AutoFocusHandler, onCloseAutoFocus: AutoFocusHandler) => {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (e: Event) => {
      // Runs before Radix moves focus in, so this is still the opener.
      const a = focusedNear(e);
      opener.current = a && a !== a.ownerDocument.body ? a : null;
      onOpenAutoFocus?.(e);
      focusPanelOnPointerOpen(e);
    },
    onCloseAutoFocus: (e: Event) => {
      onCloseAutoFocus?.(e);
      if (e.defaultPrevented) return;
      const el = opener.current;
      opener.current = null;
      if (el && el.isConnected) {
        e.preventDefault();
        el.focus({ preventScroll: true });
      }
    },
  };
};
