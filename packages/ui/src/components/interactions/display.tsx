"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useCalm } from "../motion/hooks";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- HeatMap ----------------------------------------------------------------- */

export interface HeatMapProps extends Omit<ComponentProps<"figure">, "children"> {
  /** One entry per day (ISO date → count). Missing days count as 0. */
  data: Record<string, number>;
  /** Last day shown (default today). */
  end?: Date;
  weeks?: number;
  label: string;
  unit?: string;
  locale?: string;
}

const levels = ["bg-fg/8", "bg-success/35", "bg-success/60", "bg-success/85", "bg-success"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** HeatMap — a year of activity in little squares, like a contribution calendar. */
export const HeatMap = ({ data, end, weeks = 26, label, unit = "contributions", locale, className, ...props }: HeatMapProps) => {
  const last = end ?? new Date();
  const lastDay = new Date(last.getFullYear(), last.getMonth(), last.getDate());
  const startDay = new Date(lastDay);
  startDay.setDate(lastDay.getDate() - (weeks * 7 - 1) - lastDay.getDay());
  const days: { date: Date; count: number }[] = [];
  for (let d = new Date(startDay); d <= lastDay; d.setDate(d.getDate() + 1)) days.push({ date: new Date(d), count: data[iso(d)] ?? 0 });
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((n, d) => n + d.count, 0);
  const best = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]!);
  const fmt = new Intl.DateTimeFormat(locale ?? "en-US", { dateStyle: "medium" });
  const cols: (typeof days)[] = [];
  days.forEach((d, i) => (cols[Math.floor(i / 7)] ??= []).push(d));
  const lvl = (c: number) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4)));
  return (
    <figure data-slot="heat-map" className={cn("m-0 flex min-w-0 max-w-full flex-col gap-2", className)} {...props}>
      <figcaption className="font-display font-extrabold">{label}</figcaption>
      <div
        role="img"
        aria-label={`${total} ${unit} in the last ${weeks} weeks. Busiest day: ${fmt.format(best.date)} with ${best.count}.`}
        className="flex gap-[3px] overflow-x-auto pb-1"
      >
        {cols.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-[3px]">
            {col.map((d) => (
              <span key={iso(d.date)} title={`${d.count} ${unit} · ${fmt.format(d.date)}`} className={cn("size-3 rounded-[3px]", levels[lvl(d.count)])} />
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="flex items-center gap-1 self-end text-xs text-fg-muted">
        Less {levels.map((l) => <span key={l} className={cn("size-3 rounded-[3px]", l)} />)} More
      </div>
    </figure>
  );
};

/* ---- HuddleCard -------------------------------------------------------------- */

export interface HuddlePerson {
  name: string;
  avatar?: ReactNode;
  speaking?: boolean;
  muted?: boolean;
}

export interface HuddleCardProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  people: HuddlePerson[];
  joined?: boolean;
  onJoinedChange?: (joined: boolean) => void;
  joinLabel?: string;
  leaveLabel?: string;
}

/** HuddleCard — who's in the call, who's talking, and a big Join button. */
export const HuddleCard = ({ title, people, joined = false, onJoinedChange, joinLabel = "Join huddle", leaveLabel = "Leave", className, ...props }: HuddleCardProps) => (
  <section data-slot="huddle-card" className={cn("flex w-full max-w-sm flex-col gap-5 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-5 shadow-sticker", className)} {...props}>
    <div className="flex items-center justify-between">
      <h3 className="m-0 font-display text-lg font-extrabold">{title}</h3>
      <span className="flex items-center gap-1.5 text-xs font-bold text-success min-w-0 wrap-anywhere"><span className="size-2 animate-yay-breathe rounded-full bg-success motion-reduce:animate-none" /> Live</span>
    </div>
    <ul className="m-0 flex list-none flex-wrap justify-center gap-5 p-0">
      {people.map((p) => (
        <li key={p.name} className="flex flex-col items-center gap-1.5">
          <span className={cn("relative grid size-16 place-items-center rounded-full", p.speaking && "outline-3 outline-offset-2 outline-success motion-safe:animate-yay-breathe")}>
            {p.avatar ?? <span className="grid size-16 place-items-center rounded-full border-[3px] border-[#fff] bg-accent font-display text-xl font-extrabold text-on-accent shadow-sticker">{p.name.slice(0, 1)}</span>}
            {p.muted ? <span aria-hidden="true" className="absolute -bottom-1 -end-1 grid size-6 place-items-center rounded-full border-2 border-surface bg-danger text-[10px] text-on-danger">✕</span> : null}
          </span>
          <span className="text-sm font-semibold min-w-0 wrap-anywhere">{p.name}</span>
          <span className="sr-only">{[p.speaking && "speaking", p.muted && "muted"].filter(Boolean).join(", ")}</span>
        </li>
      ))}
    </ul>
    <button
      type="button"
      aria-pressed={joined}
      onClick={() => onJoinedChange?.(!joined)}
      className={cn("min-h-12 rounded-[min(var(--yay-radius-pill),1.75rem)] border-[3px] border-edge font-display font-extrabold shadow-sticker transition-[background-color] py-1 min-w-0 wrap-anywhere", joined ? "bg-danger text-on-danger" : "bg-fg text-canvas", focusRing)}
    >
      {joined ? leaveLabel : joinLabel}
    </button>
  </section>
);

/* ---- FoldingReceipt ---------------------------------------------------------- */

export interface FoldingReceiptProps extends Omit<ComponentProps<"div">, "title"> {
  title: ReactNode;
  lines: { label: ReactNode; amount: number }[];
  currency?: string;
  locale?: string;
  totalLabel?: string;
}

/** FoldingReceipt — shows the total; unfold it to see every line, folding open like paper. */
export const FoldingReceipt = ({ title, lines, currency = "USD", locale, totalLabel = "Total", className, ...props }: FoldingReceiptProps) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const fmt = new Intl.NumberFormat(locale ?? "en-US", { style: "currency", currency });
  const total = lines.reduce((n, l) => n + l.amount, 0);
  return (
    <div data-slot="folding-receipt" className={cn("w-full max-w-xs [perspective:900px]", className)} {...props}>
      <div className="relative z-10 rounded-t-card border-2 border-b-0 border-line bg-surface px-5 pt-5 pb-3">
        <p className="m-0 text-sm text-fg-muted">{title}</p>
        <p className="m-0 font-display text-3xl font-extrabold tabular-nums">{fmt.format(total)}</p>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={cn("mt-2 text-sm font-bold underline decoration-primary decoration-2 underline-offset-2 min-w-0 wrap-anywhere", focusRing)}>
          {open ? "Fold it up" : "See the details"}
        </button>
      </div>
      <div
        id={id}
        hidden={!open}
        className="origin-top border-x-2 border-line bg-surface px-5 motion-safe:animate-[yay-unfold_520ms_var(--yay-ease-pop)_both]"
      >
        <ul className="m-0 flex list-none flex-col gap-2 border-t-2 border-dashed border-line p-0 py-4 font-mono text-sm">
          {lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-3"><span>{l.label}</span><span className="tabular-nums">{fmt.format(l.amount)}</span></li>
          ))}
          <li className="flex justify-between gap-3 border-t-2 border-dashed border-line pt-2 font-bold"><span>{totalLabel}</span><span className="tabular-nums">{fmt.format(total)}</span></li>
        </ul>
      </div>
      <div aria-hidden="true" className="h-3 border-x-2 border-line bg-surface [mask:radial-gradient(circle_at_6px_100%,transparent_5px,#000_5.5px)_0_0/12px_100%_repeat-x]" />
    </div>
  );
};

