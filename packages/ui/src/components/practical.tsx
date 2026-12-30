"use client";

import {
  Children,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { ScrollPre } from "../lib/scroll-pre";
import { usePortalContainer } from "./utilities";
import { CloseButton } from "./close-button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Prose } from "./prose";
import { useLocale } from "./i18n";
import { DateInput } from "./date-input";
import { TimePicker } from "./time-picker";
import { useFieldControl, useFieldLabelId } from "./field";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ---- BottomSheet --------------------------------------------------------------- */

export const BottomSheet = DialogPrimitive.Root;
export const BottomSheetTrigger = DialogPrimitive.Trigger;
export const BottomSheetClose = DialogPrimitive.Close;

export interface BottomSheetContentProps extends Omit<ComponentProps<typeof DialogPrimitive.Content>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Heights the sheet rests at, as a share of the screen (0–1), low to high. */
  snapPoints?: number[];
  /** Which snap point it opens at. */
  defaultSnap?: number;
  closeLabel?: string;
  /** Words for the size handle; gets the height in percent. */
  handleLabel?: (percent: number) => string;
}

/**
 * BottomSheet — a sheet that rises from the bottom and rests at set heights.
 * Drag the tab to resize or flick it down to close. Keyboard: focus the tab,
 * ArrowUp/ArrowDown change height, Escape closes. Focus stays inside while open.
 */
export const BottomSheetContent = ({
  title,
  description,
  snapPoints = [0.5, 0.92],
  defaultSnap = 0,
  closeLabel = "Close",
  handleLabel = (p) => `Sheet height ${p}% — use the up and down arrows to resize`,
  className,
  children,
  style,
  ...props
}: BottomSheetContentProps) => {
  const points = snapPoints.length ? snapPoints : [0.5];
  const [snap, setSnap] = useState(Math.min(defaultSnap, points.length - 1));
  const [drag, setDrag] = useState<number | null>(null);
  const startY = useRef(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const current = points[snap] ?? points[0]!;
  const top = points[points.length - 1]!;

  const onPointerDown = (e: ReactPointerEvent) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startY.current = e.clientY;
    setDrag(0);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (drag === null) return;
    const vh = window.innerHeight;
    // can't pull it taller than the highest snap point
    setDrag(Math.max(-(top - current) * vh, e.clientY - startY.current));
  };
  const onPointerUp = () => {
    if (drag === null) return;
    const vh = window.innerHeight;
    const h = current * vh - drag;
    setDrag(null);
    if (Math.abs(drag) < 4) return; // a tap, not a drag
    if (h < points[0]! * vh * 0.6) {
      closeRef.current?.click();
      return;
    }
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(p * vh - h) < Math.abs(points[best]! * vh - h)) best = i;
    });
    setSnap(best);
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowUp") setSnap((s) => Math.min(points.length - 1, s + 1));
    else if (e.key === "ArrowDown") setSnap((s) => Math.max(0, s - 1));
    else if (e.key === "Home") setSnap(0);
    else if (e.key === "End") setSnap(points.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <DialogPrimitive.Portal container={usePortalContainer()}>
      <DialogPrimitive.Overlay
        data-slot="bottom-sheet-overlay"
        className="fixed inset-0 z-50 bg-[rgb(var(--yay-shadow-ink)/0.45)] data-[state=open]:animate-yay-fade-in data-[state=closed]:animate-yay-fade-out motion-reduce:animate-none!"
      />
      <DialogPrimitive.Content
        data-slot="bottom-sheet"
        data-dragging={drag !== null ? "" : undefined}
        className={cn(
          "yay-popup fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-2xl flex-col rounded-t-card border-x-4 border-t-4 border-edge bg-surface text-fg shadow-sticker-lift outline-none",
          "[--yay-drawer-from:0_100%] data-[state=open]:animate-yay-drawer-in data-[state=closed]:animate-yay-drawer-out motion-reduce:animate-none!",
          "transition-[height] duration-300 ease-pop data-dragging:transition-none motion-reduce:transition-none",
          className,
        )}
        style={{ height: `calc(${(current * 100).toFixed(2)}dvh - ${drag ?? 0}px)`, ...style }}
        {...props}
      >
        <button
          type="button"
          data-slot="bottom-sheet-handle"
          aria-label={handleLabel(Math.round(current * 100))}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDrag(null)}
          onKeyDown={onKeyDown}
          onClick={() => {
            if (drag === null) setSnap((s) => (s + 1) % points.length);
          }}
          className="group mx-auto mt-1 flex h-8 w-24 shrink-0 cursor-grab touch-none items-center justify-center rounded-pill outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus active:cursor-grabbing"
        >
          <span aria-hidden="true" className="h-1.5 w-14 rounded-pill bg-line transition-colors group-hover:bg-fg-muted" />
        </button>
        <div className="flex items-start gap-3 px-6 pb-3">
          <div className="min-w-0 flex-1">
            <DialogPrimitive.Title className="font-display text-xl font-extrabold leading-tight tracking-[-0.025em]">{title}</DialogPrimitive.Title>
            {description ? <DialogPrimitive.Description className="mt-1 text-sm text-fg-muted">{description}</DialogPrimitive.Description> : null}
          </div>
          <DialogPrimitive.Close asChild>
            <CloseButton ref={closeRef} aria-label={closeLabel} />
          </DialogPrimitive.Close>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
};

