"use client";

import { Badge, Card, Chart, DataTable, Stat, StatHelp, StatLabel, StatTrend, StatValue, type DataTableColumn } from "@yaykit/ui";

const weeks = [
  { week: "W1", holo: 120, matte: 80 },
  { week: "W2", holo: 150, matte: 95 },
  { week: "W3", holo: 135, matte: 130 },
  { week: "W4", holo: 190, matte: 125 },
  { week: "W5", holo: 240, matte: 160 },
  { week: "W6", holo: 210, matte: 180 },
];

type Order = { id: string; customer: string; total: number; status: "Shipped" | "Printing" | "New" };
const orders: Order[] = [
  { id: "YAY-1204", customer: "Ana P.", total: 48, status: "Shipped" },
  { id: "YAY-1205", customer: "Ben O.", total: 12, status: "Printing" },
  { id: "YAY-1206", customer: "Cleo M.", total: 96, status: "New" },
  { id: "YAY-1207", customer: "Dev R.", total: 24, status: "Shipped" },
  { id: "YAY-1208", customer: "Eli N.", total: 60, status: "Printing" },
  { id: "YAY-1209", customer: "Fay L.", total: 18, status: "New" },
];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const tone = { Shipped: "mint", Printing: "sunny", New: "paper" } as const;
const cols: DataTableColumn<Order>[] = [
  { key: "id", header: "Order", sortable: true, className: "font-mono text-xs" },
  { key: "customer", header: "Customer", sortable: true, searchable: true },
  { key: "total", header: "Total", sortable: true, align: "end", cell: (o) => money.format(o.total) },
  { key: "status", header: "Status", cell: (o) => <Badge variant={tone[o.status]}>{o.status}</Badge> },
];

const stats = [
  { label: "Revenue", value: "$12,480", trend: "up" as const, change: "+18%", help: "vs last month" },
  { label: "Orders", value: "342", trend: "up" as const, change: "+9%", help: "vs last month" },
  { label: "Refunds", value: "4", trend: "down" as const, change: "−2", help: "fewer than last month", upIsGood: false },
];

export default function DashboardBlock() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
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
      <Card className="p-5">
        <Chart type="area" title="Packs sold per week" data={weeks} xKey="week" series={[{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }]} height={240} />
      </Card>
      <DataTable data={orders} columns={cols} rowKey={(o) => o.id} caption="Latest orders" defaultPageSize={5} />
    </div>
  );
}
