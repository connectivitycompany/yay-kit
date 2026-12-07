"use client";

import Link from "next/link";
import { Badge, Button, Card, CardDescription, CardHeader, CardTitle, Gauge, RadialRings, SankeyChart, Sparkline, Stat, StatHelp, StatLabel, StatValue } from "@yaykit/ui";
import { BASE } from "./_lib/config";
import { budgetUsed, cashflow, envelopes, kpis, money, transactions, usd } from "./_lib/data";
import { PageHead } from "./_lib/shell";

export default function FinanceOverview() {
  return (
    <>
      <PageHead title="November" lead="You're on track — 4 days left in the month.">
        <Button variant="paper" asChild>
          <Link href={`${BASE}/transactions`}>All transactions</Link>
        </Button>
      </PageHead>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="flex-row items-end justify-between gap-3 p-5">
            <Stat>
              <StatLabel>{k.label}</StatLabel>
              <StatValue>{new Intl.NumberFormat("en-US", usd).format(k.value)}</StatValue>
              <StatHelp>{k.help}</StatHelp>
            </Stat>
            <Sparkline values={k.trend} label={`${k.label}, last 7 months`} className="shrink-0" />
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <SankeyChart title="Where November's money went" description="From what came in, to where it ended up" links={cashflow} valueFormat={usd} locale="en-US" />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="items-center p-5">
          <Gauge title="Budget used" description="Lower is better this late in the month" value={budgetUsed} zones={[70, 90]} lowIsGood valueFormat={{ style: "unit", unit: "percent" }} locale="en-US" />
        </Card>
        <Card className="p-5">
          <RadialRings title="Spending envelopes" rings={envelopes} locale="en-US" />
        </Card>
      </div>

      <Card className="p-5">
        <CardHeader>
          <CardTitle as="h2">Latest</CardTitle>
          <CardDescription>The last five things that moved</CardDescription>
        </CardHeader>
        <ul className="m-0 flex list-none flex-col p-0">
          {transactions.slice(0, 5).map((t) => (
            <li key={t.id} className="flex items-center gap-3 border-b-2 border-dashed border-line py-3 last:border-0">
              <span className="w-14 shrink-0 text-sm text-fg-muted">{t.date}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{t.merchant}</span>
              <Badge variant="paper" className="hidden sm:inline-flex">{t.category}</Badge>
              <span className={`w-24 shrink-0 text-end font-mono font-bold tabular-nums`}>{money(t.amount)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
