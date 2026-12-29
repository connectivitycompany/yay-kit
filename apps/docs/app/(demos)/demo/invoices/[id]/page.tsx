"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardHeader,
  CardTitle,
  ClientOnly,
  InvoiceView,
  Skeleton,
  Timeline,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  toast,
} from "@yaykit/ui";
import { BASE, business, currency } from "../_lib/config";
import { clientOf, loadInvoices, saveInvoices, type Invoice } from "../_lib/store";

const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const Detail = () => {
  const { id } = useParams<{ id: string }>();
  const [list, setList] = useState<Invoice[]>(() => loadInvoices());
  useEffect(() => saveInvoices(list), [list]);
  const inv = list.find((i) => i.id === id);
  if (!inv) return <><h1 className="m-0 font-display text-3xl font-extrabold">Invoice not found</h1><p>That invoice doesn't exist. <Link href={BASE} className="underline">All invoices</Link></p></>;
  const c = clientOf(inv);

  const update = (patch: Partial<Invoice>, note: string) => {
    setList((all) => all.map((i) => (i.id === inv.id ? { ...i, ...patch, history: [...i.history, { at: new Date().toISOString(), text: note }] } : i)));
    toast.success(note);
  };

  const actions: ReactNode[] = [];
  if (inv.status === "draft") actions.push(<Button key="send" onClick={() => update({ status: "sent" }, `Sent to ${c.email}`)}>Send to {c.name}</Button>);
  if (["sent", "viewed", "overdue"].includes(inv.status)) {
    actions.push(<Button key="remind" variant="paper" onClick={() => update({}, `Reminder sent to ${c.email}`)}>Send a reminder</Button>);
    actions.push(<Button key="paid" onClick={() => update({ status: "paid" }, "Marked as paid")}>Mark as paid</Button>);
  }
  if (inv.status === "failed") {
    actions.push(<Button key="retry" onClick={() => update({ status: "paid", failReason: undefined }, "Payment retried: paid")}>Retry the payment</Button>);
    actions.push(<Button key="link" variant="paper" onClick={() => update({}, `New payment link sent to ${c.email}`)}>Send a new payment link</Button>);
  }
  if (inv.status === "paid") {
    actions.push(
      <AlertDialog key="refund">
        <AlertDialogTrigger asChild><Button variant="paper">Refund</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Refund {inv.number}?</AlertDialogTitle>
          <AlertDialogDescription>{c.name} gets the full amount back. This can't be undone.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => update({ status: "refunded" }, "Refunded in full")}>Refund</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
  }
  if (!["void", "refunded", "paid"].includes(inv.status)) actions.push(<Button key="void" variant="ghost" onClick={() => update({ status: "void" }, "Voided")}>Void</Button>);

  return (
    <>
      <Link href={BASE} className="self-start text-sm font-semibold text-fg-muted hover:text-fg transition-colors">← All invoices</Link>
      <h1 className="sr-only">Invoice {inv.number}</h1>
      {inv.status === "failed" ? (
        <Alert tone="danger">
          <AlertTitle>The payment didn't go through</AlertTitle>
          <AlertDescription>{inv.failReason} Retry once they've updated their card, or send a new payment link.</AlertDescription>
        </Alert>
      ) : inv.status === "overdue" ? (
        <Alert tone="warning">
          <AlertTitle>This invoice is overdue</AlertTitle>
          <AlertDescription>It was due on {when.format(new Date(inv.due))}. A friendly reminder usually does it.</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap gap-2 print:hidden">
        {actions}
        <Button variant="ghost" onClick={() => window.print()}>Print / PDF</Button>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <InvoiceView
          number={inv.number}
          status={inv.status}
          issued={new Date(inv.issued)}
          due={new Date(inv.due)}
          from={business}
          to={{ name: c.name, lines: [...c.lines, c.email] }}
          lines={inv.lines}
          discountPercent={inv.discountPercent}
          currency={currency}
          locale="en-US"
          notes={inv.notes ?? "Thank you for your business!"}
          paymentInfo="Pay online with the link in your email, or by bank transfer to AM00 0000 0000 0000."
          logo={<span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-accent text-xl">🍋</span>}
        />
        <Card className="self-start p-5 print:hidden">
          <CardHeader><CardTitle>History</CardTitle></CardHeader>
          {inv.history.length ? (
            <Timeline>
              {[...inv.history].reverse().map((h, i) => (
                <TimelineItem key={i} tone={/fail/i.test(h.text) ? "tomato" : /paid/i.test(h.text) ? "mint" : "paper"}>
                  <TimelineTitle>{h.text}</TimelineTitle>
                  <TimelineTime dateTime={h.at}>{when.format(new Date(h.at))}</TimelineTime>
                </TimelineItem>
              ))}
            </Timeline>
          ) : (
            <p className="m-0 text-sm text-fg-muted">Not sent yet.</p>
          )}
        </Card>
      </div>
    </>
  );
};

const InvoicePage = () => <ClientOnly fallback={<Skeleton className="h-[640px] w-full rounded-card" />}><Detail /></ClientOnly>;

export default InvoicePage;
