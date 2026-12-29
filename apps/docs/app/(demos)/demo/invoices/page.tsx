"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Alert, AlertDescription, AlertTitle, Button, Card, ClientOnly, InvoiceStatusBadge, SegmentedControl, Skeleton, Stat, StatHelp, StatLabel, StatValue, invoiceTotals } from "@yaykit/ui";
import { BASE, money } from "./_lib/config";
import { clientOf, loadInvoices, saveInvoices, type Invoice } from "./_lib/store";
import { PageHead } from "./_lib/shell";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unpaid", label: "Unpaid" },
  { value: "overdue", label: "Overdue" },
  { value: "paid", label: "Paid" },
  { value: "draft", label: "Drafts" },
];
const unpaid = (i: Invoice) => ["sent", "viewed", "overdue", "failed"].includes(i.status);
const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const List = () => {
  const [list, setList] = useState<Invoice[]>(() => loadInvoices());
  const [filter, setFilter] = useState("all");
  useEffect(() => saveInvoices(list), [list]);
  const total = (i: Invoice) => invoiceTotals(i.lines, i.discountPercent).total;
  const shown = useMemo(
    () => list.filter((i) => filter === "all" || (filter === "unpaid" ? unpaid(i) : i.status === filter)).sort((a, b) => b.number.localeCompare(a.number)),
    [list, filter],
  );
  const owed = list.filter(unpaid).reduce((s, i) => s + total(i), 0);
  const late = list.filter((i) => i.status === "overdue");
  const failed = list.filter((i) => i.status === "failed");

  return (
    <>
      <PageHead title="Invoices" lead="Who owes what, and what needs a nudge.">
        <Button asChild><Link href={`${BASE}/new`}>+ New invoice</Link></Button>
      </PageHead>

      {failed.length ? (
        <Alert tone="danger">
          <AlertTitle>{failed.length === 1 ? "A payment failed" : `${failed.length} payments failed`}</AlertTitle>
          <AlertDescription>
            {failed.map((f) => (
              <span key={f.id}>
                <Link href={`${BASE}/${f.id}`} className="font-semibold underline">{f.number}</Link> ({clientOf(f).name}): {f.failReason}{" "}
              </span>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><Stat><StatLabel>Waiting to be paid</StatLabel><StatValue>{money.format(owed)}</StatValue><StatHelp>{list.filter(unpaid).length} invoices</StatHelp></Stat></Card>
        <Card className="p-5"><Stat><StatLabel>Overdue</StatLabel><StatValue>{money.format(late.reduce((s, i) => s + total(i), 0))}</StatValue><StatHelp>{late.length ? `${late.length} past the due date` : "Nothing late"}</StatHelp></Stat></Card>
        <Card className="p-5"><Stat><StatLabel>Paid</StatLabel><StatValue>{money.format(list.filter((i) => i.status === "paid").reduce((s, i) => s + total(i), 0))}</StatValue><StatHelp>this quarter</StatHelp></Stat></Card>
      </div>

      <div className="overflow-x-auto pb-1">
        <SegmentedControl aria-label="Show" value={filter} onValueChange={setFilter} options={FILTERS} />
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="sr-only">Invoices, {FILTERS.find((f) => f.value === filter)?.label.toLowerCase()}</caption>
            <thead>
              <tr className="border-b-2 border-line text-start text-fg-muted">
                {["Number", "Client", "Issued", "Due", "Amount", "Status"].map((h, i) => (
                  <th key={h} scope="col" className={`px-4 py-3 font-semibold ${i === 4 ? "text-end" : "text-start"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id} className="border-b border-line last:border-0 hover:bg-sunken/60 transition-colors">
                  <td className="px-4 py-3 font-mono"><Link href={`${BASE}/${i.id}`} className="font-semibold underline decoration-line underline-offset-4 hover:decoration-primary transition-colors">{i.number}</Link></td>
                  <td className="px-4 py-3 font-semibold">{clientOf(i).name}</td>
                  <td className="px-4 py-3 tabular-nums text-fg-muted">{fmt.format(new Date(i.issued))}</td>
                  <td className="px-4 py-3 tabular-nums">{fmt.format(new Date(i.due))}</td>
                  <td className="px-4 py-3 text-end font-semibold tabular-nums">{money.format(total(i))}</td>
                  <td className="px-4 py-3"><InvoiceStatusBadge status={i.status} /></td>
                </tr>
              ))}
              {!shown.length ? <tr><td colSpan={6} className="px-4 py-10 text-center text-fg-muted">No invoices here.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </Card>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => { localStorage.removeItem("paperclip-invoices"); setList(loadInvoices()); }}>Reset demo data</Button>
    </>
  );
};

const InvoicesPage = () => <ClientOnly fallback={<Skeleton className="h-[480px] w-full rounded-card" />}><List /></ClientOnly>;

export default InvoicesPage;
