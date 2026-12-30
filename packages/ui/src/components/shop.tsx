"use client";

import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Problem, useSave } from "../lib/use-save";
import { Button } from "./button";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { Slider } from "./slider";

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";
const ring = "has-focus-visible:outline-3 has-focus-visible:outline-dashed has-focus-visible:outline-offset-3 has-focus-visible:outline-focus";
const useMoney = (currency: string, locale?: string, digits?: number) => {
  const loc = useLocale(locale);
  return useMemo(() => {
    const f = new Intl.NumberFormat(loc, { style: "currency", currency, ...(digits === undefined ? null : { minimumFractionDigits: 0, maximumFractionDigits: digits }) });
    return (n: number) => f.format(n);
  }, [loc, currency, digits]);
};

/* ---- VariantPicker -------------------------------------------------------- */

export interface VariantOption {
  id: string;
  label: string;
  /** color shows a swatch in place of the words. */
  values: { id: string; label: string; color?: string }[];
}
export interface ProductVariant {
  id: string;
  /** One value id for each option id: `{ size: "m", color: "red" }` */
  options: Record<string, string>;
  /** Leave out when you don't count. 0 is sold out. */
  stock?: number;
}
export type VariantChoice = Record<string, string>;

/** The variant for a complete choice, if you make it. */
export const findVariant = (variants: ProductVariant[], choice: VariantChoice) => variants.find((v) => Object.entries(v.options).every(([k, x]) => choice[k] === x));

export interface VariantPickerLabels {
  choose: (option: string) => string;
  inStock: string;
  few: (n: number) => string;
  soldOut: string;
  soldOutValue: (value: string) => string;
}
const variantWords: VariantPickerLabels = { choose: (o) => `Choose ${o.toLowerCase()}`, inStock: "In stock", few: (n) => `Only ${n} left`, soldOut: "Sold out in this mix", soldOutValue: (v) => `${v}, sold out` };

export interface VariantPickerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  options: VariantOption[];
  variants: ProductVariant[];
  value?: VariantChoice;
  defaultValue?: VariantChoice;
  /** The choice so far, and the variant once it's complete. */
  onValueChange?: (choice: VariantChoice, variant: ProductVariant | undefined) => void;
  /** From how many left it says so. */
  fewFrom?: number;
  labels?: Partial<VariantPickerLabels>;
}

