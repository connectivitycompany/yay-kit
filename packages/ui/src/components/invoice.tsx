"use client";

import { Fragment, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useScrolls } from "../lib/use-scrolls";
import { useLocale } from "./i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

/* ==========================================================================
   Types + maths (pure, exported, tested)
   ========================================================================== */

export interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  /** Price for one, in the invoice currency. */
  unitPrice: number;
  /** Tax rate in percent, e.g. 20. */
  taxRate?: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  /** Tax grouped by rate, for the summary. */
  taxByRate: { rate: number; amount: number }[];
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Subtotal, discount (applied before tax, spread over every line), tax per rate and total. */
export const invoiceTotals = (lines: InvoiceLine[], discountPercent = 0): InvoiceTotals => {
  const subtotal = r2(lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0));
  const k = 1 - Math.min(100, Math.max(0, discountPercent)) / 100;
  const byRate = new Map<number, number>();
  for (const l of lines) {
    const rate = l.taxRate ?? 0;
    if (!rate) continue;
    byRate.set(rate, (byRate.get(rate) ?? 0) + l.quantity * l.unitPrice * k * (rate / 100));
  }
  const taxByRate = [...byRate].map(([rate, amount]) => ({ rate, amount: r2(amount) })).sort((a, b) => a.rate - b.rate);
  const tax = r2(taxByRate.reduce((s, t) => s + t.amount, 0));
  const discount = r2(subtotal * (1 - k));
  return { subtotal, discount, tax, total: r2(subtotal - discount + tax), taxByRate };
};

/* ==========================================================================
   InvoiceView — the document people receive
   ========================================================================== */

export type InvoiceStatus = "draft" | "sent" | "viewed" | "paid" | "overdue" | "failed" | "refunded" | "void";

const statusStyle: Record<InvoiceStatus, { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "border-line text-fg-muted" },
  sent: { label: "Sent", cls: "border-chart-2 text-fg" },
  viewed: { label: "Viewed", cls: "border-chart-2 text-fg" },
  paid: { label: "Paid", cls: "border-success bg-success text-on-success" },
  overdue: { label: "Overdue", cls: "border-danger bg-danger text-on-danger" },
  failed: { label: "Payment failed", cls: "border-danger text-danger" },
  refunded: { label: "Refunded", cls: "border-line bg-sunken text-fg" },
  void: { label: "Void", cls: "border-line text-fg-muted line-through" },
};

/** A small status chip with a shape as well as a colour. */
export const InvoiceStatusBadge = ({ status, className }: { status: InvoiceStatus; className?: string }) => {
  const s = statusStyle[status];
  const icon = { paid: "✓", overdue: "!", failed: "✕", refunded: "↺", void: "–", draft: "○", sent: "→", viewed: "◉" }[status];
  return (
    <span data-slot="invoice-status" data-status={status} className={cn("inline-flex items-center gap-1.5 max-w-full shrink-0 wrap-anywhere in-[table]:wrap-break-word rounded-[min(var(--yay-radius-pill),0.875rem)] border-2 px-2.5 py-0.5 text-xs font-bold", s.cls, className)}>
      <span aria-hidden="true">{icon}</span>
      {s.label}
    </span>
  );
};

export interface InvoiceParty {
  name: string;
  lines?: string[];
}

export interface InvoiceViewProps extends ComponentProps<"article"> {
  number: string;
  status?: InvoiceStatus;
  issued: Date;
  due: Date;
  from: InvoiceParty;
  to: InvoiceParty;
  lines: InvoiceLine[];
  discountPercent?: number;
  currency?: string;
  locale?: string;
  notes?: ReactNode;
  /** e.g. bank details or a "Pay online" link. */
  paymentInfo?: ReactNode;
  /** Your logo or mark. */
  logo?: ReactNode;
}

/**
 * InvoiceView — a clean, printable invoice: who, when, what, how much.
 * Line items are a real table with a caption; totals are a description
 * list. Prints on white with no shadows.
 */
