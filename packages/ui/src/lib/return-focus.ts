import * as React from "react";
import { focusPanelOnPointerOpen } from "./input-modality";

type AutoFocusHandler = ((event: Event) => void) | undefined;

/**
 * Radix only sends focus back to a <…Trigger>. Dialogs opened from state
 * (a row, a pin, a keyboard shortcut) would drop focus on <body> when they
 * close. This remembers what had focus when the dialog opened and returns
 * focus there — unless the caller handled it (preventDefault) or that
 * element is gone, in which case Radix's own behaviour runs.
 */
export function useReturnFocus(onOpenAutoFocus: AutoFocusHandler, onCloseAutoFocus: AutoFocusHandler) {
  const opener = React.useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (e: Event) => {
      // Runs before Radix moves focus in, so this is still the opener.
      const a = document.activeElement;
      opener.current = a instanceof HTMLElement && a !== document.body ? a : null;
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
}
