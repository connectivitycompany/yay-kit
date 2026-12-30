"use client";

import { useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useScrolls } from "../lib/use-scrolls";
import { CheckIcon, MinusIcon } from "../lib/icons";
import { Button } from "./button";

const money = (n: number, currency: string, locale?: string) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);

/* ==========================================================================
   PricingTable — plan cards with a monthly / yearly switch and a comparison
   ========================================================================== */

export type Billing = "month" | "year";
export interface PricingPlan {
  id: string;
  name: string;
  description?: string;
  /** Price per month, billed monthly / billed yearly. null = "Talk to us". */
  price: { month: number; year: number } | null;
  /** Short list on the card. */
  highlights?: string[];
  cta?: string;
  featured?: boolean;
  badge?: string;
}
export interface PricingFeature {
  label: string;
  group?: string;
  /** Per plan id: true, false, or words like "5 GB". */
  values: Record<string, boolean | string>;
}

export interface PricingTableProps extends Omit<ComponentProps<"section">, "onSelect"> {
  plans: PricingPlan[];
  billing: Billing;
  onBillingChange: (b: Billing) => void;
  onSelect: (planId: string, billing: Billing) => void;
  features?: PricingFeature[];
  currency?: string;
  locale?: string;
  /** e.g. "2 months free". */
  yearlyNote?: string;
  /** The plan they're already on. */
  current?: string;
  title?: string;
}

/**
 * PricingTable — plans side by side with a Monthly / Yearly switch, the
 * featured plan lifted, and an optional full comparison as a real table
 * (✓ and — are also said as “Included” / “Not included”). On phones the
 * cards stack and the table scrolls with the feature names pinned.
 */
