"use client";

import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ComponentProps, type ReactNode } from "react";
import { TwoCircles } from "../lib/card-mark";
import { cn } from "../lib/cn";
import { Problem, useSave } from "../lib/use-save";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from "./alert-dialog";
import { Badge } from "./badge";
import { Button } from "./button";
import { Field } from "./field";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";

/* ---- cards ------------------------------------------------------------------- */

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown";

const brandNames: Record<CardBrand, string> = { visa: "Visa", mastercard: "Mastercard", amex: "American Express", discover: "Discover", unknown: "Card" };

/** Which network a card number belongs to, from its first digits. */
export const cardBrand = (number: string): CardBrand => {
  const n = number.replace(/\D/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]|7[01]|720))/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^(6011|65|64[4-9])/.test(n)) return "discover";
  return "unknown";
};

/** The Luhn check: catches a mistyped digit before anything is sent. */
export const isCardNumber = (number: string) => {
  const n = number.replace(/\D/g, "");
  const fits = { visa: [13, 16, 19], mastercard: [16], amex: [15], discover: [16, 17, 18, 19], unknown: [12, 13, 14, 15, 16, 17, 18, 19] }[cardBrand(n)];
  if (!fits.includes(n.length) || /^0+$/.test(n)) return false;
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
};

/** 16 digits for nearly everybody. UnionPay and Maestro can go to 19. */
const longest = (digits: string) => (/^(62|50|5[6-9]|6[37])/.test(digits) ? 19 : 16);