/* ---- ImageAccordion ---------------------------------------------------------- */

export interface ImageAccordionItem {
  title: string;
  body?: ReactNode;
  media: ReactNode;
}

export interface ImageAccordionProps extends Omit<ComponentProps<"div">, "children"> {
  items: ImageAccordionItem[];
  defaultIndex?: number;
  label?: string;
}

/** ImageAccordion — picture panels side by side; the active one widens and shows its text. Hover, click or Tab. */
export const ImageAccordion = ({ items, defaultIndex = 0, label = "Gallery", className, ...props }: ImageAccordionProps) => {
  const [active, setActive] = useState(defaultIndex);
  return (
    <div data-slot="image-accordion" role="group" aria-label={label} className={cn("flex h-80 w-full gap-2", className)} {...props}>
      {items.map((it, i) => {
        const on = i === active;
        return (
          <button
            key={it.title}
            type="button"
            aria-expanded={on}
            onClick={() => setActive(i)}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className={cn(
              "group relative min-w-0 overflow-hidden rounded-card border-[4px] border-[#fff] text-start shadow-sticker transition-[flex-grow] duration-500 ease-[var(--yay-ease-settle)] motion-reduce:transition-none",
              on ? "grow-[5]" : "grow",
              focusRing,
            )}
            style={{ flexBasis: 0 }}
          >
            <span className="absolute inset-0 [&>*]:size-full [&>*]:object-cover">{it.media}</span>
            <span className={cn("absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 text-[#fff] transition-opacity duration-300", on ? "opacity-100" : "min-w-40 opacity-0")}>
              <span className="line-clamp-3 wrap-break-word font-display text-lg font-extrabold">{it.title}</span>
              {it.body ? <span className="line-clamp-4 wrap-break-word text-sm opacity-90">{it.body}</span> : null}
            </span>
            {!on ? <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rotate-180 font-display text-sm font-extrabold text-[#fff] [writing-mode:vertical-rl] drop-shadow max-h-[calc(100%-1.5rem)] truncate">{it.title}</span> : null}
          </button>
        );
      })}
    </div>
  );
};

/* ---- EyeTracker -------------------------------------------------------------- */

export interface EyeTrackerProps extends ComponentProps<"div"> {
  size?: number;
  /** Speak a name to make it meaningful; otherwise it's decorative. */
  label?: string;
}

/** EyeTracker — a little sticker mascot whose eyes follow your pointer and blink now and then. */
export const EyeTracker = ({ size = 120, label, className, ...props }: EyeTrackerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (calm) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 200);
      setLook({ x: (dx / d) * k, y: (dy / d) * k });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const t = setInterval(() => (setBlink(true), setTimeout(() => setBlink(false), 140)), 3800);
    return () => (window.removeEventListener("pointermove", onMove), clearInterval(t));
  }, [calm]);
  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy="44" rx="11" ry={blink ? 1.5 : 13} fill="#fff" stroke="#1d1a2b" strokeWidth="3" />
      {!blink ? <circle cx={cx + look.x * 5} cy={44 + look.y * 6} r="5.5" fill="#1d1a2b" /> : null}
    </g>
  );
  return (
    <div ref={ref} data-slot="eye-tracker" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("inline-block", className)} {...props}>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <rect x="8" y="8" width="84" height="84" rx="26" fill="#fff" />
        <rect x="14" y="14" width="72" height="72" rx="21" fill="#ffc531" />
        {eye(38)}
        {eye(62)}
        <path d="M40 68c3 4 6.5 6 10 6s7-2 10-6" fill="none" stroke="#1d1a2b" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="27" cy="62" r="5" fill="#d7381b" opacity=".35" />
        <circle cx="73" cy="62" r="5" fill="#d7381b" opacity=".35" />
      </svg>
    </div>
  );
};

