"use client";

import {
  createContext,
  Fragment,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type Key,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Slot, Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "../../lib/cn";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../hover-card";
import { usePortalContainer } from "../utilities";
import { GlideHighlight, GlideItem } from "./effects";
import { graphemes, isCalm, motionScale, useArmed, useInView } from "./hooks";

/* ---- CountUp ----------------------------------------------------------------- */

export interface CountUpProps extends Omit<ComponentProps<"span">, "children"> {
  value: number;
  from?: number;
  /** ms for the whole count. */
  duration?: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/** CountUp — counts to its value when it scrolls into view, and on to a new value when it changes. The real number is what's read out. */
export const CountUp = ({ value, from = 0, duration = 1400, format, locale = "en-US", className, ...props }: CountUpProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const at = useRef(from);
  const inView = useInView(ref);
  const key = JSON.stringify(format);
  const show = useMemo(() => {
    const f = new Intl.NumberFormat(locale, key ? JSON.parse(key) : undefined);
    // whole numbers stay whole on the way, unless the format asks for decimals
    const whole = Number.isInteger(value) && Number.isInteger(from);
    return (n: number) => f.format(whole ? Math.round(n) : n);
  }, [locale, key, value, from]);

  useLayoutEffect(() => {
    const el = face.current;
    if (!el) return;
    if (isCalm(el)) {
      at.current = value;
      el.textContent = show(value);
      return;
    }
    el.textContent = show(at.current);
    if (!inView || at.current === value) return;
    const start = at.current, long = Math.max(1, duration * motionScale(el));
    let raf = 0, t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const p = Math.min(1, (now - t0) / long);
      at.current = p === 1 ? value : start + (value - start) * (1 - (1 - p) ** 4);
      el.textContent = show(at.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, inView, duration, show]);

  const final = show(value);
  return (
    <span ref={ref} data-slot="count-up" className={cn("inline-grid tabular-nums", className)} {...props}>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">{final}</span>
      <span ref={face} aria-hidden="true" className="col-start-1 row-start-1 text-end">{final}</span>
    </span>
  );
};

/* ---- NumberWheel ------------------------------------------------------------- */

export interface NumberWheelProps extends Omit<ComponentProps<"div">, "children"> {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  /** Rows you can see; an odd number keeps one in the middle. */
  rows?: number;
  formatValue?: (n: number) => string;
}

/** NumberWheel — a drum of numbers that spins past the others and stops on yours. For show: use Number Input to let people choose. */
export const NumberWheel = ({ value, min = 0, max = 100, step = 1, rows = 5, formatValue = (n) => n.toLocaleString("en-US"), className, ...props }: NumberWheelProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const count = Math.min(400, Math.floor((max - min) / step) + 1);
  const at = Math.min(count - 1, Math.max(0, Math.round((value - min) / step)));
  const shown = inView ? at : 0;
  const pad = Math.floor(rows / 2);
  return (
    <div
      ref={ref}
      data-slot="number-wheel"
      className={cn("relative isolate inline-block overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface px-6 font-display text-3xl font-extrabold tabular-nums shadow-sticker", className)}
      {...props}
    >
      <span className="sr-only">{formatValue(value)}</span>
      <span aria-hidden="true" className="absolute inset-x-1.5 top-1/2 -z-10 h-[1.6em] -translate-y-1/2 rounded-[12px] bg-accent" />
      <div
        aria-hidden="true"
        className="overflow-hidden [mask-image:linear-gradient(transparent,#000_35%,#000_65%,transparent)]"
        style={{ height: `${rows * 1.6}em` }}
      >
        <div data-fx="" className="yay-wheel" style={{ translate: `0 ${((pad - shown) * 1.6).toFixed(2)}em` }}>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className={cn("grid h-[1.6em] place-items-center transition-colors duration-300", i === shown ? "text-on-accent" : "text-fg-muted")}>
              {formatValue(min + i * step)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---- SwapText ---------------------------------------------------------------- */

export interface SwapTextProps extends Omit<ComponentProps<"span">, "children"> {
  children: string;
  /** Which way new letters arrive. */
  direction?: "up" | "down";
}

/** SwapText — change the text and only the letters that differ swap, one after another. For status labels, prices and buttons. */
export const SwapText = ({ children: text, direction = "up", className, ...props }: SwapTextProps) => {
  const [{ now, old, turn }, set] = useState({ now: text, old: text, turn: 0 });
  if (text !== now) set({ now: text, old: now, turn: turn + 1 });
  useEffect(() => {
    if (old === now) return;
    // the old letters are gone by then; drop them so the line takes its new width
    const t = setTimeout(() => set((s) => ({ ...s, old: s.now })), 900);
    return () => clearTimeout(t);
  }, [old, now, turn]);
  const line = useRef<HTMLSpanElement>(null);
  // every slot goes from the old letter's width to the new one's, so the word stays in one piece all the way
  useLayoutEffect(() => {
    if (!line.current || isCalm(line.current)) return;
    const duration = 260 * motionScale(line.current);
    const wide = (el: Element | null) => (el ? parseFloat(getComputedStyle(el).width) || 0 : 0);
    line.current.querySelectorAll<HTMLElement>("[data-swap]").forEach((slot) => {
      const from = wide(slot.querySelector(".yay-swap-out")), to = wide(slot.querySelector(".yay-swap-in"));
      if (from !== to) slot.animate?.([{ width: `${from}px` }, { width: `${to}px` }], { duration, easing: "ease-out" });
    });
  }, [turn]);
  const a = graphemes(old), b = graphemes(now);
  let n = 0;
  return (
    <span data-slot="swap-text" data-direction={direction} className={cn("inline-block whitespace-pre", className)} {...props}>
      <span className="sr-only">{now}</span>
      <span ref={line} aria-hidden="true">
        {Array.from({ length: Math.max(a.length, b.length) }, (_, i) => {
          if (a[i] === b[i]) return <span key={i} className="inline-block">{b[i]}</span>;
          const order = { ["--i" as string]: n++ };
          return (
            <span key={`${i}-${turn}`} data-swap="" className={cn("relative inline-grid justify-items-start", b[i] === undefined && "w-0")} style={order}>
              {b[i] === undefined ? null : <span data-fx="" className="yay-swap-in">{b[i]}</span>}
              {a[i] === undefined ? null : <span data-fx="" className={cn("yay-swap-out", b[i] !== undefined && "absolute start-0 top-0")}>{a[i]}</span>}
            </span>
          );
        })}
      </span>
    </span>
  );
};

/* ---- SplitText --------------------------------------------------------------- */

export interface SplitTextProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The text. With by="line", put a line break (\n) where each line ends. */
  children: string;
  by?: "letter" | "word" | "line";
  effect?: "rise" | "blur" | "slide" | "fade" | "roll";
  /** ms between pieces. Letters 30, words 80, lines 160 by default. */
  gap?: number;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}

const gaps = { letter: 30, word: 80, line: 160 };

/** SplitText — a heading that arrives letter by letter, word by word or line by line. Read as one phrase by screen readers. */
export const SplitText = ({ children: text, by = "word", effect = "rise", gap = gaps[by], as: Tag = "span", className, ...props }: SplitTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const armed = useArmed();
  const inView = useInView(ref);
  let n = 0;
  const piece = (s: string, key: Key, cls = "inline-block") => (
    <span key={key} data-fx="" className={cn("yay-split-piece", cls)} style={{ ["--i" as string]: n++ }}>{s}</span>
  );
  const lines = text.split("\n");
  return (
    <Tag data-slot="split-text" className={className} {...props}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" data-effect={effect} data-armed={armed ? "" : undefined} data-state={inView ? "shown" : "hidden"} style={{ ["--gap" as string]: `${gap}ms` }}>
        {lines.map((line, l) => (
          <Fragment key={l}>
            {l > 0 && by !== "line" ? <br /> : null}
            {by === "line"
              ? piece(line, l, "block")
              : line.split(" ").map((word, w) => (
                  <Fragment key={w}>
                    {w > 0 ? " " : null}
                    {by === "word" ? piece(word, w) : <span className="inline-block whitespace-nowrap">{graphemes(word).map((ch, c) => piece(ch, c))}</span>}
                  </Fragment>
                ))}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
};

/* ---- SlideTabs --------------------------------------------------------------- */

export interface SlideTab {
  value: string;
  label: ReactNode;
  content: ReactNode;
}

export interface SlideTabsProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue" | "dir"> {
  tabs: SlideTab[];
  /** Names the row of tabs. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** SlideTabs — panels sit side by side and slide across; the highlight glides and the height follows. */
export const SlideTabs = ({ tabs, label, value, defaultValue = tabs[0]?.value, onValueChange, className, ...props }: SlideTabsProps) => {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const at = Math.max(0, tabs.findIndex((t) => t.value === current));
  const track = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const panel = track.current?.children[at] as HTMLElement | undefined;
    if (!panel) return;
    const fit = () => setHeight(panel.offsetHeight || undefined);
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(panel);
    return () => ro.disconnect();
  }, [at]);
  return (
    <TabsPrimitive.Root
      data-slot="slide-tabs"
      value={current}
      onValueChange={(v) => {
        setInner(v);
        onValueChange?.(v);
      }}
      className={cn("flex w-full flex-col gap-4", className)}
      {...props}
    >
      <GlideHighlight value={current} follow={false} highlightClassName="rounded-[12px] border-[3px] border-edge bg-surface shadow-sticker" className="w-fit max-w-full rounded-[18px] bg-sunken p-1.5 shadow-[inset_0_2px_4px_rgb(var(--yay-shadow-ink)/0.1)]">
        <TabsPrimitive.List aria-label={label} className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <GlideItem key={t.value} value={t.value} asChild>
              <TabsPrimitive.Trigger
                value={t.value}
                className="min-h-10 max-w-full wrap-anywhere rounded-[12px] px-4 py-1 font-display text-[0.95rem] font-bold text-fg-muted outline-none transition-colors duration-300 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus data-[state=active]:text-fg"
              >
                {t.label}
              </TabsPrimitive.Trigger>
            </GlideItem>
          ))}
        </TabsPrimitive.List>
      </GlideHighlight>
      <div data-fx="" className="yay-slide-view overflow-clip [overflow-clip-margin:6px]" style={{ height }}>
        <div ref={track} data-fx="" className="yay-slide-track flex items-start" style={{ ["--at" as string]: at }}>
          {tabs.map((t, i) => (
            // every panel stays in place so it can slide; the ones off to the side can't be reached
            <TabsPrimitive.Content
              key={t.value}
              value={t.value}
              forceMount
              inert={i !== at}
              data-fx=""
              className={cn("w-full shrink-0 wrap-anywhere rounded-[14px] outline-none transition-opacity duration-300 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus", i !== at && "opacity-0")}
            >
              {t.content}
            </TabsPrimitive.Content>
          ))}
        </div>
      </div>
    </TabsPrimitive.Root>
  );
};

/* ---- TooltipGroup ------------------------------------------------------------ */

interface Tip {
  id: string;
  content: ReactNode;
  el: HTMLElement;
}

const TipContext = createContext<{ open: (tip: Tip) => void; close: () => void; active: string | null } | null>(null);

export interface TooltipGroupProps {
  children: ReactNode;
  side?: "top" | "bottom";
  className?: string;
}

/** TooltipGroup — neighbours share one tooltip: it opens once, then glides from item to item. */
export const TooltipGroup = ({ children, side = "top", className }: TooltipGroupProps) => {
  const [tip, setTip] = useState<Tip | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; nudge: number } | null>(null);
  const [glide, setGlide] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const given = usePortalContainer();

  const stay = useCallback(() => clearTimeout(timer.current), []);
  const close = useCallback(() => {
    clearTimeout(timer.current);
    // a short grace, enough to reach the next item or the tooltip itself
    timer.current = setTimeout(() => setTip(null), 120);
  }, []);
  const open = useCallback((next: Tip) => {
    clearTimeout(timer.current);
    setTip((was) => {
      setGlide(was !== null);
      return next;
    });
  }, []);
  useEffect(() => stay, [stay]);

  useLayoutEffect(() => {
    if (!tip) return setSpot(null);
    const r = tip.el.getBoundingClientRect();
    const half = (box.current?.offsetWidth ?? 0) / 2 + 8;
    const mid = r.left + r.width / 2;
    const x = Math.min(Math.max(mid, half), Math.max(half, window.innerWidth - half));
    setSpot({ x, y: side === "top" ? r.top - 10 : r.bottom + 10, nudge: mid - x });
  }, [tip, side]);

  useEffect(() => {
    if (!tip) return;
    const hide = () => setTip(null);
    const key = (e: KeyboardEvent) => e.key === "Escape" && hide();
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      window.removeEventListener("keydown", key);
    };
  }, [tip]);

  const ctx = useMemo(() => ({ open, close, active: tip?.id ?? null }), [open, close, tip]);
  return (
    <TipContext value={ctx}>
      <div data-slot="tooltip-group" className={cn("flex items-center", className)}>{children}</div>
      {tip
        ? createPortal(
            <div
              ref={box}
              aria-hidden="true"
              data-motion={isCalm(tip.el) ? "reduce" : undefined}
              data-fx=""
              onPointerEnter={stay}
              onPointerLeave={close}
              className={cn("fixed left-0 top-0 z-50 w-max", glide && "yay-tip-glide")}
              style={{ translate: `${spot?.x ?? 0}px ${spot?.y ?? 0}px`, visibility: spot ? undefined : "hidden" }}
            >
              <div className={cn("absolute w-max max-w-64 -translate-x-1/2", side === "top" ? "bottom-0" : "top-0")}>
                <div data-fx="" className="yay-tip-pop relative rounded-[10px] border-2 border-edge bg-fg px-3 py-1.5 font-display text-sm font-bold text-canvas shadow-sticker">
                  {tip.content}
                  <span className={cn("absolute left-1/2 size-2.5 rotate-45 bg-fg", side === "top" ? "-bottom-1" : "-top-1")} style={{ marginLeft: (spot?.nudge ?? 0) - 5 }} />
                </div>
              </div>
            </div>,
            given ?? document.body,
          )
        : null}
    </TipContext>
  );
};

export interface TooltipGroupItemProps {
  /** What the tooltip says. */
  tip: ReactNode;
  /** One element that can be focused, such as a button or link. */
  children: ReactElement;
}

/** One item in a TooltipGroup. Its child gets data-tip-open while its tooltip shows. */
export const TooltipGroupItem = ({ tip, children }: TooltipGroupItemProps) => {
  const ctx = use(TipContext);
  const id = useId();
  const show = (el: HTMLElement) => ctx?.open({ id, content: tip, el });
  return (
    <>
      <Slot.Root
        aria-describedby={id}
        data-tip-open={ctx?.active === id ? "" : undefined}
        onPointerEnter={(e: ReactPointerEvent<HTMLElement>) => {
          if (e.pointerType !== "touch") show(e.currentTarget);
        }}
        onPointerLeave={() => ctx?.close()}
        onFocus={(e: ReactFocusEvent<HTMLElement>) => {
          if (e.currentTarget.matches(":focus-visible")) show(e.currentTarget);
        }}
        onBlur={() => ctx?.close()}
      >
        {children}
      </Slot.Root>
      <span id={id} hidden>{tip}</span>
    </>
  );
};

/* ---- LinkPreview ------------------------------------------------------------- */

export interface LinkPreviewProps extends Omit<ComponentProps<"a">, "title"> {
  href: string;
  /** A screenshot or social picture of the page. Yours: nothing is fetched from elsewhere. */
  image?: string;
  /** Your own picture instead of `image`. */
  preview?: ReactNode;
  title?: string;
  description?: string;
  /** ms before it opens. */
  delay?: number;
}

/** LinkPreview — hover a link to peek at the page behind it. */
export const LinkPreview = ({ href, image, preview, title, description, delay = 300, className, children, ...props }: LinkPreviewProps) => {
  // another site opens in its own tab; your own pages don't
  const tab = /^https?:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <HoverCard openDelay={delay} closeDelay={150}>
      <HoverCardTrigger
        href={href}
        {...tab}
        data-slot="link-preview"
        className={cn("rounded-[4px] font-semibold text-fg underline decoration-dashed decoration-2 underline-offset-4 outline-none hover:decoration-solid focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus min-w-0 wrap-anywhere", className)}
        {...props}
      >
        {children}
      </HoverCardTrigger>
      <HoverCardContent side="top" className="w-72 overflow-visible p-2">
        <a href={href} {...tab} tabIndex={-1} className="block text-inherit no-underline outline-none">
          {preview || image ? (
            <span className="block aspect-[16/9] overflow-hidden rounded-[11px] bg-sunken">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {preview ?? <img src={image} alt="" className="size-full object-cover" />}
            </span>
          ) : null}
          {title || description ? (
            <span className="block px-2 pb-1 pt-2.5">
              {title ? <strong className="block truncate font-display font-extrabold">{title}</strong> : null}
              {description ? <span className="line-clamp-2 text-sm text-fg-muted">{description}</span> : null}
            </span>
          ) : null}
        </a>
      </HoverCardContent>
    </HoverCard>
  );
};

/* ---- TiltCard ---------------------------------------------------------------- */

export interface TiltCardProps extends ComponentProps<"div"> {
  /** The most it leans, in degrees. */
  max?: number;
  perspective?: number;
}

/** TiltCard — leans toward the pointer and settles flat when it leaves. Give a child translateZ to float it above. */
export const TiltCard = ({ max = 10, perspective = 800, className, style, children, onPointerMove, onPointerLeave, ...props }: TiltCardProps) => {
  const inner = useRef<HTMLDivElement>(null);
  const lean = (x: number, y: number) => {
    inner.current?.style.setProperty("--tx", `${x.toFixed(2)}deg`);
    inner.current?.style.setProperty("--ty", `${y.toFixed(2)}deg`);
  };
  return (
    <div
      data-slot="tilt-card"
      className={cn("w-fit", className)}
      style={{ perspective, ...style }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (e.pointerType === "touch" || isCalm(e.currentTarget)) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (!r.width || !r.height) return;
        lean(((e.clientY - r.top) / r.height - 0.5) * -2 * max, ((e.clientX - r.left) / r.width - 0.5) * 2 * max);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        lean(0, 0);
      }}
      {...props}
    >
      <div ref={inner} data-fx="" className="yay-tilt">{children}</div>
    </div>
  );
};