const groupCard = (digits: string) =>
  cardBrand(digits) === "amex"
    ? [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(" ")
    : (digits.slice(0, longest(digits)).match(/.{1,4}/g) ?? []).join(" ");

const groupExpiry = (digits: string) => {
  const d = /^[2-9]/.test(digits) ? `0${digits}` : digits;
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2, 4)}` : d;
};

/** Reformats while typing and keeps the caret next to the digit it was next to. */
const typeDigits = (e: ChangeEvent<HTMLInputElement>, format: (digits: string) => string) => {
  const el = e.target;
  const before = el.value.slice(0, el.selectionStart ?? el.value.length).replace(/\D/g, "").length;
  const atEnd = (el.selectionStart ?? 0) >= el.value.length;
  const next = format(el.value.replace(/\D/g, ""));
  if (!atEnd) {
    let caret = 0;
    for (let seen = 0; caret < next.length && seen < before; caret++) if (/\d/.test(next[caret]!)) seen++;
    requestAnimationFrame(() => el.setSelectionRange(caret, caret));
  }
  return next;
};

const BrandMark = ({ brand, className }: { brand: CardBrand; className?: string }) => (
  <svg viewBox="0 0 48 32" aria-hidden="true" className={cn("h-8 w-12 shrink-0 rounded-[6px] bg-sunken text-fg", className)} fill="none">
    {brand === "mastercard" ? (
      <TwoCircles />
    ) : brand === "unknown" ? (
      <g stroke="currentColor" strokeWidth="2.4"><rect x="11" y="8" width="26" height="16" rx="3" /><path d="M11 13.5h26" strokeWidth="3.5" /></g>
    ) : (
      <text x="24" y="20.5" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="800" fontFamily="var(--font-display)">{{ visa: "VISA", amex: "AMEX", discover: "DISC" }[brand]}</text>
    )}
  </svg>
);

/* ---- CardForm ---------------------------------------------------------------- */

export interface CardDetails {
  number: string;
  /** Two digits. */
  month: string;
  /** Four digits. */
  year: string;
  code: string;
  name: string;
}

export interface CardFormLabels {
  number: string;
  expiry: string;
  expiryHint: string;
  code: string;
  codeHint: (digits: number) => string;
  name: string;
  submit: string;
  saving: string;
  numberError: string;
  expiryError: string;
  expiredError: string;
  codeError: (digits: number) => string;
  nameError: string;
  failed: string;
}

const cardEnglish: CardFormLabels = {
  number: "Card number",
  expiry: "Expiry date",
  expiryHint: "Month and year, like 04/29",
  code: "Security code",
  codeHint: (n) => (n === 4 ? "4 digits on the front" : "3 digits on the back"),
  name: "Name on card",
  submit: "Save card",
  saving: "Saving…",
  numberError: "Check the card number. A digit looks wrong or missing.",
  expiryError: "Enter the month and year, like 04/29.",
  expiredError: "This card has expired. Use another one.",
  codeError: (n) => `Enter the ${n} digits.`,
  nameError: "Enter the name as it's printed on the card.",
  failed: "The card wasn't saved. Try again.",
};

export interface CardFormProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  /** Hand the details to your payment provider. Return a message if it was declined. */
  onSave: (card: CardDetails) => Promise<string | void> | string | void;
  /** What's typed so far, after every change. For drawing it, not for keeping it. */
  onDraft?: (draft: CardDraft) => void;
  labels?: Partial<CardFormLabels>;
}

/** The fields as they stand: formatted, unfinished and unchecked. */
export interface CardDraft {
  number: string;
  expiry: string;
  code: string;
  name: string;
}

/**
 * CardForm — card number, expiry, security code and name, checked before anything is sent.
 * In a live shop, pass the details straight to your payment provider and never to your own server or logs.
 */
export const CardForm = ({ onSave, onDraft, labels, className, ...props }: CardFormProps) => {
  const l = { ...cardEnglish, ...labels };
  const [v, setV] = useState<CardDraft>({ number: "", expiry: "", code: "", name: "" });
  const [wrong, setWrong] = useState<Partial<Record<keyof typeof v, string>>>({});
  const { busy, error, setError, save } = useSave(l.failed);
  const form = useRef<HTMLFormElement>(null);
  const brand = cardBrand(v.number), digits = brand === "amex" ? 4 : 3;
  // after the fields settle, so a browser filling in all of them at once is seen whole
  useEffect(() => { onDraft?.(v); }, [v, onDraft]);

  const problem = (key: keyof typeof v): string | undefined => {
    if (key === "number") return isCardNumber(v.number) ? undefined : l.numberError;
    if (key === "code") return v.code.length === digits ? undefined : l.codeError(digits);
    if (key === "name") return v.name.trim() ? undefined : l.nameError;
    const [m, y] = v.expiry.split("/").map(Number);
    if (!m || m > 12 || v.expiry.length !== 5) return l.expiryError;
    const now = new Date();
    return new Date(2000 + y!, m, 1) <= now ? l.expiredError : undefined;
  };
  const set = (key: keyof typeof v, value: string) => {
    setV((old) => ({ ...old, [key]: value }));
    setWrong((old) => ({ ...old, [key]: undefined }));
    setError("");
  };
  // an empty field isn't wrong yet when someone tabs through it
  const leave = (key: keyof typeof v) => () => v[key] && setWrong((old) => ({ ...old, [key]: problem(key) }));

  return (
    <form
      ref={form}
      noValidate
      data-slot="card-form"
      className={cn("@container flex w-full max-w-md flex-col gap-4 text-fg", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        const found = { number: problem("number"), expiry: problem("expiry"), code: problem("code"), name: problem("name") };
        setWrong(found);
        const first = (Object.keys(found) as (keyof typeof found)[]).find((k) => found[k]);
        if (first) return form.current?.querySelector<HTMLInputElement>(`[data-part="${first}"]`)?.focus();
        const [month, year] = v.expiry.split("/");
        await save(() => onSave({ number: v.number.replace(/\s/g, ""), month: month!, year: `20${year}`, code: v.code, name: v.name.trim() }));
      }}
      {...props}
    >
      <Field label={l.number} error={wrong.number} required>
        <NumberInput brand={brand} value={v.number} onChange={(e) => set("number", typeDigits(e, groupCard))} onBlur={leave("number")} />
      </Field>
      <div className="grid gap-4 @sm:grid-cols-2">
        <Field label={l.expiry} hint={wrong.expiry ? undefined : l.expiryHint} error={wrong.expiry} required>
          <Input data-part="expiry" dir="ltr" inputMode="numeric" autoComplete="cc-exp" value={v.expiry} onChange={(e) => set("expiry", typeDigits(e, groupExpiry))} onBlur={leave("expiry")} className="tabular-nums" />
        </Field>
        <Field label={l.code} hint={wrong.code ? undefined : l.codeHint(digits)} error={wrong.code} required>
          <Input data-part="code" dir="ltr" inputMode="numeric" autoComplete="cc-csc" value={v.code} onChange={(e) => set("code", e.target.value.replace(/\D/g, "").slice(0, digits))} onBlur={leave("code")} className="tabular-nums" />
        </Field>
      </div>
      <Field label={l.name} error={wrong.name} required>
        <Input data-part="name" autoComplete="cc-name" value={v.name} onChange={(e) => set("name", e.target.value)} onBlur={leave("name")} />
      </Field>
      <Problem>{error}</Problem>
      <Button type="submit" size="lg" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.saving : l.submit}</Button>
    </form>
  );
};

const NumberInput = ({ brand, ...props }: ComponentProps<typeof Input> & { brand: CardBrand }) => (
  <div className="relative" dir="ltr">
    <Input data-part="number" inputMode="numeric" autoComplete="cc-number" className="pe-16 tabular-nums" {...props} />
    <BrandMark brand={brand} className="pointer-events-none absolute inset-y-0 end-2 my-auto h-7 w-[2.6rem]" />
    <span className="sr-only" aria-live="polite">{brand === "unknown" ? "" : brandNames[brand]}</span>
  </div>
);

/* ---- PaymentMethods ---------------------------------------------------------- */

export interface PaymentMethod {
  id: string;
  /** A card network, or any other way to pay with its own `name`. */
  brand?: CardBrand;
  /** Shown instead of the network, e.g. "SEPA debit". */
  name?: string;
  last4?: string;
  /** "2027-04". Leave it out for bank accounts. */
  expires?: string;
}

export interface PaymentMethodsLabels {
  list: string;
  ending: (name: string, last4: string) => string;
  expires: (date: string) => string;
  expired: (date: string) => string;
  soon: string;
  default: string;
  remove: string;
  removeName: (name: string) => string;
  confirmTitle: (name: string) => string;
  confirmBody: string;
  cancel: string;
  add: string;
  empty: string;
  failed: string;
}

const methodsEnglish: PaymentMethodsLabels = {
  list: "Pay with",
  ending: (name, last4) => `${name} ending ${last4}`,
  expires: (d) => `Expires ${d}`,
  expired: (d) => `Expired ${d}`,
  soon: "Expires soon",
  default: "Default",
  remove: "Remove",
  removeName: (name) => `Remove ${name}`,
  confirmTitle: (name) => `Remove ${name}?`,
  confirmBody: "We won't charge it again. You can add it back any time.",
  cancel: "Keep it",
  add: "Add a payment method",
  empty: "No payment method yet.",
  failed: "That didn't work. Try again.",
};

export interface PaymentMethodsProps extends Omit<ComponentProps<"div">, "onChange"> {
  methods: PaymentMethod[];
  defaultId?: string;
  /** Make this the one to charge. Return a message if it didn't work. */
  onDefault?: (id: string) => Promise<string | void> | string | void;
  /** The default one can't be removed while there are others. */
  onRemove?: (id: string) => Promise<string | void> | string | void;
  onAdd?: () => void;
  labels?: Partial<PaymentMethodsLabels>;
  locale?: string;
}

/** PaymentMethods — saved cards and accounts, which one gets charged, and which one is about to expire. */
export const PaymentMethods = ({ methods, defaultId, onDefault, onRemove, onAdd, labels, locale: localeProp, className, ...props }: PaymentMethodsProps) => {
  const l = { ...methodsEnglish, ...labels };
  const locale = useLocale(localeProp);
  const id = useId();
  const [asking, setAsking] = useState<PaymentMethod | null>(null);
  const { busy, error, save } = useSave(l.failed);
  const title = (m: PaymentMethod) => {
    const name = m.name ?? brandNames[m.brand ?? "unknown"];
    return m.last4 ? l.ending(name, m.last4) : name;
  };
  const expiry = (m: PaymentMethod) => {
    if (!m.expires) return null;
    const [y, mo] = m.expires.split("-").map(Number), now = new Date();
    const left = (y! - now.getFullYear()) * 12 + (mo! - 1 - now.getMonth());
    const text = new Intl.DateTimeFormat(locale, { month: "2-digit", year: "numeric" }).format(new Date(y!, mo! - 1, 1));
    return { text: left < 0 ? l.expired(text) : l.expires(text), state: left < 0 ? "expired" : left < 2 ? "soon" : "fine" };
  };
  return (
    <div data-slot="payment-methods" className={cn("flex w-full max-w-lg flex-col gap-4", className)} {...props}>
      {methods.length ? (
        <RadioGroup aria-label={l.list} value={defaultId ?? ""} onValueChange={(v) => void save(() => onDefault?.(v))} className={cn(panel, "gap-0 px-5 py-1")}>
          {methods.map((m) => {
            const when = expiry(m), chosen = m.id === defaultId;
            return (
              <div key={m.id} className="flex flex-wrap items-center gap-x-3.5 gap-y-1 border-b-2 border-dashed border-line py-4 last:border-0">
                <RadioGroupItem value={m.id} id={`${id}-${m.id}`} disabled={!onDefault || when?.state === "expired"} aria-describedby={when ? `${id}-${m.id}-w` : undefined} />
                <label htmlFor={`${id}-${m.id}`} className="flex min-w-[min(12.5rem,70%)] flex-1 items-center gap-3.5 wrap-anywhere">
                  <BrandMark brand={m.brand ?? "unknown"} className="max-[22rem]:hidden" />
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold leading-snug">{title(m)}</span>
                    {when ? <span id={`${id}-${m.id}-w`} className={cn("text-sm", when.state === "expired" ? "font-semibold text-danger" : "text-fg-muted")}>{when.text}{when.state === "soon" ? <span className="font-semibold text-fg"> · {l.soon}</span> : null}</span> : null}
                  </span>
                </label>
                {chosen ? <Badge variant="mint" className="ms-auto">{l.default}</Badge> : null}
                {onRemove && (!chosen || methods.length === 1) ? <Button size="sm" variant="ghost" className="-me-2 ms-auto" aria-label={l.removeName(title(m))} onClick={() => setAsking(m)}>{l.remove}</Button> : null}
              </div>
            );
          })}
        </RadioGroup>
      ) : (
        <p className={cn(panel, "m-0 px-5 py-6 text-fg-muted")}>{l.empty}</p>
      )}
      <Problem>{error}</Problem>
      {onAdd ? <Button variant="paper" className="self-start" onClick={onAdd}>{l.add}</Button> : null}
      <AlertDialog open={asking !== null} onOpenChange={(open) => !open && setAsking(null)}>
        {asking ? (
          <AlertDialogContent>
            <AlertDialogTitle>{l.confirmTitle(title(asking))}</AlertDialogTitle>
            <AlertDialogDescription>{l.confirmBody}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
              <AlertDialogAction disabled={busy} onClick={() => void save(() => onRemove?.(asking.id))}>{l.remove}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
    </div>
  );
};

/* ---- PlanUsage --------------------------------------------------------------- */

export interface UsageMeter {
  id: string;
  label: string;
  used: number;
  /** Leave it out for "no limit". */
  limit?: number;
  /** e.g. "GB". */
  unit?: string;
}

export interface PlanUsageLabels {
  of: (used: string, limit: string) => string;
  unlimited: (used: string) => string;
  left: (amount: string) => string;
  near: string;
  full: string;
  over: (amount: string) => string;
  resets: (date: string) => string;
}

const usageEnglish: PlanUsageLabels = {
  of: (used, limit) => `${used} of ${limit}`,
  unlimited: (used) => `${used}, no limit`,
  left: (a) => `${a} left`,
  near: "Almost full",
  full: "Limit reached",
  over: (a) => `${a} over the limit`,
  resets: (d) => `Starts again on ${d}`,
};

export interface PlanUsageProps extends Omit<ComponentProps<"section">, "title"> {
  /** The plan's name, e.g. "Studio plan". */
  title: string;
  meters: UsageMeter[];
  resets?: Date | string | number;
  /** From this share on, a meter says it's almost full. */
  warnAt?: number;
  /** Usually a button to a bigger plan. */
  action?: ReactNode;
  labels?: Partial<PlanUsageLabels>;
  locale?: string;
}

/** PlanUsage — how much of each limit is used, said in words before it runs out. */
export const PlanUsage = ({ title, meters, resets, warnAt = 0.8, action, labels, locale: localeProp, className, ...props }: PlanUsageProps) => {
  const l = { ...usageEnglish, ...labels };
  const locale = useLocale(localeProp);
  const id = useId();
  const num = (n: number, unit?: string) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n) + (unit ? ` ${unit}` : "");
  return (
    <section data-slot="plan-usage" aria-labelledby={`${id}-t`} className={cn(panel, "@container flex w-full max-w-xl flex-col gap-6 p-6", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 id={`${id}-t`} className="m-0 font-display text-xl font-extrabold tracking-[-0.02em]">{title}</h3>
          {resets ? <p className="m-0 text-sm text-fg-muted">{l.resets(new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(new Date(resets)))}</p> : null}
        </div>
        {action}
      </div>
      <ul className="m-0 flex list-none flex-col gap-5 p-0">
        {meters.map((m) => {
          const share = m.limit === undefined ? 0 : m.limit > 0 ? m.used / m.limit : 1;
          const state = m.limit === undefined ? "free" : share > 1 ? "over" : share === 1 ? "full" : share >= warnAt ? "near" : "fine";
          const amount = m.limit === undefined ? l.unlimited(num(m.used, m.unit)) : l.of(num(m.used), num(m.limit, m.unit));
          const note = { free: "", fine: m.limit === undefined ? "" : l.left(num(m.limit - m.used, m.unit)), near: l.near, full: l.full, over: l.over(num(m.used - (m.limit ?? 0), m.unit)) }[state];
          return (
            <li key={m.id} data-state={state} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span id={`${id}-${m.id}`} className="font-semibold min-w-0 wrap-anywhere">{m.label}</span>
                <span className="tabular-nums text-fg-muted min-w-0 wrap-anywhere">{amount}</span>
              </div>
              {m.limit === undefined ? null : (
                <div role="meter" aria-labelledby={`${id}-${m.id}`} aria-valuemin={0} aria-valuemax={m.limit} aria-valuenow={Math.min(m.used, m.limit)} aria-valuetext={`${amount}. ${note}`} className="h-3 overflow-hidden rounded-full bg-sunken">
                  <div className={cn("h-full rounded-full transition-[width] duration-500 ease-settle motion-reduce:transition-none", state === "over" || state === "full" ? "bg-danger" : state === "near" ? "bg-accent" : "bg-primary")} style={{ width: `${Math.min(100, share * 100)}%` }} />
                </div>
              )}
              {note ? <span className={cn("text-sm", state === "over" || state === "full" ? "font-semibold text-danger" : state === "near" ? "font-semibold min-w-0 wrap-anywhere" : "text-fg-muted")}>{note}</span> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/* ---- AddressForm ------------------------------------------------------------- */

export interface Address {
  country: string;
  name: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postcode: string;
}

export interface AddressFormLabels {
  country: string;
  name: string;
  line1: string;
  line2: string;
  optional: string;
  city: string;
  /** What each country calls its region and postcode. */
  region: Record<string, string>;
  postcode: Record<string, string>;
  submit: string;
  saving: string;
  missing: (field: string) => string;
  postcodeError: (field: string, example: string) => string;
  failed: string;
}

const addressEnglish: AddressFormLabels = {
  country: "Country",
  name: "Full name",
  line1: "Street and number",
  line2: "Flat, floor or company",
  optional: "optional",
  city: "Town or city",
  region: { US: "State", CA: "Province", AU: "State", IT: "Province", ES: "Province", IN: "State", BR: "State", JP: "Prefecture" },
  postcode: { default: "Postcode", US: "ZIP code", CA: "Postal code", IN: "PIN code", BR: "CEP", IE: "Eircode" },
  submit: "Save address",
  saving: "Saving…",
  missing: (f) => `${f} is missing.`,
  postcodeError: (f, example) => `Check the ${f}. It should look like ${example}.`,
  failed: "The address wasn't saved. Try again.",
};

/** Countries whose postcode shape is known: an example, the pattern, and whether the code goes before the city. */
const shapes: Record<string, { example: string; pattern: RegExp; first?: boolean }> = {
  AM: { example: "0010", pattern: /^\d{4}$/, first: true },
  AT: { example: "1010", pattern: /^\d{4}$/, first: true },
  AU: { example: "2000", pattern: /^\d{4}$/ },
  BE: { example: "1000", pattern: /^\d{4}$/, first: true },
  BR: { example: "01310-100", pattern: /^\d{5}-?\d{3}$/ },
  CA: { example: "K1A 0B1", pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i },
  CH: { example: "8001", pattern: /^\d{4}$/, first: true },
  DE: { example: "10115", pattern: /^\d{5}$/, first: true },
  DK: { example: "1050", pattern: /^\d{4}$/, first: true },
  ES: { example: "28013", pattern: /^\d{5}$/, first: true },
  FI: { example: "00100", pattern: /^\d{5}$/, first: true },
  FR: { example: "75001", pattern: /^\d{5}$/, first: true },
  GB: { example: "SW1A 1AA", pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i },
  IE: { example: "D02 AF30", pattern: /^[A-Z]\d[\dW] ?[A-Z\d]{4}$/i },
  IN: { example: "110001", pattern: /^\d{6}$/ },
  IT: { example: "00118", pattern: /^\d{5}$/, first: true },
  JP: { example: "100-0001", pattern: /^\d{3}-?\d{4}$/, first: true },
  NL: { example: "1012 AB", pattern: /^\d{4} ?[A-Z]{2}$/i, first: true },
  NO: { example: "0150", pattern: /^\d{4}$/, first: true },
  PL: { example: "00-001", pattern: /^\d{2}-\d{3}$/, first: true },
  PT: { example: "1100-148", pattern: /^\d{4}-\d{3}$/, first: true },
  SE: { example: "111 29", pattern: /^\d{3} ?\d{2}$/, first: true },
  US: { example: "10001", pattern: /^\d{5}(-\d{4})?$/ },
};

/** The countries AddressForm knows the postcode of. */
export const addressCountries = Object.keys(shapes);

export interface AddressFormProps extends Omit<ComponentProps<"form">, "onSubmit" | "defaultValue"> {
  defaultValue?: Partial<Address>;
  /** Two-letter codes. Others than the built-in ones work too, without a postcode check. */
  countries?: string[];
  /** Return a message if it didn't work. */
  onSave: (address: Address) => Promise<string | void> | string | void;
  /** Tells the browser which saved address to fill in. */
  kind?: "shipping" | "billing";
  labels?: Partial<AddressFormLabels>;
  locale?: string;
}

/** AddressForm — changes its fields, their names and their order with the country. */
export const AddressForm = ({ defaultValue, countries = addressCountries, onSave, kind = "shipping", labels, locale: localeProp, className, ...props }: AddressFormProps) => {
  const l = { ...addressEnglish, ...labels };
  const locale = useLocale(localeProp);
  const [v, setV] = useState<Address>({ country: countries[0] ?? "US", name: "", line1: "", line2: "", city: "", region: "", postcode: "", ...defaultValue });
  const [wrong, setWrong] = useState<Partial<Record<keyof Address, string>>>({});
  const { busy, error, setError, save } = useSave(l.failed);
  const form = useRef<HTMLFormElement>(null);
  const shape = shapes[v.country], regionName = l.region[v.country], codeName = l.postcode[v.country] ?? l.postcode.default ?? "Postcode";
  const options = useMemo(() => {
    const names = new Intl.DisplayNames(locale, { type: "region" });
    return countries.map((c) => ({ code: c, name: names.of(c) ?? c })).sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [countries, locale]);

  const names: Partial<Record<keyof Address, string>> = { name: l.name, line1: l.line1, city: l.city, ...(regionName ? { region: regionName } : {}), ...(shape ? { postcode: codeName } : {}) };
  const problem = (key: keyof Address) => {
    const value = v[key].trim();
    if (names[key] && !value) return l.missing(names[key]);
    if (key === "postcode" && shape && !shape.pattern.test(value)) return l.postcodeError(codeName, shape.example);
    return undefined;
  };
  const field = (key: Exclude<keyof Address, "country">, label: string, autoComplete: string, extra?: string) => (
    <Field key={key} label={label} error={wrong[key]} required={Boolean(names[key])} className={extra}>
      <Input
        data-part={key}
        autoComplete={`${kind} ${autoComplete}`}
        autoCapitalize={key === "postcode" ? "characters" : undefined}
        value={v[key]}
        onChange={(e) => { setV({ ...v, [key]: e.target.value }); setWrong({ ...wrong, [key]: undefined }); setError(""); }}
        onBlur={() => v[key] && setWrong((w) => ({ ...w, [key]: problem(key) }))}
      />
    </Field>
  );
  const city = field("city", l.city, "address-level2"), code = field("postcode", codeName, "postal-code");
  return (
    <form
      ref={form}
      noValidate
      data-slot="address-form"
      className={cn("@container flex w-full max-w-lg flex-col gap-4 text-fg", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        const order = ["name", "line1", ...(shape?.first ? ["postcode", "city"] : ["city", "region", "postcode"]), "region"] as (keyof Address)[];
        const found = Object.fromEntries(order.map((k) => [k, problem(k)]));
        setWrong(found);
        const first = order.find((k) => found[k]);
        if (first) return form.current?.querySelector<HTMLInputElement>(`[data-part="${first}"]`)?.focus();
        const trimmed = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()])) as unknown as Address;
        await save(() => onSave({ ...trimmed, region: regionName ? trimmed.region : "", postcode: trimmed.postcode.toUpperCase() }));
      }}
      {...props}
    >
      <Field label={l.country} required>
        <NativeSelect autoComplete={`${kind} country`} value={v.country} onChange={(e) => { setV({ ...v, country: e.target.value }); setWrong({}); }}>
          {options.map((o) => <option key={o.code} value={o.code}>{o.name}</option>)}
        </NativeSelect>
      </Field>
      {field("name", l.name, "name")}
      {field("line1", l.line1, "address-line1")}
      {field("line2", `${l.line2} (${l.optional})`, "address-line2")}
      <div className={cn("grid gap-4", shape?.first ? "@sm:grid-cols-[1fr_1.8fr]" : regionName ? "@sm:grid-cols-[1.6fr_1.1fr_1fr]" : "@sm:grid-cols-[1.8fr_1fr]")}>
        {shape?.first ? [code, city] : [city, regionName ? field("region", regionName, "address-level1") : null, code]}
      </div>
      {shape?.first && regionName ? field("region", regionName, "address-level1") : null}
      <Problem>{error}</Problem>
      <Button type="submit" size="lg" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.saving : l.submit}</Button>
    </form>
  );
};