/* ---- FlowCanvas -------------------------------------------------------------- */

export interface FlowNodeData {
  id: string;
  x: number;
  y: number;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  status?: "idle" | "running" | "done" | "error";
}

export interface FlowCanvasProps extends Omit<ComponentProps<"div">, "children"> {
  nodes: FlowNodeData[];
  edges: { from: string; to: string }[];
  label: string;
  height?: number;
}

const NODE_W = 210, NODE_H = 72;
const statusTone = { idle: "bg-fg/20", running: "bg-accent animate-yay-breathe motion-reduce:animate-none", done: "bg-success", error: "bg-danger" };

/** FlowCanvas — workflow nodes joined by curved wires, like an automation builder. Read as an ordered list. */
export const FlowCanvas = ({ nodes, edges, label, height = 320, className, ...props }: FlowCanvasProps) => {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const w = Math.max(...nodes.map((n) => n.x + NODE_W)) + 20;
  return (
    <div data-slot="flow-canvas" tabIndex={0} className={cn("relative overflow-auto rounded-card outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus border-2 border-line bg-sunken bg-[radial-gradient(rgb(0_0_0/0.12)_1px,transparent_1px)] bg-size-[18px_18px]", className)} style={{ height }} {...props}>
      <svg aria-hidden="true" className="absolute left-0 top-0" width={w} height={height}>
        {edges.map((e) => {
          const a = byId[e.from], b = byId[e.to];
          if (!a || !b) return null;
          const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x, y2 = b.y + NODE_H / 2;
          const mid = (x1 + x2) / 2;
          return <path key={`${e.from}-${e.to}`} d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`} fill="none" strokeWidth="3" strokeDasharray={b.status === "running" ? "6 6" : undefined} className="stroke-fg/45" />;
        })}
      </svg>
      <ol aria-label={label} className="m-0 list-none p-0">
        {nodes.map((n) => {
          const next = edges.filter((e) => e.from === n.id).map((e) => byId[e.to]?.title).filter(Boolean);
          return (
            <li key={n.id} className="absolute flex items-center gap-3 rounded-[16px] border-[3px] border-edge bg-surface px-3 shadow-sticker" style={{ left: n.x, top: n.y, width: NODE_W, height: NODE_H }}>
              <span aria-hidden="true" className="absolute -start-1.5 top-1/2 size-3 -translate-y-1/2 rounded-full border-2 border-edge bg-surface" />
              <span aria-hidden="true" className="absolute -end-1.5 top-1/2 size-3 -translate-y-1/2 rounded-full border-2 border-edge bg-primary" />
              {n.icon ? <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-accent text-on-accent [&_svg]:size-5">{n.icon}</span> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-extrabold">{n.title}</span>
                {n.subtitle ? <span className="block truncate text-xs text-fg-muted">{n.subtitle}</span> : null}
              </span>
              {n.status ? <span className={cn("size-2.5 shrink-0 rounded-full", statusTone[n.status])} title={n.status} /> : null}
              <span className="sr-only">{n.status ? `Status: ${n.status}.` : ""} {next.length ? `Then: ${next.join(", ")}.` : ""}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
