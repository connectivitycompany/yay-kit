"use client";

import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Chart,
  Stat,
  StatHelp,
  StatLabel,
  StatTrend,
  StatValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@yaykit/ui";
import { BASE } from "../_lib/config";
import { money, orders, statusTone, weekly } from "../_lib/data";

const stats = [
  { label: "Revenue", value: "$12,480", trend: "up" as const, change: "+18%", help: "vs last month" },
  { label: "Orders", value: "342", trend: "up" as const, change: "+9%", help: "vs last month" },
  { label: "Avg. order", value: "$36.49", trend: "flat" as const, change: "±0%", help: "steady" },
  { label: "Refunds", value: "4", trend: "down" as const, change: "−2", help: "fewer than last month", upIsGood: false },
];

export default function Overview() {
  return (
    <>
      <p className="m-0 text-fg-muted">Good morning, Ana. Here&apos;s how the shop is doing.</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="gap-2 p-5">
            <Stat>
              <StatLabel>{s.label}</StatLabel>
              <StatValue>{s.value}</StatValue>
              <StatHelp>
                <StatTrend direction={s.trend} upIsGood={s.upIsGood ?? true}>{s.change}</StatTrend> {s.help}
              </StatHelp>
            </Stat>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <Chart type="area" title="Packs sold per week" description="Holo vs matte, last 8 weeks" data={weekly} xKey="week" series={[{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }]} height={260} />
        </Card>
        <Card className="p-5">
          <CardHeader>
            <CardTitle as="h2">Activity</CardTitle>
            <CardDescription>What happened today</CardDescription>
          </CardHeader>
          <Timeline>
            <TimelineItem tone="mint">
              <TimelineTitle>YAY-1240 shipped</TimelineTitle>
              <TimelineTime dateTime="2026-11-27T09:12">09:12</TimelineTime>
              <TimelineDescription>40 holo cats to Ana P.</TimelineDescription>
            </TimelineItem>
            <TimelineItem tone="sunny">
              <TimelineTitle>Proof approved</TimelineTitle>
              <TimelineTime dateTime="2026-11-27T08:40">08:40</TimelineTime>
              <TimelineDescription>Ben O. approved “Matte foxes”.</TimelineDescription>
            </TimelineItem>
            <TimelineItem tone="tomato">
              <TimelineTitle>Refund issued</TimelineTitle>
              <TimelineTime dateTime="2026-11-27T08:02">08:02</TimelineTime>
              <TimelineDescription>Misprint on YAY-1234.</TimelineDescription>
            </TimelineItem>
          </Timeline>
        </Card>
      </div>
      <Card className="gap-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 font-display text-lg font-extrabold">Latest orders</h2>
          <Button variant="paper" size="sm" asChild>
            <Link href={`${BASE}/orders`}>All orders</Link>
          </Button>
        </div>
        <Table aria-label="Latest orders">
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="text-end">Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.slice(0, 5).map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-mono text-xs">{o.id}</TableCell>
                <TableCell>{o.customer}</TableCell>
                <TableCell className="text-end tabular-nums">{money.format(o.total)}</TableCell>
                <TableCell><Badge variant={statusTone[o.status]}>{o.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
