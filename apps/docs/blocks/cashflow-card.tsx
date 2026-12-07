"use client";

import { Card, SankeyChart } from "@yaykit/ui";

const links = [
  { source: "Salary", target: "Budget", value: 4200 },
  { source: "Side shop", target: "Budget", value: 1300 },
  { source: "Budget", target: "Rent", value: 1600 },
  { source: "Budget", target: "Savings", value: 1320 },
  { source: "Budget", target: "Food", value: 700 },
  { source: "Budget", target: "Fun", value: 600 },
  { source: "Budget", target: "Bills", value: 1280 },
];

export default function CashflowCardBlock() {
  return (
    <Card className="w-full p-5">
      <SankeyChart title="Where the money went" description="November, in and out" links={links} valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} locale="en-US" />
    </Card>
  );
}
