"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ComponentType, type Ref, type RefObject } from "react";

/**
 * Menus and popovers hang from a button. When that button goes away while they are open (a resize
 * swaps the header, a row is removed), nothing holds them any more and they would jump to the
 * corner of the screen. These helpers close them instead.
 */

interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface Anchors {
  trigger: RefObject<HTMLElement | null>;
  /** Wins over the trigger, when there is one. */
  anchor: RefObject<HTMLElement | null>;
}

const isGone = (el: HTMLElement) => !el.getClientRects().length;

/** The box the popup sits in, so its closing animation doesn't play in the corner. */
const popupOf = (el: HTMLElement) => {
  const owner = el.matches("[aria-controls]") ? el : el.querySelector("[aria-controls]");
  const id = owner?.getAttribute("aria-controls");
  return id ? document.getElementById(id)?.closest<HTMLElement>("[data-radix-popper-content-wrapper]") : null;
};

/** While `open`, calls `close` once the element that was on the page no longer is. Scrolling it out of view doesn't count. */
export const useCloseWhenGone = (open: boolean, find: () => HTMLElement | null, close: () => void) => {
  const latest = useRef({ find, close });
  useEffect(() => {
    latest.current = { find, close };
  });
  useEffect(() => {
    if (!open || typeof ResizeObserver === "undefined" || typeof IntersectionObserver === "undefined") return;
    let el: HTMLElement | null = null;
    let seen = false;
    const check = () => {
      const now = latest.current.find();
      if (now && now !== el) return watch(now); // the button was drawn again
      if (!el) return;
      const gone = isGone(el);
      if (gone && seen) {
        const popup = popupOf(el);
        if (popup) popup.style.visibility = "hidden";
        latest.current.close();
      }
      seen = !gone;
    };
    // the first notices a box losing its size, the second also works for inline links
    const observers = [new ResizeObserver(check), new IntersectionObserver(check)];
    const watch = (next: HTMLElement) => {
      el = next;
      seen = !isGone(next);
      for (const o of observers) {
        o.disconnect();
        o.observe(next);
      }
    };
    check();
    return () => observers.forEach((o) => o.disconnect());
  }, [open]);
};

const assign = (ref: Ref<HTMLElement> | undefined, el: HTMLElement | null) => {
  if (typeof ref === "function") return ref(el);
  if (ref) ref.current = el;
};

/** Gives one kind of popup (menu, popover, select…) a root that closes by itself, and the refs for its button. */
export const anchored = <P extends OpenProps>(Primitive: ComponentType<P>) => {
  const Context = createContext<Anchors | null>(null);

  const Root = (props: P) => {
    const { open: given, defaultOpen = false, onOpenChange } = props;
    const [own, setOwn] = useState(defaultOpen);
    const trigger = useRef<HTMLElement>(null);
    const anchor = useRef<HTMLElement>(null);
    const [anchors] = useState<Anchors>({ trigger, anchor });
    const open = given ?? own;
    const change = (next: boolean) => {
      if (given === undefined) setOwn(next);
      onOpenChange?.(next);
    };
    useCloseWhenGone(open, () => anchor.current ?? trigger.current, () => change(false));
    return (
      <Context value={anchors}>
        <Primitive {...props} defaultOpen={undefined} open={open} onOpenChange={change} />
      </Context>
    );
  };

  const useAnchor = <T extends HTMLElement>(ref: Ref<T> | undefined, kind: keyof Anchors = "trigger") => {
    const mine = use(Context)?.[kind];
    return useCallback(
      (el: T | null) => {
        if (mine) mine.current = el;
        const cleanup = assign(ref as Ref<HTMLElement> | undefined, el);
        if (typeof cleanup !== "function") return;
        return () => {
          if (mine) mine.current = null;
          cleanup();
        };
      },
      [mine, ref],
    );
  };

  return { Root, useAnchor };
};
