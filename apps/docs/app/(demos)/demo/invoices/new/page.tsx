"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, ClientOnly, Field, InvoiceView, Input, LineItemsEditor, NativeSelect, Skeleton, Textarea, invoiceTotals, toast, type InvoiceLine } from "@yaykit/ui";
import { BASE, business, currency, money } from "../_lib/config";
import { clients, loadInvoices, nextNumber, saveInvoices, type Invoice } from "../_lib/store";
import { PageHead } from "../_lib/shell";

const iso = (d: Date) => d.toISOString().slice(0, 10);

const Editor = () => {
  const router = useRouter();
  const [clientId, setClientId] = useState(clients[0]!.id);
  const [issued, setIssued] = useState(() => iso(new Date()));
  const [due, setDue] = useState(() => iso(new Date(Date.now() + 14 * 864e5)));
  const [lines, setLines] = useState<InvoiceLine[]>([{ id: "l1", description: "Sticker design", quantity: 1, unitPrice: 40, taxRate: 20 }]);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Thank you for your business!");
  const [number] = useState(() => nextNumber(loadInvoices()));
  const client = clients.find((c) => c.id === clientId)!;
  const total = invoiceTotals(lines, discount).total;

  const save = (send: boolean) => {
    if (!lines.length || lines.some((l) => !l.description.trim())) {
      toast.danger("Every line needs a description.");
      return;
    }
    const inv: Invoice = {
      id: `i${Date.now()}`,
      number,
      clientId,
      status: send ? "sent" : "draft",
      issued: new Date(issued).toISOString(),
      due: new Date(due).toISOString(),
      lines,
      discountPercent: discount,
      notes,
      history: send ? [{ at: new Date().toISOString(), text: `Sent to ${client.email}` }] : [],
    };
    saveInvoices([...loadInvoices(), inv]);
    toast.success(send ? `${number} sent to ${client.name}` : `${number} saved as a draft`);
    router.push(`${BASE}/${inv.id}`);
  };

  return (
    <>
      <PageHead title={`New invoice ${number}`} lead={`Total so far: ${money.format(total)}`}>
        <Button variant="paper" onClick={() => save(false)}>Save draft</Button>
        <Button onClick={() => save(true)}>Send to {client.name}</Button>
      </PageHead>
      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
        <Card className="gap-5 p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Client">
              <NativeSelect value={clientId} onChange={(e) => setClientId(e.target.value)}>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </NativeSelect>
            </Field>
            <Field label="Issued"><Input type="date" value={issued} onChange={(e) => setIssued(e.target.value)} /></Field>
            <Field label="Due"><Input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
          </div>
          <LineItemsEditor
            lines={lines}
            onLinesChange={setLines}
            currency={currency}
            locale="en-US"
            presets={[{ description: "Design hour", quantity: 1, unitPrice: 40, taxRate: 20 }, { description: "Delivery", quantity: 1, unitPrice: 6, taxRate: 0 }]}
          />
          <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
            <Field label="Discount %"><Input inputMode="decimal" value={discount} onChange={(e) => setDiscount(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} /></Field>
            <Field label="Note on the invoice"><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
          </div>
        </Card>
        <section aria-label="Preview" className="flex flex-col gap-2">
          <p className="m-0 text-sm font-semibold text-fg-muted">Preview — what {client.name} will see</p>
          <InvoiceView number={number} status="draft" issued={new Date(issued)} due={new Date(due)} from={business} to={{ name: client.name, lines: [...client.lines, client.email] }} lines={lines} discountPercent={discount} currency={currency} locale="en-US" notes={notes} />
        </section>
      </div>
    </>
  );
};

export default function NewInvoice() {
  return <ClientOnly fallback={<Skeleton className="h-[640px] w-full rounded-card" />}><Editor /></ClientOnly>;
}
