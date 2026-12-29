"use client";

import {
  createContext,
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { cn } from "../lib/cn";

/**
 * Resizable (Splitter) — panels split by a handle you can drag, or move with
 * the keyboard: the handle is a focusable separator, ArrowLeft/Right (or
 * Up/Down when vertical) resize by 5%, Shift by 20%, Home/End jump to the
 * limits, Enter collapses / restores a collapsible panel.
 *
 *   <ResizablePanelGroup direction="horizontal">
 *     <ResizablePanel defaultSize={30} minSize={20}>Sidebar</ResizablePanel>
 *     <ResizableHandle withGrip />
 *     <ResizablePanel>Main</ResizablePanel>
 *   </ResizablePanelGroup>
 */

interface PanelInfo {
  id: string;
  defaultSize?: number;
  minSize: number;
  maxSize: number;
  collapsible: boolean;
  label?: string;
}

interface GroupCtx {
  direction: "horizontal" | "vertical";
  sizes: Record<string, number>;
  register: (p: PanelInfo) => () => void;
  order: () => string[];
  panels: RefObject<Map<string, PanelInfo>>;
  resize: (handleIndex: number, deltaPct: number) => void;
  setPair: (handleIndex: number, before: number, opts?: { collapse?: boolean }) => void;
  groupRef: RefObject<HTMLDivElement | null>;
}

const Ctx = createContext<GroupCtx | null>(null);
const useGroup = () => {
  const c = use(Ctx);
  if (!c) throw new Error("Resizable parts must be inside <ResizablePanelGroup>.");
  return c;
};

export interface ResizablePanelGroupProps extends ComponentProps<"div"> {
  direction?: "horizontal" | "vertical";
  onLayout?: (sizes: number[]) => void;
}

export const ResizablePanelGroup = ({ direction = "horizontal", onLayout, className, children, ...props }: ResizablePanelGroupProps) => {
  const panels = useRef(new Map<string, PanelInfo>());
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const groupRef = useRef<HTMLDivElement>(null);

  const order = useCallback(
    () =>
      Array.from(groupRef.current?.querySelectorAll<HTMLElement>(":scope > [data-slot=resizable-panel]") ?? []).map(
        (el) => el.dataset.panelId!,
      ),
    [],
  );

  const layout = useCallback(() => {
    const ids = order();
    if (!ids.length) return;
    const given = ids.map((id) => panels.current.get(id)?.defaultSize);
    const fixed = given.reduce<number>((s, v) => s + (v ?? 0), 0);
    const free = given.filter((v) => v === undefined).length;
    const each = free ? Math.max(0, (100 - fixed) / free) : 0;
    const next: Record<string, number> = {};
    ids.forEach((id, i) => (next[id] = given[i] ?? each));
    setSizes(next);
  }, [order]);

  const register = useCallback(
    (p: PanelInfo) => {
      panels.current.set(p.id, p);
      queueMicrotask(layout);
      return () => {
        panels.current.delete(p.id);
        queueMicrotask(layout);
      };
    },
    [layout],
  );

  const setPair = useCallback(
    (handleIndex: number, before: number, opts?: { collapse?: boolean }) => {
      setSizes((prev) => {
        const ids = order();
        const a = ids[handleIndex], b = ids[handleIndex + 1];
        if (!a || !b) return prev;
        const pa = panels.current.get(a)!, pb = panels.current.get(b)!;
        const total = (prev[a] ?? 0) + (prev[b] ?? 0);
        // the minimum always holds; only an explicit collapse (Enter) may go to 0
        const min = opts?.collapse && pa.collapsible ? 0 : pa.minSize;
        let na = Math.min(pa.maxSize, Math.max(min, before));
        let nb = total - na;
        if (nb < pb.minSize) {
          nb = pb.minSize;
          na = total - nb;
        }
        if (nb > pb.maxSize) {
          nb = pb.maxSize;
          na = total - nb;
        }
        const next = { ...prev, [a]: +na.toFixed(2), [b]: +nb.toFixed(2) };
        onLayout?.(ids.map((id) => next[id] ?? 0));
        return next;
      });
    },
    [order, onLayout],
  );

  const resize = useCallback(
    (handleIndex: number, delta: number) => {
      const a = order()[handleIndex];
      if (a) setPair(handleIndex, (sizes[a] ?? 0) + delta);
    },
    [order, setPair, sizes],
  );

  const value = useMemo(
    () => ({ direction, sizes, register, order, panels, resize, setPair, groupRef }),
    [direction, sizes, register, order, resize, setPair],
  );

  return (
    <Ctx value={value}>
      <div
        ref={groupRef}
        data-slot="resizable-group"
        data-direction={direction}
        className={cn("flex size-full overflow-hidden", direction === "vertical" ? "flex-col" : "flex-row", className)}
        {...props}
      >
        {children}
      </div>
    </Ctx>
  );
};

export interface ResizablePanelProps extends ComponentProps<"div"> {
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  /** Name used by the handle next to it ("Resize Sidebar"). */
  label?: string;
}

export const ResizablePanel = ({
  defaultSize,
  minSize = 10,
  maxSize = 100,
  collapsible = false,
  label,
  className,
  style,
  ...props
}: ResizablePanelProps) => {
  const { register, sizes } = useGroup();
  const id = useId();
  useLayoutEffect(
    () => register({ id, defaultSize, minSize, maxSize, collapsible, label }),
    [id, defaultSize, minSize, maxSize, collapsible, label, register],
  );
  const size = sizes[id];
  return (
    <div
      id={id}
      data-slot="resizable-panel"
      data-panel-id={id}
      data-collapsed={size === 0 ? "" : undefined}
      className={cn("min-h-0 min-w-0 overflow-auto", className)}
      style={{ flexGrow: size ?? 1, flexShrink: 1, flexBasis: 0, ...style }}
      {...props}
    />
  );
};

export interface ResizableHandleProps extends ComponentProps<"div"> {
  withGrip?: boolean;
  label?: string;
}

export const ResizableHandle = ({ withGrip = false, label, className, ...props }: ResizableHandleProps) => {
  const { direction, sizes, order, panels, resize, setPair, groupRef } = useGroup();
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const restore = useRef<number | null>(null);
  const horizontal = direction === "horizontal";

  // which gap am I? (count panels before me)
  useLayoutEffect(() => {
    let i = -1;
    let el = ref.current?.previousElementSibling;
    while (el) {
      if ((el as HTMLElement).dataset.slot === "resizable-panel") i++;
      el = el.previousElementSibling;
    }
    setIndex(Math.max(0, i));
  });

  const ids = order();
  const beforeId = ids[index];
  const before = beforeId ? panels.current.get(beforeId) : undefined;
  const now = beforeId ? (sizes[beforeId] ?? 0) : 0;

  const onPointerDown = (e: ReactPointerEvent) => {
    e.preventDefault();
    ref.current?.setPointerCapture?.(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!dragging || !groupRef.current || !beforeId) return;
    const rect = groupRef.current.getBoundingClientRect();
    const rtl = getComputedStyle(groupRef.current).direction === "rtl";
    const posPct = horizontal
      ? ((rtl ? rect.right - e.clientX : e.clientX - rect.left) / rect.width) * 100
      : ((e.clientY - rect.top) / rect.height) * 100;
    // start of the panel before me, in %
    const start = ids.slice(0, index).reduce((s, id) => s + (sizes[id] ?? 0), 0);
    setPair(index, posPct - start);
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    const step = e.shiftKey ? 20 : 5;
    const rtl = ref.current ? getComputedStyle(ref.current).direction === "rtl" : false;
    const grow = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
    const shrink = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
    if (e.key === grow) resize(index, step);
    else if (e.key === shrink) resize(index, -step);
    else if (e.key === "Home") setPair(index, 0);
    else if (e.key === "End") setPair(index, 100);
    else if (e.key === "Enter" && before?.collapsible) {
      if (now > 0) {
        restore.current = now;
        setPair(index, 0, { collapse: true });
      } else setPair(index, restore.current ?? before.defaultSize ?? 30);
    } else return;
    e.preventDefault();
  };

  return (
    <div
      ref={ref}
      role="separator"
      tabIndex={0}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-valuenow={Math.round(now)}
      aria-valuemin={Math.round(before?.minSize ?? 0)}
      aria-valuemax={Math.round(before?.maxSize ?? 100)}
      aria-label={label ?? (before?.label ? `Resize ${before.label}` : "Resize panels")}
      aria-controls={beforeId}
      data-slot="resizable-handle"
      data-dragging={dragging ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onKeyDown={onKeyDown}
      className={cn(
        "group/handle relative flex shrink-0 touch-none select-none items-center justify-center",
        horizontal ? "w-3 cursor-col-resize" : "h-3 cursor-row-resize",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-0 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute border-dashed border-line transition-colors group-hover/handle:border-fg-muted group-data-dragging/handle:border-primary",
          horizontal ? "inset-y-0 start-1/2 w-0 border-s-2" : "inset-x-0 top-1/2 h-0 border-t-2",
        )}
      />
      {withGrip ? (
        <span
          aria-hidden="true"
          className={cn(
            "relative z-10 grid place-items-center gap-0.5 rounded-pill border-2 border-edge bg-surface shadow-sticker",
            "transition-[background-color,scale] group-hover/handle:bg-sunken group-data-dragging/handle:scale-110 group-data-dragging/handle:bg-accent",
            horizontal ? "h-8 w-4" : "h-4 w-8 grid-flow-col",
          )}
        >
          <span className="size-1 rounded-full bg-fg-muted" />
          <span className="size-1 rounded-full bg-fg-muted" />
        </span>
      ) : null}
    </div>
  );
};
