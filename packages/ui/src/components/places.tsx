"use client";

import { useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useLocale } from "./i18n";

/* ==========================================================================
   PinMap — a drawn map with price / place pins and an optional route
   ========================================================================== */

export interface MapPin {
  id: string;
  /** Position in % of the map's width and height (0–100). */
  x: number;
  y: number;
  /** What the pin shows, e.g. "€120" or "🛵". Keep it short. */
  label: ReactNode;
  /** Full name for screen readers, e.g. "Loft by the river, €120 a night". */
  name: string;
  tone?: "price" | "place" | "courier" | "home";
}

export interface PinMapProps extends Omit<ComponentProps<"div">, "onSelect"> {
  pins: MapPin[];
  /** Names the map, e.g. "Stays on the map". */
  label: string;
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** A pin to lift, e.g. while its card is hovered in a list. */
  highlighted?: string | null;
  /** A route through these points (% of width / height). */
  route?: { x: number; y: number }[];
  /** How much of the route is done, 0–1. Done is solid, the rest dashed. */
  routeProgress?: number;
  /** Changes the drawn streets. */
  seed?: number;
}

/** Deterministic, integer-hash random so server and browser draw the same map. */
const rand = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909);
    s ^= s >>> 16;
    return (s >>> 0) / 4294967296;
  };
};

const pointAt = (route: { x: number; y: number }[], t: number) => {
  if (route.length < 2) return route[0] ?? { x: 0, y: 0 };
  const segs = route.slice(1).map((p, i) => Math.hypot(p.x - route[i]!.x, p.y - route[i]!.y));
  let d = segs.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, t));
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]! || i === segs.length - 1) {
      const k = segs[i]! ? d / segs[i]! : 0;
      const a = route[i]!;
      const b = route[i + 1]!;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, i };
    }
    d -= segs[i]!;
  }
  return route[route.length - 1]!;
};

/**
 * PinMap — a light, drawn street map (no map service, no API key) with pins
 * you can press. Each pin is a real button named in words, so the map works
 * with a keyboard and a screen reader. Pass a route for delivery tracking.
 * For real maps, keep the same pins API and swap the drawing.
 */