export const InvoiceView = ({
  number,
  status,
  issued,
  due,
  from,
  to,
  lines,
  discountPercent = 0,
  currency = "USD",
  locale: localeProp,
  notes,
  paymentInfo,
  logo,
  className,
  ...props
}: InvoiceViewProps) => {
  const box = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(box);
  const locale = useLocale(localeProp);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const t = invoiceTotals(lines, discountPercent);
  return (
    <article
      aria-label={`Invoice ${number}`}
      data-slot="invoice"
      className={cn(
        "flex flex-col gap-8 rounded-card border-2 border-line bg-surface p-6 text-fg sm:p-10",
        "print:rounded-none print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex flex-col gap-3">
          {logo}
          <div>
            <h2 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Invoice</h2>
            <p className="m-0 font-mono text-sm text-fg-muted">{number}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 text-end">
          {status ? <InvoiceStatusBadge status={status} /> : null}
          <dl className="m-0 grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-sm">
            <dt className="text-fg-muted min-w-0 wrap-anywhere">Issued</dt>
            <dd className="m-0 tabular-nums">{date.format(issued)}</dd>
            <dt className="text-fg-muted min-w-0 wrap-anywhere">Due</dt>
            <dd className="m-0 font-semibold tabular-nums">{date.format(due)}</dd>
          </dl>
        </div>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        {[["From", from], ["Bill to", to]].map(([label, p]) => (
          <div key={label as string}>
            <p className="m-0 mb-1 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{label as string}</p>
            <p className="m-0 font-semibold">{(p as InvoiceParty).name}</p>
            {(p as InvoiceParty).lines?.map((l) => <p key={l} className="m-0 text-sm text-fg-muted">{l}</p>)}
          </div>
        ))}
      </div>

      <div ref={box} tabIndex={scrolls ? 0 : undefined} className="-mx-2 overflow-x-auto outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <caption className="sr-only">Items on invoice {number}</caption>
          <thead>
            <tr className="border-b-2 border-fg text-start">
              <th scope="col" className="px-2 py-2 text-start font-semibold">Item</th>
              <th scope="col" className="px-2 py-2 text-end font-semibold">Qty</th>
              <th scope="col" className="px-2 py-2 text-end font-semibold">Price</th>
              <th scope="col" className="px-2 py-2 text-end font-semibold">Tax</th>
              <th scope="col" className="px-2 py-2 text-end font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-b border-line">
                <td className="px-2 py-3">{l.description}</td>
                <td className="px-2 py-3 text-end tabular-nums">{l.quantity}</td>
                <td className="px-2 py-3 text-end tabular-nums">{money.format(l.unitPrice)}</td>
                <td className="px-2 py-3 text-end tabular-nums text-fg-muted">{l.taxRate ? `${l.taxRate}%` : "—"}</td>
                <td className="px-2 py-3 text-end font-semibold tabular-nums">{money.format(r2(l.quantity * l.unitPrice))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-8">
        <div className="flex max-w-sm flex-col gap-3 text-sm">
          {paymentInfo ? <div><p className="m-0 mb-1 font-semibold">How to pay</p><div className="text-fg-muted min-w-0 wrap-anywhere">{paymentInfo}</div></div> : null}
          {notes ? <div><p className="m-0 mb-1 font-semibold">Notes</p><div className="text-fg-muted min-w-0 wrap-anywhere">{notes}</div></div> : null}
        </div>
        <dl className="m-0 grid min-w-64 grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-sm">
          <dt className="text-fg-muted min-w-0 wrap-anywhere">Subtotal</dt>
          <dd className="m-0 text-end tabular-nums">{money.format(t.subtotal)}</dd>
          {t.discount ? (
            <>
              <dt className="text-fg-muted min-w-0 wrap-anywhere">Discount ({discountPercent}%)</dt>
              <dd className="m-0 text-end tabular-nums">−{money.format(t.discount)}</dd>
            </>
          ) : null}
          {t.taxByRate.map((x) => (
            <Fragment key={x.rate}>
              <dt className="text-fg-muted min-w-0 wrap-anywhere">Tax {x.rate}%</dt>
              <dd className="m-0 text-end tabular-nums">{money.format(x.amount)}</dd>
            </Fragment>
          ))}
          <dt className="border-t-2 border-fg pt-2 font-display text-lg font-extrabold">Total due</dt>
          <dd className="m-0 border-t-2 border-fg pt-2 text-end font-display text-lg font-extrabold tabular-nums">{money.format(t.total)}</dd>
        </dl>
      </div>
    </article>
  );
};

/* ==========================================================================
   LineItemsEditor — add, change and remove invoice lines
   ========================================================================== */

export interface LineItemsEditorProps extends Omit<ComponentProps<"div">, "onChange"> {
  lines: InvoiceLine[];
  onLinesChange: (lines: InvoiceLine[]) => void;
  currency?: string;
  locale?: string;
  /** Tax rates people can pick. */
  taxRates?: number[];
  /** Typical items to add in one click. */
  presets?: Omit<InvoiceLine, "id">[];
  /** Use the browser's own select for the tax rate. */
  native?: boolean;
}

const rateLabel = (rate: number) => (rate ? `${rate}%` : "None");

let lineSeq = 0;
const newId = () => `line-${Date.now().toString(36)}-${(lineSeq++).toString(36)}`;

/**
 * LineItemsEditor — the editable table of an invoice. Every cell is a real,
 * labelled input; adding a line moves focus to its description; removing
 * one is announced.
 */
export const LineItemsEditor = ({ lines, onLinesChange, currency = "USD", locale: localeProp, taxRates = [0, 10, 20], presets = [], native = false, className, ...props }: LineItemsEditorProps) => {
  const locale = useLocale(localeProp);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const [msg, setMsg] = useState("");
  const focusId = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusId.current) return;
    rootRef.current?.querySelector<HTMLInputElement>(`[data-line="${focusId.current}"]`)?.focus();
    focusId.current = null;
  });

  const set = (id: string, patch: Partial<InvoiceLine>) => onLinesChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const add = (base?: Omit<InvoiceLine, "id">) => {
    const id = newId();
    focusId.current = id;
    onLinesChange([...lines, { id, description: "", quantity: 1, unitPrice: 0, taxRate: taxRates[taxRates.length - 1] ?? 0, ...base }]);
    setMsg(base ? `Added ${base.description}` : "Added a line");
  };
  const remove = (l: InvoiceLine, i: number) => {
    onLinesChange(lines.filter((x) => x.id !== l.id));
    setMsg(`Removed ${l.description || `line ${i + 1}`}`);
  };
  const num = (v: string) => {
    const n = Number(v.replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  };
  const cell = "h-10 w-full min-w-0 rounded-[calc(8px*var(--yay-radius-scale,1))] border-2 border-line bg-surface px-2.5 text-sm text-fg outline-none hover:border-fg-muted/60 focus-visible:border-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

  return (
    <div ref={rootRef} data-slot="line-items-editor" className={cn("flex flex-col gap-3", className)} {...props}>
      <div className="hidden grid-cols-[minmax(0,1fr)_5rem_7rem_6rem_6.5rem_2.5rem] gap-2 px-1 text-xs font-semibold text-fg-muted sm:grid" aria-hidden="true">
        <span>Item</span><span className="text-end">Qty</span><span className="text-end">Price</span><span>Tax</span><span className="text-end">Amount</span><span />
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-0 sm:gap-2" aria-label="Invoice lines">
        {lines.map((l, i) => (
          <li key={l.id} className="grid grid-cols-2 gap-2 rounded-[calc(14px*var(--yay-radius-scale,1))] border-2 border-line p-3 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_6rem_6.5rem_2.5rem] sm:items-center sm:border-0 sm:p-1">
            <label className="col-span-2 sm:col-span-1">
              <span className="mb-1 block text-xs font-semibold text-fg-muted sm:hidden">Item</span>
              <input data-line={l.id} aria-label={`Line ${i + 1} description`} className={cell} value={l.description} placeholder="What you did or sold" onChange={(e) => set(l.id, { description: e.target.value })} />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-fg-muted sm:hidden">Qty</span>
              <input aria-label={`Line ${i + 1} quantity`} inputMode="decimal" className={cn(cell, "text-end tabular-nums")} value={l.quantity} onChange={(e) => set(l.id, { quantity: num(e.target.value) })} />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-fg-muted sm:hidden">Price</span>
              <input aria-label={`Line ${i + 1} price`} inputMode="decimal" className={cn(cell, "text-end tabular-nums")} value={l.unitPrice} onChange={(e) => set(l.id, { unitPrice: num(e.target.value) })} />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-fg-muted sm:hidden">Tax</span>
              {native ? (
                <select aria-label={`Line ${i + 1} tax`} className={cell} value={l.taxRate ?? 0} onChange={(e) => set(l.id, { taxRate: Number(e.target.value) })}>
                  {taxRates.map((r) => <option key={r} value={r}>{rateLabel(r)}</option>)}
                </select>
              ) : (
                <Select value={String(l.taxRate ?? 0)} onValueChange={(v) => set(l.id, { taxRate: Number(v) })}>
                  <SelectTrigger
                    aria-label={`Line ${i + 1} tax`}
                    className="h-10 rounded-[calc(8px*var(--yay-radius-scale,1))] ps-2.5 pe-1 text-sm shadow-none [&>span:last-child]:size-7 [&>span:last-child]:rounded-[7px]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {taxRates.map((r) => <SelectItem key={r} value={String(r)}>{rateLabel(r)}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </label>
            <span className="self-end pb-2 text-end font-semibold tabular-nums sm:self-center sm:pb-0">
              {money.format(r2(l.quantity * l.unitPrice))}
            </span>
            <button
              type="button"
              aria-label={`Remove ${l.description || `line ${i + 1}`}`}
              onClick={() => remove(l, i)}
              className="grid size-10 place-items-center self-end justify-self-end rounded-full text-fg-muted outline-none hover:bg-sunken hover:text-danger focus-visible:outline-2 focus-visible:outline-focus sm:self-center"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => add()} className="inline-flex min-h-9 items-center gap-1.5 rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 border-dashed border-line px-3.5 text-sm font-semibold outline-none hover:border-fg-muted/60 focus-visible:outline-2 focus-visible:outline-focus py-1 max-w-full wrap-anywhere">
          + Add a line
        </button>
        {presets.map((p) => (
          <button key={p.description} type="button" onClick={() => add(p)} className="inline-flex min-h-9 items-center rounded-[min(var(--yay-radius-pill),1.375rem)] bg-sunken px-3.5 text-sm font-semibold outline-none hover:bg-line focus-visible:outline-2 focus-visible:outline-focus py-1 max-w-full wrap-anywhere">
            + {p.description}
          </button>
        ))}
      </div>
      <span role="status" className="sr-only">{msg}</span>
    </div>
  );
};