export const PricingTable = ({ plans, billing, onBillingChange, onSelect, features, currency = "USD", locale, yearlyNote, current, title = "Pricing", className, ...props }: PricingTableProps) => {
  const box = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(box);
  const id = useId();
  const groups = features ? [...new Set(features.map((f) => f.group ?? ""))] : [];
  return (
    <section aria-labelledby={id} data-slot="pricing-table" className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="m-0 font-display text-2xl font-extrabold">{title}</h2>
        <div role="radiogroup" aria-label="Billing" className="flex items-center gap-1 rounded-pill border-2 border-edge bg-sunken p-1">
          {(["month", "year"] as const).map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={billing === b}
              tabIndex={billing === b ? 0 : -1}
              onClick={() => onBillingChange(b)}
              onKeyDown={(e) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) { e.preventDefault(); const nb = b === "month" ? "year" : "month"; onBillingChange(nb); (e.currentTarget.parentElement?.querySelector(`[data-b=${nb}]`) as HTMLElement | null)?.focus(); } }}
              data-b={b}
              className="flex items-center gap-1.5 rounded-[min(var(--yay-radius-pill),1.375rem)] px-3.5 py-1.5 text-sm font-bold outline-none aria-checked:bg-surface aria-checked:shadow-sticker focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere"
            >
              {b === "month" ? "Monthly" : "Yearly"}
              {b === "year" && yearlyNote ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] bg-success px-1.5 text-[11px] text-on-success min-w-0 wrap-anywhere">{yearlyNote}</span> : null}
            </button>
          ))}
        </div>
      </div>
      <ul className="m-0 grid list-none gap-4 p-0" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 15rem), 1fr))` }}>
        {plans.map((p) => {
          const per = p.price ? p.price[billing] : null;
          const isCur = current === p.id;
          return (
            <li key={p.id} className={cn("relative flex flex-col gap-4 rounded-card border-2 p-5", p.featured ? "border-edge bg-surface shadow-sticker-lift lg:-translate-y-2" : "border-line bg-surface")}>
              {p.badge ? <span className="absolute -top-3 start-5 rounded-[min(var(--yay-radius-pill),0.875rem)] border-2 border-edge bg-accent px-2.5 py-0.5 text-xs font-extrabold text-on-accent min-w-0 wrap-anywhere">{p.badge}</span> : null}
              <div>
                <h3 className="m-0 font-display text-lg font-extrabold">{p.name}</h3>
                {p.description ? <p className="m-0 mt-1 text-sm text-fg-muted">{p.description}</p> : null}
              </div>
              <p className="m-0 flex flex-wrap items-baseline gap-x-1">
                {per === null ? (
                  <span className="font-display text-3xl font-extrabold">Custom</span>
                ) : (
                  <>
                    <span className="max-w-full shrink-0 wrap-anywhere font-display text-4xl font-extrabold tabular-nums">{per === 0 ? "Free" : money(per, currency, locale)}</span>
                    {per ? <span className="text-sm text-fg-muted">/ month{billing === "year" ? ", billed yearly" : ""}</span> : null}
                  </>
                )}
              </p>
              <Button variant={p.featured ? "solid" : "paper"} disabled={isCur} onClick={() => onSelect(p.id, billing)} aria-label={isCur ? `${p.name} — your current plan` : undefined}>
                {isCur ? "Current plan" : p.cta ?? (per === null ? "Talk to us" : `Choose ${p.name}`)}
              </Button>
              {p.highlights?.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                  {p.highlights.map((h) => <li key={h} className="flex gap-2 min-w-0 wrap-anywhere"><CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />{h}</li>)}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
      {features?.length ? (
        <div ref={box} tabIndex={scrolls ? 0 : undefined} className="overflow-x-auto rounded-card border-2 border-line bg-surface outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <caption className="sr-only">Compare plans</caption>
            <thead>
              <tr className="bg-sunken">
                <th scope="col" className="sticky start-0 bg-sunken px-4 py-3 text-start font-display font-bold">Feature</th>
                {plans.map((p) => <th key={p.id} scope="col" className="px-4 py-3 text-center font-display font-bold">{p.name}</th>)}
              </tr>
            </thead>
            {groups.map((g) => (
              <tbody key={g}>
                {g ? <tr><th scope="colgroup" colSpan={plans.length + 1} className="border-t-2 border-line px-4 pb-1 pt-4 text-start text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">{g}</th></tr> : null}
                {features.filter((f) => (f.group ?? "") === g).map((f) => (
                  <tr key={f.label} className="border-t border-line">
                    <th scope="row" className="sticky start-0 bg-surface px-4 py-2.5 text-start font-medium">{f.label}</th>
                    {plans.map((p) => {
                      const v = f.values[p.id];
                      return (
                        <td key={p.id} className="relative px-4 py-2.5 text-center">
                          {v === true ? <><CheckIcon aria-hidden="true" className="mx-auto size-4 text-success" /><span className="sr-only">Included</span></> : v === false || v === undefined ? <><MinusIcon aria-hidden="true" className="mx-auto size-4 text-fg-muted/60" /><span className="sr-only">Not included</span></> : v}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      ) : null}
    </section>
  );
};

/* ==========================================================================
   QuantityStepper — − 2 +, with a bin at the minimum
   ========================================================================== */

export interface QuantityStepperProps extends Omit<ComponentProps<"div">, "onChange"> {
  value: number;
  onValueChange: (n: number) => void;
  min?: number;
  max?: number;
  /** Names the field, e.g. "Quantity of Oat latte". */
  label?: string;
  /** If set, − at the minimum becomes a bin that calls this. */
  onRemove?: () => void;
  size?: "sm" | "md";
  disabled?: boolean;
}

/**
 * QuantityStepper — a small pill: −, the number, +. The number is a real
 * spinbutton (arrow keys, Home/End, typing). With onRemove, the − at the
 * minimum turns into a bin labelled “Remove”.
 */
export const QuantityStepper = ({ value, onValueChange, min = 1, max = 99, label = "Quantity", onRemove, size = "md", disabled, className, ...props }: QuantityStepperProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const atMin = value <= min;
  const bin = atMin && onRemove;
  const btn = cn("grid shrink-0 place-items-center rounded-full font-bold outline-none hover:bg-fg/8 disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-focus", size === "sm" ? "size-7 text-sm" : "size-9 text-lg");
  const commit = () => {
    if (draft === null) return;
    const n = parseInt(draft, 10);
    if (!Number.isNaN(n)) onValueChange(clamp(n));
    setDraft(null);
  };
  return (
    <div role="group" aria-label={label} data-slot="quantity-stepper" className={cn("inline-flex items-center rounded-pill border-2 border-line bg-surface p-0.5", disabled && "opacity-55", className)} {...props}>
      <button type="button" disabled={disabled || (atMin && !onRemove)} aria-label={bin ? "Remove" : "Decrease"} onClick={() => (bin ? onRemove() : onValueChange(clamp(value - 1)))} className={cn(btn, bin && "text-danger")}>
        {bin ? <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg> : "−"}
      </button>
      <input
        role="spinbutton"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        inputMode="numeric"
        disabled={disabled}
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") { e.preventDefault(); onValueChange(clamp(value + 1)); }
          if (e.key === "ArrowDown") { e.preventDefault(); onValueChange(clamp(value - 1)); }
          if (e.key === "Home") { e.preventDefault(); onValueChange(min); }
          if (e.key === "End") { e.preventDefault(); onValueChange(max); }
          if (e.key === "Enter") commit();
        }}
        className={cn("bg-transparent text-center font-display font-extrabold tabular-nums text-fg outline-none", size === "sm" ? "w-7 text-sm" : "w-9 text-base")}
      />
      <button type="button" disabled={disabled || value >= max} aria-label="Increase" onClick={() => onValueChange(clamp(value + 1))} className={btn}>+</button>
    </div>
  );
};

/* ==========================================================================
   ProductCard
   ========================================================================== */

export interface Swatch { name: string; color: string }
export interface ProductCardProps extends Omit<ComponentProps<"article">, "onAdd"> {
  name: string;
  /** An image URL or your own element. */
  image: string | ReactNode;
  imageAlt?: string;
  price: number;
  /** The old price, for a sale. */
  compareAt?: number;
  currency?: string;
  locale?: string;
  href?: string;
  rating?: number;
  reviews?: number;
  badge?: string;
  swatches?: Swatch[];
  swatch?: string;
  onSwatchChange?: (name: string) => void;
  onAdd?: () => void;
  added?: boolean;
  wished?: boolean;
  onWishedChange?: (wished: boolean) => void;
  soldOut?: boolean;
}

/**
 * ProductCard — image, name (a link), price with the sale said in words
 * (“Now €24, was €32”), rating, colour swatches as a radio group, a heart
 * toggle and Add to cart. The whole card is not one giant link, so every
 * control stays reachable.
 */
export const ProductCard = ({ name, image, imageAlt = "", price, compareAt, currency = "USD", locale, href, rating, reviews, badge, swatches, swatch, onSwatchChange, onAdd, added, wished, onWishedChange, soldOut, className, ...props }: ProductCardProps) => {
  const sale = compareAt && compareAt > price;
  const off = sale ? Math.round((1 - price / compareAt) * 100) : 0;
  return (
    <article data-slot="product-card" className={cn("group flex flex-col overflow-hidden rounded-card border-2 border-line bg-surface", className)} {...props}>
      <div className="relative aspect-square overflow-hidden bg-sunken">
        {typeof image === "string" ? <img src={image} alt={imageAlt} className="size-full object-cover" /> : image}
        {badge || sale || soldOut ? (
          <span className={cn("absolute start-2 top-2 rounded-[min(var(--yay-radius-pill),0.875rem)] border-2 border-edge px-2 py-0.5 text-xs font-extrabold min-w-0 wrap-anywhere", soldOut ? "bg-fg text-surface" : sale ? "bg-primary text-on-primary" : "bg-accent text-on-accent")}>
            {soldOut ? "Sold out" : badge ?? `−${off}%`}
          </span>
        ) : null}
        {onWishedChange ? (
          <button type="button" aria-pressed={!!wished} aria-label={`Save ${name}`} onClick={() => onWishedChange(!wished)} className="absolute end-2 top-2 grid size-9 place-items-center rounded-full border-2 border-edge bg-surface text-lg outline-none transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none">
            <span aria-hidden="true" className={wished ? "text-primary" : "text-fg-muted"}>{wished ? "♥" : "♡"}</span>
          </button>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="m-0 text-base font-bold leading-snug">
          {href ? <a href={href} className="outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus">{name}</a> : name}
        </h3>
        {rating !== undefined ? (
          <p className="m-0 flex items-center gap-1 text-xs text-fg-muted">
            <span aria-hidden="true" className="text-accent-hover">{"★".repeat(Math.round(rating))}<span className="opacity-30">{"★".repeat(5 - Math.round(rating))}</span></span>
            <span className="sr-only">Rated {rating} out of 5</span>
            {reviews !== undefined ? <span>({new Intl.NumberFormat(locale).format(reviews)}<span className="sr-only"> reviews</span>)</span> : null}
          </p>
        ) : null}
        {swatches?.length ? (
          <div role="radiogroup" aria-label="Colour" className="flex gap-1.5">
            {swatches.map((s) => (
              <button key={s.name} type="button" role="radio" aria-checked={swatch === s.name} aria-label={s.name} title={s.name} onClick={() => onSwatchChange?.(s.name)} className="size-6 rounded-full border-2 border-line outline-none ring-offset-2 ring-offset-surface aria-checked:border-edge aria-checked:ring-2 aria-checked:ring-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus" style={{ background: s.color }} />
            ))}
          </div>
        ) : null}
        <p className="m-0 mt-auto flex items-baseline gap-2">
          <span className={cn("font-display text-lg font-extrabold tabular-nums", sale && "text-primary")}>
            {sale ? <span className="sr-only">Now </span> : null}{money(price, currency, locale)}
          </span>
          {sale ? <s className="text-sm text-fg-muted"><span className="sr-only">was </span>{money(compareAt, currency, locale)}</s> : null}
        </p>
        {onAdd ? (
          <Button size="sm" variant={added ? "mint" : "solid"} disabled={soldOut} onClick={onAdd} aria-label={soldOut ? `${name} is sold out` : added ? `Added ${name} to cart` : `Add to cart: ${name}`}>
            {soldOut ? "Sold out" : added ? "✓ Added" : "Add to cart"}
          </Button>
        ) : null}
      </div>
    </article>
  );
};

/* ==========================================================================
   CartSummary — lines, coupon, free-shipping goal and totals
   ========================================================================== */

export interface CartLine { id: string; name: string; price: number; qty: number; image?: string; options?: string; max?: number }
export interface CartTotals { subtotal: number; discount: number; shipping: number; tax: number; total: number; count: number }

export const cartTotals = (lines: CartLine[], o: { discount?: number; shipping?: number; freeShippingAt?: number; taxRate?: number } = {}): CartTotals => {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = Math.min(subtotal, o.discount ?? 0);
  const after = subtotal - discount;
  const shipping = !lines.length || (o.freeShippingAt !== undefined && after >= o.freeShippingAt) ? 0 : o.shipping ?? 0;
  const tax = Math.round(after * (o.taxRate ?? 0) * 100) / 100;
  return { subtotal, discount, shipping, tax, total: Math.round((after + shipping + tax) * 100) / 100, count: lines.reduce((s, l) => s + l.qty, 0) };
};

export interface CartSummaryProps extends ComponentProps<"section"> {
  lines: CartLine[];
  onQtyChange: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  currency?: string;
  locale?: string;
  shipping?: number;
  freeShippingAt?: number;
  taxRate?: number;
  /** Return an error message, or a discount amount if the code works. */
  onApplyCoupon?: (code: string) => { discount: number; label?: string } | string;
  checkoutLabel?: string;
  title?: string;
}

/**
 * CartSummary — the bag: each line with a QuantityStepper and Remove, a
 * coupon box, a free-shipping goal bar, and the totals as a description
 * list. Changes are announced (“Oat latte removed. Total $12.40”).
 */
export const CartSummary = ({ lines, onQtyChange, onRemove, onCheckout, currency = "USD", locale, shipping = 0, freeShippingAt, taxRate, onApplyCoupon, checkoutLabel = "Checkout", title = "Your cart", className, ...props }: CartSummaryProps) => {
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; label?: string } | null>(null);
  const [err, setErr] = useState("");
  const [said, setSaid] = useState("");
  const id = useId();
  const t = cartTotals(lines, { discount: coupon?.discount, shipping, freeShippingAt, taxRate });
  const m = (n: number) => money(n, currency, locale);
  const toFree = freeShippingAt !== undefined ? Math.max(0, freeShippingAt - (t.subtotal - t.discount)) : 0;

  const apply = (e: FormEvent) => {
    e.preventDefault();
    if (!onApplyCoupon || !code.trim()) return;
    const r = onApplyCoupon(code.trim());
    if (typeof r === "string") { setErr(r); setCoupon(null); }
    else { setErr(""); setCoupon({ code: code.trim().toUpperCase(), ...r }); setCode(""); setSaid(`Code applied. You save ${m(r.discount)}.`); }
  };

  return (
    <section aria-labelledby={id} data-slot="cart-summary" className={cn("flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-4", className)} {...props}>
      <h2 id={id} className="m-0 flex items-baseline gap-2 font-display text-xl font-extrabold">{title}<span className="text-sm font-semibold text-fg-muted">{t.count} {t.count === 1 ? "item" : "items"}</span></h2>
      {lines.length === 0 ? <p className="m-0 py-8 text-center text-fg-muted">Your cart is empty.</p> : (
        <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
          {lines.map((l) => (
            <li key={l.id} className="flex gap-3 py-3 first:pt-0">
              {l.image ? <img src={l.image} alt="" className="size-16 shrink-0 rounded-[12px] border-2 border-line object-cover" /> : null}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate font-bold">{l.name}</p>
                    {l.options ? <p className="m-0 text-xs text-fg-muted">{l.options}</p> : null}
                  </div>
                  <span className="font-bold tabular-nums">{m(l.price * l.qty)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <QuantityStepper size="sm" label={`Quantity of ${l.name}`} value={l.qty} max={l.max} onValueChange={(q) => { onQtyChange(l.id, q); setSaid(`${l.name}: ${q}.`); }} onRemove={() => { onRemove(l.id); setSaid(`${l.name} removed.`); }} />
                  {l.qty > 1 ? <span className="text-xs text-fg-muted min-w-0 wrap-anywhere">{m(l.price)} each</span> : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {freeShippingAt !== undefined && lines.length ? (
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-sm font-semibold">{toFree > 0 ? <>Add {m(toFree)} more for free shipping</> : <>🎉 You get free shipping</>}</p>
          <div role="progressbar" aria-label="Free shipping" aria-valuemin={0} aria-valuemax={freeShippingAt} aria-valuenow={Math.min(freeShippingAt, t.subtotal - t.discount)} aria-valuetext={toFree > 0 ? `${m(toFree)} to go` : "Reached"} className="h-2 overflow-hidden rounded-pill bg-sunken">
            <div className="h-full rounded-pill bg-success transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.min(100, ((t.subtotal - t.discount) / freeShippingAt) * 100)}%` }} />
          </div>
        </div>
      ) : null}
      {onApplyCoupon && lines.length ? (
        coupon ? (
          <p className="m-0 flex items-center gap-2 rounded-[12px] bg-success/15 px-3 py-2 text-sm">
            <span className="font-mono font-bold">{coupon.code}</span>
            <span className="text-fg-muted">{coupon.label ?? "applied"}</span>
            <button type="button" onClick={() => { setCoupon(null); setSaid("Code removed."); }} className="ms-auto text-xs font-bold underline outline-none focus-visible:outline-2 focus-visible:outline-focus">Remove<span className="sr-only"> code {coupon.code}</span></button>
          </p>
        ) : (
          <form onSubmit={apply} className="flex flex-col gap-1">
            <div className="flex gap-2 min-w-0 wrap-anywhere">
              <label htmlFor={`${id}-code`} className="sr-only">Discount code</label>
              <input id={`${id}-code`} value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} placeholder="Discount code" aria-invalid={!!err} aria-describedby={err ? `${id}-err` : undefined} autoCapitalize="characters" className="h-10 min-w-0 flex-1 rounded-[12px] border-2 border-line bg-surface px-3 font-mono text-sm uppercase outline-none placeholder:font-sans placeholder:normal-case focus-visible:border-fg aria-invalid:border-danger" />
              <Button type="submit" size="sm" variant="paper" className="min-h-10">Apply</Button>
            </div>
            {err ? <p id={`${id}-err`} role="alert" className="m-0 text-sm font-semibold text-danger">{err}</p> : null}
          </form>
        )
      ) : null}
      {lines.length ? (
        <>
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 border-t-2 border-dashed border-line pt-3 text-sm">
            <dt>Subtotal</dt><dd className="m-0 text-end tabular-nums">{m(t.subtotal)}</dd>
            {t.discount ? <><dt>Discount</dt><dd className="m-0 text-end tabular-nums text-success">−{m(t.discount)}</dd></> : null}
            <dt>Shipping</dt><dd className="m-0 text-end tabular-nums">{t.shipping ? m(t.shipping) : "Free"}</dd>
            {taxRate ? <><dt>Tax</dt><dd className="m-0 text-end tabular-nums">{m(t.tax)}</dd></> : null}
            <dt className="pt-1.5 font-display text-lg font-extrabold">Total</dt><dd className="m-0 pt-1.5 text-end font-display text-lg font-extrabold tabular-nums">{m(t.total)}</dd>
          </dl>
          <Button size="lg" onClick={onCheckout}>{checkoutLabel} · {m(t.total)}</Button>
        </>
      ) : null}
      <span role="status" className="sr-only">{said ? `${said} Total ${m(t.total)}.` : ""}</span>
    </section>
  );
};