/* ---- OverflowList -------------------------------------------------------------- */

export interface OverflowListProps extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  /** Never show more than this many, even if there is room. */
  max?: number;
  /** Text on the "more" button. */
  moreLabel?: (hidden: number) => string;
  /** Gap between items in px. */
  gap?: number;
}

/**
 * OverflowList — a single row that shows as many items as fit, then a
 * "+3 more" button that opens the rest in a popover. Re-measures on resize.
 */
export const OverflowList = ({ children, max, moreLabel = (n) => `+${n} more`, gap = 8, className, ...props }: OverflowListProps) => {
  const items = Children.toArray(children);
  const cap = Math.min(items.length, max ?? Infinity);
  const ref = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(items.length);

  useIsoLayoutEffect(() => {
    const el = ref.current, m = measure.current;
    if (!el || !m) return;
    const calc = () => {
      const W = el.clientWidth;
      const kids = Array.from(m.children) as HTMLElement[];
      const widths = kids.slice(0, items.length).map((k) => k.offsetWidth);
      const moreW = kids[items.length]?.offsetWidth ?? 0;
      if (!W) return setFit(items.length); // not laid out (tests, hidden)
      const total = widths.reduce((s, w, i) => s + w + (i ? gap : 0), 0);
      if (total <= W) return setFit(items.length);
      let used = 0, n = 0;
      for (const w of widths) {
        const next = used + (n ? gap : 0) + w;
        if (next + gap + moreW > W) break;
        used = next;
        n++;
      }
      setFit(n);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length, gap]);

  const shown = Math.min(fit, cap);
  const hidden = items.slice(shown);
  return (
    <div ref={ref} data-slot="overflow-list" className={cn("relative w-full min-w-0", className)} {...props}>
      {/* off-screen copy used only for measuring; clipped so it never widens the page */}
      <div aria-hidden="true" inert className="pointer-events-none invisible absolute start-0 top-0 size-0 overflow-hidden">
        <div ref={measure} className="flex w-max" style={{ gap }}>
        {items.map((c, i) => (
          <div key={i} className="shrink-0">{c}</div>
        ))}
          <div className="shrink-0"><MoreButton tabIndex={-1}>{moreLabel(88)}</MoreButton></div>
        </div>
      </div>
      <ul className={cn("m-0 flex list-none items-center p-0", (shown <= 1 || max !== undefined) && "flex-wrap")} style={{ gap }}>
        {items.slice(0, shown).map((c, i) => (
          <li key={i} className="max-w-full shrink-0">{c}</li>
        ))}
        {hidden.length ? (
          <li className="max-w-full shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                <MoreButton>{moreLabel(hidden.length)}</MoreButton>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-auto min-w-48 p-3">
                <ul className="m-0 flex max-h-72 list-none flex-col gap-2 overflow-y-auto p-0">
                  {hidden.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
          </li>
        ) : null}
      </ul>
    </div>
  );
};

const MoreButton = ({ className, ...props }: ComponentProps<"button">) => (
  <button
    type="button"
    className={cn(
      "inline-flex min-h-8 items-center rounded-[min(var(--yay-radius-pill),1rem)] border-2 border-dashed border-line bg-surface px-3 py-0.5 text-start text-sm font-bold text-fg max-w-full wrap-anywhere",
      "outline-none hover:border-edge hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
      className,
    )}
    {...props}
  />
);

/* ---- Outline ------------------------------------------------------------------- */

export interface OutlineItem {
  id: string;
  label: ReactNode;
  level?: 1 | 2 | 3;
}

export interface OutlineProps extends Omit<ComponentProps<"nav">, "title"> {
  items: OutlineItem[];
  title?: string;
  /** Pixels from the top where a heading counts as "current". */
  offset?: number;
}

/**
 * Outline — an "On this page" list that marks the section you're reading.
 * The current link gets aria-current="location".
 */
export const Outline = ({ items, title = "On this page", offset = 120, className, ...props }: OutlineProps) => {
  const [active, setActive] = useState<string | null>(null);
  const key = items.map((i) => i.id).join("|");

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      let current: string | null = null;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= offset) current = it.id;
      }
      // at the very bottom, the last section wins even if it's short
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && items.length) current = items[items.length - 1]!.id;
      setActive(current ?? items[0]?.id ?? null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, offset]);

  return (
    <nav aria-label={title} data-slot="outline" className={cn("text-sm", className)} {...props}>
      <p aria-hidden="true" className="mb-3 font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">{title}</p>
      <ul className="m-0 flex list-none flex-col border-s-2 border-dashed border-line p-0">
        {items.map((it) => {
          const on = it.id === active;
          return (
            <li key={it.id} className="relative">
              {on ? <span aria-hidden="true" className="absolute -start-[5px] top-1/2 h-5 w-2 -translate-y-1/2 rounded-pill bg-primary" /> : null}
              <a
                href={`#${it.id}`}
                aria-current={on ? "location" : undefined}
                onClick={() => setActive(it.id)}
                className={cn(
                  "block rounded-e-[8px] py-1.5 pe-2 leading-snug outline-none transition-colors",
                  it.level === 3 ? "ps-8" : it.level === 2 ? "ps-6" : "ps-4",
                  on ? "font-bold text-fg" : "text-fg-muted hover:text-fg",
                  "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus",
                )}
              >
                {it.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

/* ---- Markdown ------------------------------------------------------------------ */

/** Turn heading text into an id ("Getting started!" → "getting-started"). */
export const slugify = (text: string) => text
  .toLowerCase()
  .normalize("NFKD")
  .replace(/[̀-ͯ]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, "-")
  .replace(/^-+|-+$/g, "");

const stripInline = (s: string) => s.replace(/[`*_~]|\[([^\]]+)\]\([^)]*\)/g, (_, t) => t ?? "");

/** The headings of a Markdown string, ready for <Outline items={…} />. */
export const markdownHeadings = (source: string, maxLevel = 3): OutlineItem[] => {
  const out: OutlineItem[] = [];
  let fence = false;
  for (const line of source.split("\n")) {
    if (/^\s*```/.test(line)) fence = !fence;
    const m = !fence && line.match(/^(#{1,6})\s+(.*)$/);
    if (m && m[1]!.length <= maxLevel) {
      const text = stripInline(m[2]!.trim());
      out.push({ id: slugify(text), label: text, level: Math.min(3, m[1]!.length) as 1 | 2 | 3 });
    }
  }
  return out;
};

const safeHref = (url: string) => {
  const u = url.trim();
  if (/^(https?:|mailto:|tel:)/i.test(u) || /^[/#?.]/.test(u)) return u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) return u; // relative like "docs/page"
  return undefined; // javascript:, data:, …
};

const INLINE: [RegExp, (m: RegExpExecArray, k: string, ctx: InlineCtx) => ReactNode][] = [
  [/`([^`]+)`/, (m, k) => <code key={k}>{m[1]}</code>],
  [
    /\[([^\]]+)\]\(([^)\s]+)\)/,
    (m, k, ctx) => {
      const href = safeHref(m[2]!);
      const ext = href && /^https?:/i.test(href);
      return href ? (
        <a key={k} href={href} {...(ext && ctx.externalNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {inline(m[1]!, k, ctx)}
        </a>
      ) : (
        <span key={k}>{inline(m[1]!, k, ctx)}</span>
      );
    },
  ],
  [/\*\*([^*]+)\*\*/, (m, k, ctx) => <strong key={k}>{inline(m[1]!, k, ctx)}</strong>],
  [/~~([^~]+)~~/, (m, k, ctx) => <del key={k}>{inline(m[1]!, k, ctx)}</del>],
  [/==([^=]+)==/, (m, k, ctx) => <mark key={k}>{inline(m[1]!, k, ctx)}</mark>],
  [/(?:\*([^*\s][^*]*)\*|\b_([^_]+)_\b)/, (m, k, ctx) => <em key={k}>{inline((m[1] ?? m[2])!, k, ctx)}</em>],
];

interface InlineCtx {
  externalNewTab: boolean;
}

const inline = (text: string, key: string, ctx: InlineCtx): ReactNode[] => {
  const out: ReactNode[] = [];
  let rest = text;
  let n = 0;
  while (rest) {
    let best: { m: RegExpExecArray; render: (typeof INLINE)[number][1] } | null = null;
    for (const [re, render] of INLINE) {
      const m = re.exec(rest);
      if (m && (!best || m.index < best.m.index)) best = { m, render };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.m.index) out.push(rest.slice(0, best.m.index));
    out.push(best.render(best.m, `${key}.${n++}`, ctx));
    rest = rest.slice(best.m.index + best.m[0].length);
  }
  return out;
};

const blocks = (src: string, ctx: InlineCtx): ReactNode[] => {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  const k = () => `b${out.length}`;
  const isBlockStart = (l: string) => /^(#{1,6}\s|>\s?|```|\s*[-*+]\s|\s*\d+[.)]\s|(-{3,}|\*{3,}|_{3,})\s*$)/.test(l);

  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^```\s*([\w+-]*)/))) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i]!)) body.push(lines[i++]!);
      i++;
      out.push(
        <ScrollPre key={k()} data-lang={m[1] || undefined}>
          <code>{body.join("\n")}</code>
        </ScrollPre>,
      );
    } else if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      const level = m[1]!.length;
      const text = m[2]!.trim();
      const H = `h${level}` as "h1";
      out.push(<H key={k()} id={slugify(stripInline(text))}>{inline(text, k(), ctx)}</H>);
      i++;
    } else if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push(<hr key={k()} />);
      i++;
    } else if (/^>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^>/.test(lines[i]!)) body.push(lines[i++]!.replace(/^>\s?/, ""));
      out.push(<blockquote key={k()}>{blocks(body.join("\n"), ctx)}</blockquote>);
    } else if (/^\s*([-*+]|\d+[.)])\s/.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const re = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
      const itemsText: string[] = [];
      while (i < lines.length && re.test(lines[i]!)) itemsText.push(lines[i++]!.match(re)![1]!);
      const key = k();
      const lis = itemsText.map((t, j) => {
        const task = t.match(/^\[( |x|X)\]\s+(.*)$/);
        return (
          <li key={j} data-task={task ? "" : undefined} className={task ? "-ms-5 before:hidden" : undefined}>
            {task ? (
              <>
                <input type="checkbox" checked={task[1] !== " "} disabled readOnly aria-label={stripInline(task[2]!)} className="me-2 accent-[var(--yay-color-primary)]" />
                {inline(task[2]!, `${key}.${j}`, ctx)}
              </>
            ) : (
              inline(t, `${key}.${j}`, ctx)
            )}
          </li>
        );
      });
      out.push(ordered ? <ol key={key}>{lis}</ol> : <ul key={key}>{lis}</ul>);
    } else {
      const body: string[] = [];
      while (i < lines.length && lines[i]!.trim() && !(body.length && isBlockStart(lines[i]!))) body.push(lines[i++]!.trim());
      const key = k();
      const parts: ReactNode[] = [];
      body.forEach((l, j) => {
        if (j) parts.push(<br key={`br${j}`} />);
        parts.push(...inline(l, `${key}.${j}`, ctx));
      });
      out.push(<p key={key}>{parts}</p>);
    }
  }
  return out;
};

export interface MarkdownProps extends Omit<ComponentProps<"div">, "children"> {
  /** The Markdown text. */
  children: string;
  /** Open http(s) links in a new tab. Default true. */
  externalLinksInNewTab?: boolean;
}

/**
 * Markdown — renders everyday Markdown (headings, lists, task lists, quotes,
 * code, links, **bold**, *italic*, ~~strike~~, ==highlight==) as real React
 * elements in the Prose style. No raw HTML is ever injected, and unsafe link
 * schemes (javascript:, data:) are dropped. Headings get ids for <Outline>.
 */
export const Markdown = ({ children, externalLinksInNewTab = true, className, ...props }: MarkdownProps) => {
  const nodes = useMemo(() => blocks(children, { externalNewTab: externalLinksInNewTab }), [children, externalLinksInNewTab]);
  return (
    <Prose data-slot="markdown" className={className} {...props}>
      {nodes}
    </Prose>
  );
};

/* ---- Citation ------------------------------------------------------------------ */

export interface CitationSource {
  title: string;
  url?: string;
  /** Short site name shown above the title, e.g. "city.gov". */
  site?: string;
  /** A line quoted from the source. */
  snippet?: string;
}

export interface CitationProps extends Omit<ComponentProps<"button">, "children"> {
  index: number;
  source: CitationSource;
}

const hostOf = (url?: string) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Citation — a small numbered sticker after a sentence. Tap or press it to see
 * where the claim came from. Its name reads "Source 2: <title>".
 */
export const Citation = ({ index, source, className, ...props }: CitationProps) => {
  const site = source.site ?? hostOf(source.url);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="citation"
          aria-label={`Source ${index}: ${source.title}`}
          className={cn(
            "relative -top-[0.45em] mx-0.5 inline-grid h-[1.45em] min-w-[1.45em] place-items-center rounded-pill border-2 border-edge bg-accent px-1 align-baseline font-display text-[0.7em] font-extrabold leading-none text-on-accent shadow-sticker",
            "outline-none transition-[background-color] hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          {index}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-4" align="start">
        <div className="flex flex-col gap-1.5">
          {site ? <p className="text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{site}</p> : null}
          {source.url ? (
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-display font-extrabold leading-snug underline decoration-primary decoration-2 underline-offset-2 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
              {source.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <p className="font-display font-extrabold leading-snug">{source.title}</p>
          )}
          {source.snippet ? <p className="border-s-4 border-accent ps-3 text-sm leading-relaxed text-fg-muted">“{source.snippet}”</p> : null}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export interface CitationListProps extends ComponentProps<"ol"> {
  sources: CitationSource[];
}

/** CitationList — the numbered sources under an answer or article. */
export const CitationList = ({ sources, className, ...props }: CitationListProps) => (
  <ol data-slot="citation-list" className={cn("m-0 flex list-none flex-col gap-2 p-0 text-sm", className)} {...props}>
    {sources.map((s, i) => (
      <li key={i} className="flex items-baseline gap-2.5">
        <span aria-hidden="true" className="inline-grid size-6 shrink-0 place-items-center rounded-pill border-2 border-edge bg-accent font-display text-xs font-extrabold text-on-accent">
          {i + 1}
        </span>
        <span className="sr-only">{i + 1}. </span>
        <span className="min-w-0">
          {s.url ? (
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-primary decoration-2 underline-offset-2 min-w-0 wrap-anywhere">
              {s.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <span className="font-semibold">{s.title}</span>
          )}
          {s.site ?? hostOf(s.url) ? <span className="text-fg-muted min-w-0 wrap-anywhere"> · {s.site ?? hostOf(s.url)}</span> : null}
        </span>
      </li>
    ))}
  </ol>
);

/* ---- Timestamp ----------------------------------------------------------------- */

export interface TimestampProps extends Omit<ComponentProps<"time">, "children"> {
  date: Date | string | number;
  /** relative = "5 minutes ago"; the others are absolute. */
  format?: "relative" | "date" | "datetime" | "time";
  locale?: string;
  /** Keep a relative time fresh (updates every 30 s). Default true. */
  live?: boolean;
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

/** "3 minutes ago" / "in 2 days" — exported so you can use it outside JSX. */
export const formatRelative = (date: Date, now: Date, locale: string) => {
  const diff = (date.getTime() - now.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (Math.abs(diff) < 45) return rtf.format(0, "second");
  for (const [unit, sec] of UNITS) {
    if (Math.abs(diff) >= sec || unit === "second") return rtf.format(Math.round(diff / sec), unit);
  }
  return rtf.format(0, "second");
};

/**
 * Timestamp — a date in a real <time> element. Relative times ("5 minutes
 * ago") work it out in the browser after load, so server and browser never
 * disagree; hover shows the full date and time.
 */
export const Timestamp = ({ date, format = "relative", locale: localeProp, live = true, className, ...props }: TimestampProps) => {
  const locale = useLocale(localeProp);
  const d = useMemo(() => (date instanceof Date ? date : new Date(date)), [date]);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    if (format !== "relative" || !live) return;
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, [format, live]);

  const full = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short" }).format(d);
  const text =
    format === "relative"
      ? now
        ? formatRelative(d, now, locale)
        : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(d)
      : new Intl.DateTimeFormat(
          locale,
          format === "date" ? { dateStyle: "medium" } : format === "time" ? { timeStyle: "short" } : { dateStyle: "medium", timeStyle: "short" },
        ).format(d);

  return (
    <time
      data-slot="timestamp"
      dateTime={d.toISOString()}
      title={full}
      // time zones differ between server and browser; the browser's wins
      suppressHydrationWarning
      className={cn("tabular-nums min-w-0 wrap-anywhere", className)}
      {...props}
    >
      {text}
    </time>
  );
};

/* ---- Token --------------------------------------------------------------------- */

const tokenKind = {
  mention: { prefix: "@", cls: "bg-sky text-ink" },
  tag: { prefix: "#", cls: "bg-success/30 text-fg" },
  variable: { prefix: "", cls: "bg-accent/60 font-mono text-[0.85em] text-fg" },
  plain: { prefix: "", cls: "bg-sunken text-fg" },
} as const;

export interface TokenProps extends ComponentProps<"span"> {
  kind?: keyof typeof tokenKind;
  /** Shows a remove button. */
  onRemove?: () => void;
  removeLabel?: string;
}

/**
 * Token — an inline chip that lives inside a sentence: @mentions, #tags and
 * {variables} in templates. Sits on the text baseline so lines don't jump.
 */
export const Token = ({ kind = "plain", onRemove, removeLabel, className, children, ...props }: TokenProps) => {
  const k = tokenKind[kind];
  return (
    <span
      data-slot="token"
      data-kind={kind}
      className={cn(
        "mx-0.5 inline-flex items-baseline gap-1 rounded-[7px] border-2 border-edge/80 px-1.5 py-px align-baseline text-[0.92em] font-semibold leading-[1.3] [box-decoration-break:clone] max-w-full wrap-anywhere",
        k.cls,
        className,
      )}
      {...props}
    >
      {kind === "variable" ? <span aria-hidden="true" className="text-fg-muted min-w-0 wrap-anywhere">{"{"}</span> : k.prefix ? <span aria-hidden="true" className="opacity-70">{k.prefix}</span> : null}
      {children}
      {kind === "variable" ? <span aria-hidden="true" className="text-fg-muted min-w-0 wrap-anywhere">{"}"}</span> : null}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? `Remove ${typeof children === "string" ? children : "token"}`}
          className="-me-0.5 ms-0.5 grid size-4 place-items-center self-center rounded-full text-xs leading-none outline-none hover:bg-fg hover:text-surface focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-focus"
        >
          <span aria-hidden="true">×</span>
        </button>
      ) : null}
    </span>
  );
};

/* ---- DateTimeInput ------------------------------------------------------------- */

export interface DateTimeInputProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Starting value (the control keeps its own state as people type). */
  defaultValue?: Date | null;
  /** Gets a Date once both the date and the time are filled, else null. */
  onValueChange?: (value: Date | null) => void;
  locale?: string;
  hourCycle?: 12 | 24;
  minuteStep?: number;
  disabled?: boolean;
  /** Adds a hidden input with an ISO-like local value "2026-11-28T14:05". */
  name?: string;
  dateLabel?: string;
  timeLabel?: string;
  id?: string;
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const localIso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

/**
 * DateTimeInput — one control for "when": a typed date plus a typed time,
 * read together as a single group. Works inside <Field>.
 */
export const DateTimeInput = ({
  defaultValue = null,
  onValueChange,
  locale,
  hourCycle,
  minuteStep,
  disabled: disabledProp,
  name,
  dateLabel = "Date",
  timeLabel = "Time",
  id: idProp,
  className,
  ...props
}: DateTimeInputProps) => {
  const field = useFieldControl({ id: idProp, disabled: disabledProp, "aria-describedby": undefined as string | undefined }) as { id?: string; disabled?: boolean };
  const labelId = useFieldLabelId();
  const init = defaultValue;
  const [day, setDay] = useState<Date | null>(init ? new Date(init.getFullYear(), init.getMonth(), init.getDate()) : null);
  const [time, setTime] = useState<string | null>(init ? `${pad2(init.getHours())}:${pad2(init.getMinutes())}` : null);

  const combined = useMemo(() => {
    if (!day || !time) return null;
    const [h, m] = time.split(":").map(Number);
    return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
  }, [day, time]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onValueChange?.(combined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combined?.getTime() ?? null]);

  return (
    <div
      role="group"
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      data-slot="date-time-input"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      <DateInput aria-label={dateLabel} id={field.id} defaultValue={day} onValueChange={setDay} locale={locale} disabled={field.disabled} />
      <TimePicker
        aria-label={timeLabel}
        id={field.id ? `${field.id}-time` : undefined}
        defaultValue={time}
        onValueChange={setTime}
        locale={locale}
        hourCycle={hourCycle}
        minuteStep={minuteStep}
        disabled={field.disabled}
      />
      {name ? <input type="hidden" name={name} value={combined ? localIso(combined) : ""} /> : null}
    </div>
  );
};

/* ---- FormLayout ---------------------------------------------------------------- */

/** FormLayout — stacks FormSections with dashed rules between them. */
export const FormLayout = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="form-layout" className={cn("flex flex-col divide-y-2 divide-dashed divide-line", className)} {...props} />;

export interface FormSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
}

/**
 * FormSection — the title and a short "why we ask" on the left, the fields
 * on the right. Stacks on narrow screens.
 */
export const FormSection = ({ title, description, className, children, ...props }: FormSectionProps) => {
  const id = useId();
  return (
    <section aria-labelledby={id} data-slot="form-section" className={cn("grid gap-x-10 gap-y-4 py-8 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]", className)} {...props}>
      <div>
        <h3 id={id} className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em]">{title}</h3>
        {description ? <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{description}</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
};

/** FormRow — fields side by side when there's room (city + postcode). */
export const FormRow = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="form-row" className={cn("grid gap-5 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]", className)} {...props} />;

export interface FormActionsProps extends ComponentProps<"div"> {
  /** A short line on the left ("Changes save to this device"). */
  note?: ReactNode;
  /** Stick to the bottom of the screen while scrolling a long form. */
  sticky?: boolean;
}

/** FormActions — the buttons at the end of a form, with an optional note. */
export const FormActions = ({ note, sticky = false, className, children, ...props }: FormActionsProps) => (
  <div
    data-slot="form-actions"
    className={cn(
      "flex flex-col-reverse gap-3 pt-6 sm:flex-row sm:flex-wrap sm:items-center",
      sticky && "sticky bottom-0 z-10 -mx-4 border-t-2 border-dashed border-line bg-surface/95 px-4 pb-4 backdrop-blur-sm",
      className,
    )}
    {...props}
  >
    {note ? <p className="text-sm text-fg-muted sm:me-auto sm:min-w-0 sm:flex-1">{note}</p> : <span className="hidden sm:block sm:me-auto" />}
    <div className="flex min-w-0 max-w-full flex-col-reverse gap-3 sm:flex-row sm:flex-wrap">{children}</div>
  </div>
);

/* ---- PowerSearch --------------------------------------------------------------- */

export interface PowerSearchFilter {
  /** What people type before the colon, e.g. "status". */
  key: string;
  /** Shown in suggestions, e.g. "Status". */
  label?: string;
  /** Known values; free text is allowed when omitted. */
  values?: string[];
}

export interface PowerSearchQuery {
  text: string;
  filters: { key: string; value: string }[];
}

export interface PowerSearchProps extends Omit<ComponentProps<"div">, "onChange" | "onSubmit"> {
  filters: PowerSearchFilter[];
  defaultFilters?: { key: string; value: string }[];
  onQueryChange?: (query: PowerSearchQuery) => void;
  /** Enter with nothing to complete. */
  onSubmit?: (query: PowerSearchQuery) => void;
  placeholder?: string;
  /** Names the search box. */
  label?: string;
}

/**
 * PowerSearch — free text plus filter tokens. Type `status:open` and press
 * Space or Enter to turn it into a chip; suggestions offer keys, then values.
 * Backspace in an empty box removes the last chip. It's an ARIA combobox.
 */
export const PowerSearch = ({
  filters,
  defaultFilters = [],
  onQueryChange,
  onSubmit,
  placeholder = "Search, or filter with key:value",
  label = "Search",
  className,
  ...props
}: PowerSearchProps) => {
  const [chips, setChips] = useState(defaultFilters);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [msg, setMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const listId = `${id}-list`;

  const words = text.split(/\s+/);
  const last = words[words.length - 1] ?? "";
  const pair = last.match(/^([\w-]+):(.*)$/);
  const known = pair ? filters.find((f) => f.key.toLowerCase() === pair[1]!.toLowerCase()) : undefined;
  const rest = words.slice(0, -1).join(" ");

  const addChip = (key: string, value: string) => {
    setChips((c) => [...c.filter((x) => !(x.key === key && x.value === value)), { key, value }]);
    setText(rest ? `${rest} ` : "");
    setMsg(`Added filter ${key}: ${value}`);
    setActive(0);
  };
  const removeChip = (i: number) => {
    const c = chips[i];
    if (!c) return;
    setChips((cs) => cs.filter((_, j) => j !== i));
    setMsg(`Removed filter ${c.key}: ${c.value}`);
    inputRef.current?.focus();
  };

  const suggestions = useMemo(() => {
    if (pair && known) {
      const q = pair[2]!.toLowerCase();
      return (known.values ?? [])
        .filter((v) => v.toLowerCase().startsWith(q) && !chips.some((c) => c.key === known.key && c.value === v))
        .map((v) => ({ id: `v-${v}`, text: v, hint: known.label ?? known.key, apply: () => addChip(known.key, v) }));
    }
    if (pair) return [];
    const q = last.toLowerCase();
    return filters
      .filter((f) => f.key.toLowerCase().startsWith(q))
      .map((f) => ({
        id: `k-${f.key}`,
        text: `${f.key}:`,
        hint: f.label ?? "",
        apply: () => {
          setText(`${rest ? `${rest} ` : ""}${f.key}:`);
          setActive(0);
          inputRef.current?.focus();
        },
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, chips, filters]);

  const showList = open && suggestions.length > 0;
  const query = useMemo(() => ({ text: text.trim(), filters: chips }), [text, chips]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onQueryChange?.(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const commitTyped = () => {
    if (pair && known && pair[2]) {
      const v = known.values?.find((x) => x.toLowerCase() === pair[2]!.toLowerCase()) ?? (known.values ? null : pair[2]!);
      if (v) {
        addChip(known.key, v);
        return true;
      }
    }
    return false;
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (suggestions.length) setActive((a) => (a < 0 ? (e.key === "ArrowDown" ? 0 : suggestions.length - 1) : (a + (e.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showList && suggestions[active]) suggestions[active]!.apply();
      else if (!commitTyped()) onSubmit?.(query);
    } else if (e.key === " ") {
      if (commitTyped()) e.preventDefault();
    } else if (e.key === "Escape") {
      if (showList) {
        e.preventDefault();
        setOpen(false);
      }
    } else if (e.key === "Backspace" && !text && chips.length) {
      e.preventDefault();
      removeChip(chips.length - 1);
    }
  };

  const optId = (i: number) => `${id}-opt-${i}`;
  return (
    <div data-slot="power-search" className={cn("relative w-full", className)} {...props}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-sticker border-2 border-line bg-surface px-2.5 py-1.5 text-fg",
          "transition-colors hover:border-fg-muted/60",
          "focus-within:border-fg focus-within:outline-3 focus-within:outline-dashed focus-within:outline-offset-3 focus-within:outline-focus",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-fg-muted" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
        </svg>
        {chips.length ? (
          <ul aria-label="Active filters" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {chips.map((c, i) => (
              <li key={`${c.key}:${c.value}`} className="inline-flex min-h-7 max-w-full items-center gap-1 rounded-[8px] border-2 border-edge bg-accent ps-2 pe-1 text-sm text-on-accent shadow-sticker">
                <span className="opacity-75 min-w-0 wrap-anywhere">{c.key}:</span>
                <span className="font-bold min-w-0 wrap-anywhere">{c.value}</span>
                <button
                  type="button"
                  aria-label={`Remove filter ${c.key}: ${c.value}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeChip(i);
                  }}
                  className="grid size-5 place-items-center rounded-full outline-none hover:bg-fg/15 focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-focus"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label={label}
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? optId(active) : undefined}
          value={text}
          placeholder={chips.length ? "" : placeholder}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck={false}
          className="h-7 min-w-[10ch] flex-1 bg-transparent text-base outline-none placeholder:text-fg-muted [&::-webkit-search-cancel-button]:hidden"
        />
      </div>
      <ul
        id={listId}
        role="listbox"
        aria-label="Suggestions"
        hidden={!showList}
        className="yay-popup absolute inset-x-0 top-full z-30 mt-2 max-h-64 list-none overflow-y-auto rounded-[16px] border-[3px] border-edge bg-surface p-1.5 shadow-sticker-lift"
      >
        {suggestions.map((s, i) => (
          <li
            key={s.id}
            id={optId(i)}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => {
              e.preventDefault(); // keep focus in the box
              s.apply();
            }}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive((a) => (a === i ? -1 : a))}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-sm aria-selected:bg-sunken"
          >
            <span className="font-mono font-bold">{s.text}</span>
            {s.hint ? <span className="text-fg-muted min-w-0 wrap-anywhere">{s.hint}</span> : null}
          </li>
        ))}
      </ul>
      <span role="status" className="sr-only">{msg}</span>
    </div>
  );
};
