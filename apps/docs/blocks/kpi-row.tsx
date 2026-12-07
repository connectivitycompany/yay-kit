"use client";

import { Card, Sparkline, Stat, StatHelp, StatLabel, StatTrend, StatValue } from "@yaykit/ui";

const kpis = [
  { label: "Revenue", value: "$12,480", change: "+18%", dir: "up" as const, trend: [8, 9, 8.5, 10, 11, 11.8, 12.5] },
  { label: "Orders", value: "342", change: "+9%", dir: "up" as const, trend: [260, 280, 300, 290, 310, 330, 342] },
  { label: "Refunds", value: "4", change: "−2", dir: "down" as const, trend: [9, 8, 7, 7, 6, 6, 4], upIsGood: false },
  { label: "Cost per order", value: "$2.10", change: "−12%", dir: "down" as const, trend: [2.6, 2.5, 2.5, 2.3, 2.2, 2.2, 2.1], upIsGood: false },
];

export default function KpiRowBlock() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <Card key={k.label} className="flex-row items-end justify-between gap-3 p-5">
          <Stat>
            <StatLabel>{k.label}</StatLabel>
            <StatValue>{k.value}</StatValue>
            <StatHelp>
              <StatTrend direction={k.dir} upIsGood={k.upIsGood ?? true}>{k.change}</StatTrend> vs last month
            </StatHelp>
          </Stat>
          <Sparkline values={k.trend} label={`${k.label}, last 7 months`} locale="en-US" className="shrink-0" />
        </Card>
      ))}
    </div>
  );
}
