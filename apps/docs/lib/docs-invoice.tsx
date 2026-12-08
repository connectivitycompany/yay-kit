"use client";

import { useState } from "react";
import { Card, InvoiceStatusBadge, InvoiceView, LineItemsEditor, invoiceTotals, type InvoiceLine, type InvoiceStatus } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const lines: InvoiceLine[] = [
  { id: "a", description: "Sticker design (hours)", quantity: 3, unitPrice: 40, taxRate: 20 },
  { id: "b", description: "Holo print run — 500", quantity: 1, unitPrice: 85.5, taxRate: 20 },
  { id: "c", description: "Delivery", quantity: 1, unitPrice: 6, taxRate: 0 },
];

const EditorDemo = () => {
  const [ls, setLs] = useState(lines);
  const t = invoiceTotals(ls);
  return (
    <Card className="w-full gap-4 p-5">
      <LineItemsEditor lines={ls} onLinesChange={setLs} locale="en-US" presets={[{ description: "Rush fee", quantity: 1, unitPrice: 15, taxRate: 20 }]} />
      <p className="m-0 text-end font-display text-lg font-extrabold tabular-nums">Total {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(t.total)}</p>
    </Card>
  );
};

const statuses: InvoiceStatus[] = ["draft", "sent", "viewed", "paid", "overdue", "failed", "refunded", "void"];

export const invoiceDocs: Record<string, ComponentDoc> = {
  "invoice-view": {
    importLine: `import { InvoiceView, InvoiceStatusBadge } from "@yaykit/ui";`,
    sections: [
      {
        id: "invoice",
        title: "An invoice",
        description: "Prints cleanly on white — try your browser's print preview.",
        code: `<InvoiceView
  number="INV-0042" status="overdue"
  issued={new Date()} due={dueDate}
  from={{ name: "Lemon Stickers", lines: ["Yerevan"] }}
  to={{ name: "Café Lavash" }}
  lines={lines} discountPercent={10}
/>`,
        render: () => (
          <InvoiceView
            className="w-full"
            number="INV-0042"
            status="overdue"
            issued={new Date(2026, 10, 1)}
            due={new Date(2026, 10, 15)}
            from={{ name: "Lemon Stickers", lines: ["21 Teryan St, Yerevan"] }}
            to={{ name: "Café Lavash", lines: ["4 Pushkin St, Yerevan"] }}
            lines={lines}
            discountPercent={10}
            locale="en-US"
            notes="Thank you for your business!"
            paymentInfo="Bank transfer to AM00 0000 0000 0000, or pay online with the link in your email."
          />
        ),
        align: "start",
      },
      {
        id: "statuses",
        title: "Every state an invoice can be in",
        description: "Each has its own symbol as well as its colour.",
        code: `<InvoiceStatusBadge status="failed" />`,
        render: () => <div className="flex flex-wrap gap-2">{statuses.map((s) => <InvoiceStatusBadge key={s} status={s} />)}</div>,
      },
    ],
    a11y: [
      "An article named “Invoice INV-0042”; items are a real table with a caption and column headers.",
      "Totals are a description list, so each label is read with its amount.",
      "Statuses use a symbol and a word, never colour alone. Print styles drop shadows and backgrounds.",
    ],
    props: [
      { name: "number / status / issued / due", type: "string / InvoiceStatus / Date / Date", description: "The basics." },
      { name: "from / to", type: "{ name; lines? }", description: "Your business and the client." },
      { name: "lines", type: "{ id; description; quantity; unitPrice; taxRate? }[]", description: "What's being charged." },
      { name: "discountPercent", type: "number", description: "Applied before tax." },
      { name: "notes / paymentInfo / logo", type: "ReactNode", description: "Extras." },
      { name: "invoiceTotals()", type: "function", description: "Subtotal, discount, tax by rate and total — for your server too." },
    ],
  },
  "line-items-editor": {
    importLine: `import { LineItemsEditor, invoiceTotals } from "@yaykit/ui";`,
    sections: [{ id: "edit", title: "Edit the lines", description: "Change any cell; add a blank line or a preset; remove with ✕.", code: `<LineItemsEditor lines={lines} onLinesChange={setLines} presets={[{ description: "Rush fee", quantity: 1, unitPrice: 15 }]} />`, render: () => <EditorDemo />, align: "start" }],
    a11y: ["Every cell is a labelled input (“Line 2 price”).", "Adding a line moves focus to its description; adding or removing is announced.", "On phones each line becomes a small card with visible labels."],
    props: [
      { name: "lines / onLinesChange", type: "InvoiceLine[]", description: "Controlled list." },
      { name: "taxRates", type: "number[]", default: "[0, 10, 20]", description: "Rates people can pick." },
      { name: "native", type: "boolean", default: "false", description: "Use the browser's own select for the tax rate." },
      { name: "presets", type: "Omit<InvoiceLine, \"id\">[]", description: "One-click common items." },
      { name: "currency / locale", type: "string", description: "Formatting." },
    ],
  },
};