/** VariantPicker — size, colour and the rest, with the mixes you've sold out crossed off as people choose. */
export const VariantPicker = ({ options, variants, value, defaultValue = {}, onValueChange, fewFrom = 5, labels, className, ...props }: VariantPickerProps) => {
  const l = { ...variantWords, ...labels };
  const [own, setOwn] = useState(defaultValue);
  const choice = value ?? own;
  const uid = useId();
  const has = (v: ProductVariant | undefined) => Boolean(v && v.stock !== 0);
  const open = (option: string, id: string) => variants.some((v) => has(v) && v.options[option] === id && options.every((o) => o.id === option || !choice[o.id] || v.options[o.id] === choice[o.id]));
  const missing = options.find((o) => !choice[o.id]);
  const found = missing ? undefined : findVariant(variants, choice);
  const said = missing ? l.choose(missing.label) : !has(found) ? l.soldOut : found!.stock !== undefined && found!.stock <= fewFrom ? l.few(found!.stock) : l.inStock;
  return (
    <div data-slot="variant-picker" className={cn("flex w-full max-w-md flex-col gap-5 text-fg", className)} {...props}>
      {options.map((o) => {
        const picked = o.values.find((x) => x.id === choice[o.id]);
        return (
          <fieldset key={o.id} className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-2.5 p-0"><span className="font-display font-bold min-w-0 wrap-anywhere">{o.label}</span>{picked ? <span className="text-fg-muted">{" "}{picked.label}</span> : null}</legend>
            <div className="flex flex-wrap gap-2.5">
              {o.values.map((x) => {
                const ok = open(o.id, x.id), on = choice[o.id] === x.id;
                return (
                  <label key={x.id} title={x.color ? x.label : undefined} className={cn("relative grid h-12 min-w-12 cursor-pointer place-items-center overflow-hidden border-2 font-display font-bold", ring, x.color ? "w-12 rounded-full p-1" : "rounded-sticker px-4", on ? "border-fg" : "border-line", !x.color && (on ? "bg-fg text-canvas" : "bg-surface"), !ok && !on && "text-fg-muted")}>
                    <input
                      type="radio" name={uid + o.id} value={x.id} checked={on} className="absolute inset-0 cursor-pointer opacity-0"
                      aria-label={ok ? x.label : l.soldOutValue(x.label)}
                      onChange={() => { const next = { ...choice, [o.id]: x.id }; setOwn(next); onValueChange?.(next, options.every((q) => next[q.id]) ? findVariant(variants, next) : undefined); }}
                    />
                    {x.color ? <span aria-hidden="true" className="size-full rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18)]" style={{ background: x.color }} /> : <span aria-hidden="true">{x.label}</span>}
                    {ok ? null : <svg aria-hidden="true" viewBox="0 0 10 10" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><path d="M0 10 10 0" className="stroke-surface" strokeWidth="4" vectorEffect="non-scaling-stroke" /><path d="M0 10 10 0" className={on && !x.color ? "stroke-canvas" : "stroke-fg-muted"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <p role="status" className={cn("m-0 font-semibold", missing ? "text-fg-muted" : has(found) ? "text-fg" : "text-danger")}>{said}</p>
    </div>
  );
};

/* ---- PriceRange ----------------------------------------------------------- */

export interface PriceRangeLabels {
  title: string;
  from: string;
  to: string;
  count: (n: number) => string;
}
const priceWords: PriceRangeLabels = { title: "Price", from: "From", to: "To", count: (n) => (n === 1 ? "1 thing" : `${n} things`) };

export interface PriceRangeProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Every price on the page. The bars and the ends come from it. */
  prices: number[];
  value?: [from: number, to: number];
  defaultValue?: [from: number, to: number];
  onValueChange?: (value: [from: number, to: number]) => void;
  currency?: string;
  step?: number;
  bars?: number;
  locale?: string;
  labels?: Partial<PriceRangeLabels>;
}

/** PriceRange — a price filter that shows where the prices are, so nobody filters down to nothing. */
export const PriceRange = ({ prices, value, defaultValue, onValueChange, currency = "EUR", step = 1, bars = 24, locale, labels, className, ...props }: PriceRangeProps) => {
  const l = { ...priceWords, ...labels };
  const money = useMoney(currency, locale, step < 1 ? 2 : 0);
  const { lo, hi, heights } = useMemo(() => {
    const lo = prices.length ? Math.floor(Math.min(...prices) / step) * step : 0, hi = Math.max(lo + step, prices.length ? Math.ceil(Math.max(...prices) / step) * step : 0);
    const n = Array.from({ length: bars }, () => 0);
    for (const p of prices) n[Math.min(bars - 1, Math.floor(((p - lo) / (hi - lo)) * bars))]!++;
    const top = Math.max(1, ...n);
    return { lo, hi, heights: n.map((x) => x / top) };
  }, [prices, step, bars]);
  const [own, setOwn] = useState<[number, number]>(defaultValue ?? [lo, hi]);
  const [a, b] = value ?? own;
  const set = (x: number, y: number) => { const next: [number, number] = [Math.max(lo, Math.min(x, y)), Math.min(hi, Math.max(x, y))]; setOwn(next); onValueChange?.(next); };
  const box = (end: 0 | 1) => (
    <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-semibold">
      {end ? l.to : l.from}
      <Input
        key={`${a}-${b}`} type="number" inputMode="decimal" min={lo} max={hi} step={step} defaultValue={end ? b : a} className="tabular-nums"
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onBlur={(e) => {
          const n = e.target.valueAsNumber;
          if (Number.isNaN(n)) { e.target.value = String(end ? b : a); return; }
          if (n !== (end ? b : a)) set(end ? a : Math.min(n, b), end ? Math.max(n, a) : b);
        }}
      />
    </label>
  );
  const count = prices.filter((p) => p >= a && p <= b).length;
  return (
    <div role="group" aria-label={l.title} data-slot="price-range" className={cn("flex w-full max-w-sm flex-col gap-4 text-fg", className)} {...props}>
      <div className="flex items-baseline justify-between gap-3"><span className="font-display font-bold min-w-0 wrap-anywhere">{l.title}</span><span role="status" className="text-fg-muted tabular-nums min-w-0 wrap-anywhere">{l.count(count)}</span></div>
      <div>
        <div aria-hidden="true" className="flex h-20 items-end gap-px px-3.5">
          {heights.map((h, i) => {
            const x = lo + ((i + 0.5) / bars) * (hi - lo);
            return <span key={i} className={cn("flex-1 rounded-t-[3px]", x >= a && x <= b ? "bg-primary" : "bg-line")} style={{ height: h ? `${Math.max(6, h * 100)}%` : 2 }} />;
          })}
        </div>
        <Slider min={lo} max={hi} step={step} value={[a, b]} onValueChange={([x, y]) => set(x!, y!)} thumbLabels={[l.from, l.to]} getValueText={money} className="-mt-2" />
      </div>
      <div className="flex gap-3">{box(0)}{box(1)}</div>
    </div>
  );
};

/* ---- TipPicker ------------------------------------------------------------ */

export interface TipPickerLabels {
  title: string;
  none: string;
  other: string;
  amount: string;
  total: string;
}
const tipWords: TipPickerLabels = { title: "Leave a tip?", none: "No tip", other: "Other", amount: "Tip amount", total: "Total" };

export interface TipPickerProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** The bill, before the tip. */
  amount: number;
  percents?: number[];
  onTipChange?: (tip: number) => void;
  currency?: string;
  locale?: string;
  labels?: Partial<TipPickerLabels>;
}

/** TipPicker — tips in money as well as percent. Nothing is chosen for people, and "No tip" is as big as the rest. */
export const TipPicker = ({ amount, percents = [10, 15, 20], onTipChange, currency = "EUR", locale, labels, className, ...props }: TipPickerProps) => {
  const l = { ...tipWords, ...labels };
  const money = useMoney(currency, locale);
  const uid = useId();
  const [pick, setPick] = useState<string | null>(null);
  const [other, setOther] = useState("");
  const tipFor = (p: string, text = other) => (p === "none" ? 0 : p === "other" ? Math.max(0, Math.round((Number(text.replace(",", ".")) || 0) * 100) / 100) : Math.round(amount * Number(p)) / 100);
  const tip = pick ? tipFor(pick) : 0;
  const choose = (p: string) => { setPick(p); onTipChange?.(tipFor(p)); };
  return (
    <div data-slot="tip-picker" className={cn(panel, "flex w-full max-w-md flex-col gap-4 p-5", className)} {...props}>
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-3 p-0 font-display text-xl font-extrabold">{l.title}</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(5.500rem,1fr))] gap-2.5">
          {["none", ...percents.map(String), "other"].map((p) => (
            <label key={p} className={cn("relative grid min-h-16 cursor-pointer content-center justify-items-center rounded-sticker border-2 px-2 text-center", ring, pick === p ? "border-primary bg-primary text-on-primary" : "border-line bg-surface")}>
              <input type="radio" name={uid} checked={pick === p} onChange={() => choose(p)} className="absolute inset-0 cursor-pointer opacity-0" />
              <span className="font-display font-bold min-w-0 wrap-anywhere">{p === "none" ? l.none : p === "other" ? l.other : `${p}%`}</span>
              {p === "none" || p === "other" ? null : <span className="text-sm tabular-nums" suppressHydrationWarning>{money(tipFor(p))}</span>}
            </label>
          ))}
        </div>
      </fieldset>
      {pick === "other" ? <label className="flex flex-col gap-1.5 font-semibold">{l.amount}<Input inputMode="decimal" value={other} onChange={(e) => { const t = e.target.value.replace(/[^\d.,]/g, ""); setOther(t); onTipChange?.(tipFor("other", t)); }} /></label> : null}
      <p role="status" className="m-0 flex justify-between gap-4 border-t-2 border-dashed border-line pt-4 text-lg"><span>{l.total}</span>{" "}<strong className="font-display tabular-nums" suppressHydrationWarning>{money(amount + tip)}</strong></p>
    </div>
  );
};

/* ---- ReturnPicker --------------------------------------------------------- */

export interface ReturnItem {
  id: string;
  name: string;
  price: number;
  quantity?: number;
  /** A small picture, 1:1. */
  image?: ReactNode;
  /** Why it can't come back: "Final sale". */
  blocked?: string;
}
export interface ReturnLine { id: string; quantity: number; reason: string }
export interface ReturnPickerLabels {
  title: string;
  quantity: (item: string) => string;
  of: (n: number, all: number) => string;
  reason: (item: string) => string;
  why: string;
  needReason: (item: string) => string;
  needItem: string;
  refund: string;
  send: string;
  sending: string;
  sent: string;
  failed: string;
}
const returnWords: ReturnPickerLabels = { title: "What's coming back?", quantity: (i) => `How many of ${i}`, of: (n, all) => `${n} of ${all}`, reason: (i) => `Why ${i} is coming back`, why: "Why? Choose one", needReason: (i) => `Tell us why ${i} is coming back.`, needItem: "Pick at least one thing.", refund: "You'll get back", send: "Start the return", sending: "Sending…", sent: "Your return is on its way to us.", failed: "That didn't work. Try again." };

export interface ReturnPickerProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  items: ReturnItem[];
  reasons: { id: string; label: string }[];
  /** Return a message if it didn't work. */
  onReturn: (lines: ReturnLine[]) => Promise<string | void> | string | void;
  currency?: string;
  locale?: string;
  labels?: Partial<ReturnPickerLabels>;
}

/** ReturnPicker — choose what goes back, how many and why, and see the refund before sending. */
export const ReturnPicker = ({ items, reasons, onReturn, currency = "EUR", locale, labels, className, ...props }: ReturnPickerProps) => {
  const l = { ...returnWords, ...labels };
  const money = useMoney(currency, locale);
  const [lines, setLines] = useState<Record<string, { quantity: number; reason: string }>>({});
  const [bad, setBad] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { busy, error, setError, save } = useSave(l.failed);
  const form = useRef<HTMLFormElement>(null);
  const uid = useId();
  const chosen = items.filter((i) => lines[i.id]);
  const edit = (id: string, next: Partial<{ quantity: number; reason: string }> | null) => {
    setBad(null); setError("");
    setLines(({ [id]: old, ...rest }) => (next ? { ...rest, [id]: { ...(old ?? { quantity: 1, reason: "" }), ...next } } : rest));
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!chosen.length) { setError(l.needItem); return; }
    const gap = chosen.find((i) => !lines[i.id]!.reason);
    if (gap) { setBad(gap.id); setError(l.needReason(gap.name)); form.current?.querySelector<HTMLElement>(`[data-why="${CSS.escape(gap.id)}"] [data-reason]`)?.focus(); return; }
    if (await save(() => onReturn(chosen.map((i) => ({ id: i.id, ...lines[i.id]! }))))) setSent(true);
  };
  if (sent) return <p role="status" data-slot="return-picker" className={cn(panel, "m-0 w-full max-w-xl p-6 font-display text-xl font-extrabold", className)}>{l.sent}</p>;
  return (
    <form ref={form} noValidate data-slot="return-picker" onSubmit={submit} className={cn(panel, "@container flex w-full max-w-xl flex-col gap-4 p-5", className)} {...props}>
      <h3 className="m-0 font-display text-xl font-extrabold">{l.title}</h3>
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((i) => {
          const line = lines[i.id], most = i.quantity ?? 1;
          return (
            <li key={i.id} className="border-b-2 border-dashed border-line py-4 first:pt-0">
              <label className={cn("flex items-center gap-3 @md:gap-4", i.blocked ? "text-fg-muted" : "cursor-pointer")}>
                <input type="checkbox" className="size-6 shrink-0 accent-(--yay-color-primary) outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus" checked={Boolean(line)} disabled={Boolean(i.blocked)} onChange={(e) => edit(i.id, e.target.checked ? {} : null)} />
                {i.image ? <span aria-hidden="true" className="size-12 shrink-0 overflow-hidden @md:size-14 rounded-[10px] bg-sunken [&>*]:size-full">{i.image}</span> : null}
                <span className="flex min-w-0 flex-1 flex-col"><span className="font-semibold">{i.name}</span><span className="tabular-nums @md:hidden" suppressHydrationWarning>{money(i.price)}</span>{i.blocked ? <span className="text-sm">{i.blocked}</span> : null}</span>
                <span className="tabular-nums @max-md:hidden" suppressHydrationWarning>{money(i.price)}</span>
              </label>
              {line ? (
                <div data-why={i.id} className="mt-3 flex flex-col gap-2.5 ps-10 @md:flex-row">
                  {most > 1 ? <NativeSelect aria-label={l.quantity(i.name)} className="@md:w-32" value={line.quantity} onChange={(e) => edit(i.id, { quantity: Number(e.target.value) })}>{Array.from({ length: most }, (_, n) => <option key={n} value={n + 1}>{l.of(n + 1, most)}</option>)}</NativeSelect> : null}
                  <NativeSelect data-reason aria-label={l.reason(i.name)} aria-invalid={bad === i.id || undefined} aria-describedby={bad === i.id ? uid : undefined} className="min-w-0 @md:order-last @md:flex-1" value={line.reason} onChange={(e) => edit(i.id, { reason: e.target.value })}><option value="">{l.why}</option>{reasons.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</NativeSelect>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <div id={uid}><Problem>{error}</Problem></div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="m-0">{l.refund} <strong className="font-display text-xl tabular-nums" suppressHydrationWarning>{money(chosen.reduce((a, i) => a + i.price * lines[i.id]!.quantity, 0))}</strong></p>
        <Button type="submit" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.sending : l.send}</Button>
      </div>
    </form>
  );
};

/* ---- DeliveryCutoff ------------------------------------------------------- */

export interface DeliveryRules {
  /** When the van leaves, "16:00". */
  cutoff: string;
  /** Working days from the van to the door. */
  days: number;
  /** Days you ship and deliver. 0 is Sunday. */
  workdays?: number[];
  /** Days off as "2026-12-25". */
  closed?: string[];
}
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** The next van, and the day it reaches the door. */
export const nextDelivery = (now: Date, { cutoff, days, workdays = [1, 2, 3, 4, 5], closed = [] }: DeliveryRules): { leaves: Date; arrives: Date } | null => {
  const [h = 0, m = 0] = cutoff.split(":").map(Number);
  const works = (d: Date) => workdays.includes(d.getDay()) && !closed.includes(dayKey(d));
  const leaves = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  let guard = 0;
  while ((leaves <= now || !works(leaves)) && guard++ < 400) leaves.setDate(leaves.getDate() + 1);
  const arrives = new Date(leaves);
  for (let left = days; left > 0 && guard++ < 800;) { arrives.setDate(arrives.getDate() + 1); if (works(arrives)) left--; }
  return guard >= 400 ? null : { leaves, arrives };
};

export interface DeliveryCutoffProps extends Omit<ComponentProps<"p">, "children">, DeliveryRules {
  /** For tests and previews. Defaults to the clock. */
  now?: Date;
  locale?: string;
  /** The sentence: left is "2 hr, 14 min", or null when the van is more than a day away. */
  text?: (day: ReactNode, left: string | null) => ReactNode;
}

/** DeliveryCutoff — "Order within 2 hr, 14 min to get it Thursday". It knows weekends and your days off. */
export const DeliveryCutoff = ({ cutoff, days, workdays, closed, now, locale, text = (day, left) => (left ? <>Order within <strong>{left}</strong> to get it {day}</> : <>Order now to get it {day}</>), className, ...props }: DeliveryCutoffProps) => {
  const loc = useLocale(locale);
  const [clock, setClock] = useState<Date | null>(null);
  useEffect(() => {
    if (now) return;
    const tick = () => setClock(new Date());
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, [now]);
  const at = now ?? clock, next = at && nextDelivery(at, { cutoff, days, workdays, closed });
  let said: ReactNode = null;
  if (at && next) {
    const mins = Math.max(1, Math.ceil((next.leaves.getTime() - at.getTime()) / 60000));
    const unit = (n: number, u: string) => new Intl.NumberFormat(loc, { style: "unit", unit: u, unitDisplay: "short" }).format(n);
    const left = mins >= 1440 ? null : [mins >= 60 && unit(Math.floor(mins / 60), "hour"), mins % 60 > 0 && unit(mins % 60, "minute")].filter(Boolean).join(" ");
    said = text(<strong><time dateTime={dayKey(next.arrives)}>{new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" }).format(next.arrives)}</time></strong>, left);
  }
  // the clock belongs to the visitor, so it waits for the browser and keeps its place meanwhile
  return (
    <p data-slot="delivery-cutoff" className={cn("m-0 flex min-h-7 w-full items-start gap-3 text-lg leading-7 text-fg", className)} {...props}>
      <svg aria-hidden="true" viewBox="0 0 28 28" className="size-7 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d="M2 7h14v13H2zM16 12h5l5 4v4H16z" /><circle cx="8" cy="21" r="2.600" className="fill-surface" /><circle cx="20" cy="21" r="2.600" className="fill-surface" /></svg>
      <span>{said}</span>
    </p>
  );
};