export const PinMap = ({ pins, label, selected, onSelect, highlighted, route, routeProgress = 0, seed = 7, className, children, ...props }: PinMapProps) => {
  const art = useMemo(() => {
    const r = rand(seed);
    const streets: string[] = [];
    for (let i = 0; i < 9; i++) {
      const y = 6 + i * 11 + r() * 4;
      streets.push(`M0 ${y.toFixed(1)} L100 ${(y + (r() - 0.5) * 8).toFixed(1)}`);
      const x = 5 + i * 11.5 + r() * 4;
      streets.push(`M${x.toFixed(1)} 0 L${(x + (r() - 0.5) * 8).toFixed(1)} 100`);
    }
    const parks = Array.from({ length: 3 }, () => ({ x: 8 + r() * 70, y: 8 + r() * 70, w: 10 + r() * 12, h: 8 + r() * 10 }));
    const rx = 20 + r() * 50;
    const river = `M${rx} -5 C ${rx + 25} 30, ${rx - 30} 60, ${rx + 10} 105`;
    const avenue = `M-5 ${30 + r() * 40} Q 50 ${r() * 100}, 105 ${30 + r() * 40}`;
    return { streets, parks, river, avenue };
  }, [seed]);

  const done = route && route.length > 1 ? pointAt(route, routeProgress) : null;
  const donePts = route && done && "i" in done ? [...route.slice(0, (done as { i: number }).i + 1), done] : [];

  return (
    <div role="group" aria-label={label} data-slot="pin-map" className={cn("relative isolate overflow-hidden rounded-card border-2 border-line bg-[color-mix(in_oklab,var(--yay-color-sunken)_80%,var(--yay-color-canvas))]", className)} {...props}>
      <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {art.parks.map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx="2" className="fill-success/15" />)}
        <path d={art.river} fill="none" className="stroke-sky/35" strokeWidth="14" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        {art.streets.map((d, i) => <path key={i} d={d} fill="none" className="stroke-surface" strokeWidth="3" vectorEffect="non-scaling-stroke" />)}
        <path d={art.avenue} fill="none" className="stroke-surface" strokeWidth="7" vectorEffect="non-scaling-stroke" />
        <path d={art.avenue} fill="none" className="stroke-line" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="6 6" />
        {route && route.length > 1 ? (
          <>
            <polyline points={route.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" className="stroke-fg/40" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {donePts.length > 1 ? <polyline points={donePts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" className="stroke-primary" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /> : null}
          </>
        ) : null}
      </svg>
      <ul className="m-0 list-none p-0">
        {pins.map((p) => {
          const on = selected === p.id;
          const lift = on || highlighted === p.id;
          const tone = p.tone ?? "price";
          return (
            <li key={p.id} className="absolute" style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: on ? 3 : lift ? 2 : 1 }}>
              <button
                type="button"
                aria-pressed={onSelect ? on : undefined}
                aria-label={p.name}
                disabled={!onSelect}
                onClick={() => onSelect?.(p.id)}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-full whitespace-nowrap font-display font-extrabold shadow-[0_2px_6px_rgb(0_0_0/0.18)] outline-none transition-transform duration-150 motion-reduce:transition-none disabled:cursor-default focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  "after:absolute after:start-1/2 after:top-full after:-translate-x-1/2 after:border-x-[5px] after:border-t-[6px] after:border-x-transparent after:content-['']",
                  tone === "price" && "rounded-[min(var(--yay-radius-pill),1rem)] border-2 px-2.5 py-0.5 text-sm",
                  tone === "price" && (on ? "border-fg bg-fg text-canvas after:border-t-fg" : "border-line bg-surface text-fg after:border-t-surface"),
                  tone === "place" && "grid size-9 place-items-center rounded-full border-2 border-surface bg-primary text-base text-on-primary after:border-t-primary",
                  tone === "home" && "grid size-9 place-items-center rounded-full border-2 border-surface bg-fg text-base text-canvas after:border-t-fg",
                  tone === "courier" && "grid size-11 place-items-center rounded-full border-[3px] border-surface bg-[var(--yay-color-warning,var(--yay-color-accent))] text-xl after:hidden",
                  tone === "courier" && "translate-y-[-50%]",
                  lift && "scale-110",
                )}
              >
                {tone === "courier" ? <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[var(--yay-color-warning,var(--yay-color-accent))] opacity-30 motion-reduce:hidden" /> : null}
                <span className="relative min-w-0 wrap-anywhere">{p.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {children}
    </div>
  );
};

/* ==========================================================================
   TrackList — songs or episodes, with the one playing marked
   ========================================================================== */

export interface Track {
  id: string;
  title: string;
  artist: string;
  /** Seconds. */
  duration: number;
  explicit?: boolean;
  /** Small cover art (an img or an emoji block). */
  art?: ReactNode;
}

export interface TrackListProps extends Omit<ComponentProps<"ol">, "onPlay"> {
  tracks: Track[];
  /** Names the list, e.g. "Morning Coffee playlist". */
  label: string;
  current?: string | null;
  playing?: boolean;
  /** Pressing the playing track pauses it; any other starts it. */
  onPlay: (id: string) => void;
}

export const formatDuration = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(Math.floor(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
const spokenDuration = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return m >= 60 ? `${Math.floor(m / 60)} hours ${m % 60} minutes` : `${m} minutes${sec ? ` ${sec} seconds` : ""}`;
};

/**
 * TrackList — a numbered list of songs or episodes. One button per row
 * (“Play Golden Hour by Sofia”, or “Pause …” on the one playing); the
 * playing row has aria-current and a small equaliser that stops when
 * motion is reduced.
 */
export const TrackList = ({ tracks, label, current, playing = false, onPlay, className, ...props }: TrackListProps) => (
  <ol aria-label={label} data-slot="track-list" className={cn("m-0 flex list-none flex-col p-0", className)} {...props}>
    {tracks.map((t, i) => {
      const isCur = current === t.id;
      const isPlaying = isCur && playing;
      return (
        <li key={t.id} aria-current={isCur ? "true" : undefined}>
          <button
            type="button"
            onClick={() => onPlay(t.id)}
            aria-label={`${isPlaying ? "Pause" : "Play"} ${t.title} by ${t.artist}, ${spokenDuration(t.duration)}${t.explicit ? ", explicit" : ""}`}
            className={cn("group grid w-full grid-cols-[2rem_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[12px] px-2 py-2 text-start outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus", isCur && "bg-sunken")}
          >
            <span aria-hidden="true" className="grid place-items-center text-sm tabular-nums text-fg-muted">
              {isPlaying ? (
                <span className="flex h-3.5 items-end gap-0.5">
                  {[0, 1, 2].map((b) => <span key={b} className="w-[3px] animate-[yay-eq_0.9s_ease-in-out_infinite] rounded-full bg-primary motion-reduce:animate-none" style={{ height: `${[60, 100, 40][b]}%`, animationDelay: `${b * 0.15}s` }} />)}
                </span>
              ) : (
                <>
                  <span className={cn("group-hover:hidden group-focus-visible:hidden", isCur && "text-primary")}>{i + 1}</span>
                  <span className="hidden group-hover:inline group-focus-visible:inline">▶</span>
                </>
              )}
            </span>
            {t.art ? <span aria-hidden="true" className="size-10 shrink-0 overflow-hidden rounded-[8px]">{t.art}</span> : <span />}
            <span className="flex min-w-0 flex-col">
              <span className={cn("truncate font-semibold", isCur && "text-primary")}>{t.title}</span>
              <span className="flex min-w-0 items-center gap-1.5 text-sm text-fg-muted">
                {t.explicit ? <span aria-hidden="true" className="rounded-[3px] bg-fg-muted px-1 text-[10px] font-bold text-canvas">E</span> : null}
                <span className="truncate">{t.artist}</span>
              </span>
            </span>
            <span aria-hidden="true" className="text-sm tabular-nums text-fg-muted">{formatDuration(t.duration)}</span>
          </button>
        </li>
      );
    })}
    <style>{`@keyframes yay-eq{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}`}</style>
  </ol>
);

/* ==========================================================================
   TransactionList — money in and out, grouped by day
   ========================================================================== */

export interface Transaction {
  id: string;
  at: Date;
  /** Who it was with, e.g. "Lemon Café" or "Salary — Lemon Studio". */
  merchant: string;
  /** Negative = money out. */
  amount: number;
  currency?: string;
  category?: string;
  icon?: ReactNode;
  pending?: boolean;
  declined?: boolean;
}

export interface TransactionListProps extends Omit<ComponentProps<"div">, "onSelect"> {
  transactions: Transaction[];
  label?: string;
  currency?: string;
  locale?: string;
  onSelect?: (id: string) => void;
  /** Shows each day's total next to its heading. */
  dayTotals?: boolean;
  /** "Today" / "Yesterday" are worked out from this. */
  now?: Date;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/**
 * TransactionList — money in and out, grouped under Today / Yesterday /
 * dates. Amounts say “spent” or “received” in words (not just colour or a
 * minus sign), pending and declined are labelled, and rows can open.
 */
export const TransactionList = ({ transactions, label = "Transactions", currency = "EUR", locale: loc, onSelect, dayTotals = false, now, className, ...props }: TransactionListProps) => {
  const locale = useLocale(loc);
  const [today] = useState(() => now ?? new Date());
  const ref = now ?? today;
  const money = (n: number, cur = currency) => new Intl.NumberFormat(locale, { style: "currency", currency: cur }).format(n);
  const yest = new Date(ref);
  yest.setDate(ref.getDate() - 1);
  const heading = (d: Date) =>
    dayKey(d) === dayKey(ref) ? "Today" : dayKey(d) === dayKey(yest) ? "Yesterday" : new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: d.getFullYear() === ref.getFullYear() ? undefined : "numeric" }).format(d);
  const groups: { key: string; date: Date; items: Transaction[] }[] = [];
  for (const t of [...transactions].sort((a, b) => b.at.getTime() - a.at.getTime())) {
    const k = dayKey(t.at);
    const g = groups.find((x) => x.key === k);
    if (g) g.items.push(t);
    else groups.push({ key: k, date: t.at, items: [t] });
  }
  const id = useId();

  return (
    <div role="region" aria-label={label} data-slot="transaction-list" className={cn("flex flex-col gap-4", className)} {...props}>
      {groups.length === 0 ? <p className="m-0 py-8 text-center text-fg-muted">No transactions yet.</p> : null}
      {groups.map((g, gi) => {
        const total = g.items.filter((t) => !t.declined).reduce((a, t) => a + t.amount, 0);
        return (
          <section key={g.key} aria-labelledby={`${id}-${gi}`} className="flex flex-col">
            <h3 id={`${id}-${gi}`} className="m-0 flex items-baseline justify-between gap-2 px-2 pb-1 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">
              <span>{heading(g.date)}</span>
              {dayTotals ? <span className="tabular-nums normal-case tracking-normal">{total < 0 ? "−" : "+"}{money(Math.abs(total))}</span> : null}
            </h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {g.items.map((t) => {
                const out = t.amount < 0;
                const amt = money(Math.abs(t.amount), t.currency);
                const status = t.declined ? "Declined" : t.pending ? "Pending" : null;
                const spoken = `${t.merchant}, ${t.declined ? "declined" : out ? "spent" : "received"} ${amt}${t.pending ? ", pending" : ""}${t.category ? `, ${t.category}` : ""}`;
                const inner = (
                  <>
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-sunken text-lg">{t.icon ?? t.merchant.slice(0, 1)}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold">{t.merchant}</span>
                      <span className="truncate text-sm text-fg-muted">
                        {[t.category, new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(t.at)].filter(Boolean).join(" · ")}
                        {status ? <> · <span className={t.declined ? "font-semibold text-danger" : "font-semibold"}>{status}</span></> : null}
                      </span>
                    </span>
                    <span className={cn("shrink-0 font-display font-bold tabular-nums", !out && !t.declined && "text-success", t.declined && "text-fg-muted line-through")}>
                      {out ? "−" : "+"}{amt}
                    </span>
                  </>
                );
                return (
                  <li key={t.id}>
                    {onSelect ? (
                      <button type="button" aria-label={spoken} onClick={() => onSelect(t.id)} className="flex w-full items-center gap-3 rounded-[12px] px-2 py-2.5 text-start outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">
                        {inner}
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 px-2 py-2.5">
                        <span className="sr-only">{spoken}</span>
                        <span aria-hidden="true" className="contents">{inner}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

/* ==========================================================================
   AmountInput — a big money field for sending, paying or saving
   ========================================================================== */

export interface AmountInputProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "defaultValue" | "max"> {
  value: number | null;
  onValueChange: (value: number | null) => void;
  label: string;
  currency?: string;
  locale?: string;
  /** e.g. the balance. Going over shows an error. */
  max?: number;
  maxLabel?: string;
  /** Buttons that fill in an amount, e.g. [10, 20, 50]. */
  quick?: number[];
}

/**
 * AmountInput — a large amount field with the currency symbol in place,
 * the locale's decimal sign, quick-amount buttons and a balance check
 * (“That's more than your €1,240.50”), announced as an error.
 */
export const AmountInput = ({ value, onValueChange, label, currency = "EUR", locale: loc, max, maxLabel = "Available", quick, className, id: idProp, ...props }: AmountInputProps) => {
  const locale = useLocale(loc);
  const auto = useId();
  const id = idProp ?? auto;
  const parts = useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(1234.5), [locale, currency]);
  const symbol = parts.find((p) => p.type === "currency")?.value ?? currency;
  const dec = parts.find((p) => p.type === "decimal")?.value ?? ".";
  const before = parts.findIndex((p) => p.type === "currency") < parts.findIndex((p) => p.type === "integer");
  const digits = new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
  const [text, setText] = useState(value === null ? "" : String(value).replace(".", dec));
  const last = useRef(value);
  if (last.current !== value) {
    last.current = value;
    const parsed = Number(text.replace(dec, ".").replace(/[^\d.]/g, ""));
    if (value === null ? text !== "" : parsed !== value) setText(value === null ? "" : String(value).replace(".", dec));
  }
  const over = max !== undefined && value !== null && value > max;

  return (
    <div data-slot="amount-input" className={cn("flex flex-col items-center gap-3", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-fg-muted min-w-0 wrap-anywhere">{label}</label>
      <div className={cn("flex max-w-full items-baseline justify-center gap-1 font-display font-extrabold", over ? "text-danger" : "text-fg")}>
        {before ? <span aria-hidden="true" className="text-3xl">{symbol}</span> : null}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder={`0${digits ? dec + "0".repeat(digits) : ""}`}
          value={text}
          aria-invalid={over || undefined}
          aria-describedby={`${id}-help`}
          onChange={(e) => {
            let t = e.target.value.replace(/[.,]/g, dec).replace(new RegExp(`[^\\d${dec === "." ? "\\." : dec}]`, "g"), "");
            const [i = "", f] = t.split(dec);
            t = f === undefined ? i.replace(/^0+(?=\d)/, "") : `${i.replace(/^0+(?=\d)/, "") || "0"}${dec}${f.slice(0, digits)}`;
            setText(t);
            const n = t === "" ? null : Number(t.replace(dec, "."));
            last.current = n;
            onValueChange(n === null || Number.isNaN(n) ? null : n);
          }}
          className="field-sizing-content min-w-[3ch] max-w-full bg-transparent text-center text-5xl tabular-nums outline-none placeholder:text-fg-muted/50 focus-visible:underline focus-visible:decoration-focus focus-visible:decoration-2 focus-visible:underline-offset-8"
          {...props}
        />
        {!before ? <span aria-hidden="true" className="text-3xl">{symbol}</span> : null}
        <span className="sr-only"> {currency}</span>
      </div>
      <p id={`${id}-help`} role={over ? "alert" : undefined} className={cn("m-0 text-sm", over ? "font-semibold text-danger" : "text-fg-muted")}>
        {over ? `That's more than your ${money(max!)}` : max !== undefined ? `${maxLabel}: ${money(max)}` : null}
      </p>
      {quick?.length ? (
        <div className="flex flex-wrap justify-center gap-2">
          {quick.map((q) => (
            <button key={q} type="button" onClick={() => { setText(String(q).replace(".", dec)); last.current = q; onValueChange(q); }} className="rounded-[min(var(--yay-radius-pill),1rem)] border-2 border-line px-3 py-1 text-sm font-semibold outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">
              {money(q)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
