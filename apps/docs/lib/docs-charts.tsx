"use client";

import { useState } from "react";
import { Card, DonutChart, FunnelChart, Gauge, RadialRings, SankeyChart, Slider, Sparkline, Stat, StatLabel, StatValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const tableNote = "Focus the chart and use the arrow keys to read each part; Escape clears. A data table is always one click away.";

const GaugeDemo = () => {
  const [v, setV] = useState(72);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Gauge title="Shop health score" description="Reviews, refunds and on-time shipping" value={v} zones={[50, 80]} />
      <Slider aria-label="Score" min={0} max={100} value={[v]} onValueChange={(x) => setV(x[0] ?? 0)} />
    </div>
  );
};

export const chartsDocs: Record<string, ComponentDoc> = {
  "donut-chart": {
    importLine: `import { DonutChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "donut",
        title: "Where the money went",
        description: "More than five parts fold into “Other”, so the colours stay distinguishable.",
        code: `<DonutChart title="November spending" data={[{ label: "Rent", value: 1200 }, …]} valueFormat={{ style: "currency", currency: "USD" }} />`,
        render: () => (
          <div className="w-full max-w-sm">
            <DonutChart title="November spending" centerLabel="Spent" valueFormat={usd} data={[{ label: "Rent", value: 1200 }, { label: "Food", value: 540 }, { label: "Transport", value: 180 }, { label: "Fun", value: 220 }, { label: "Stickers", value: 60 }, { label: "Gifts", value: 90 }]} />
          </div>
        ),
      },
    ],
    a11y: ["An image whose name lists every part and its share.", tableNote],
    props: [
      { name: "data", type: "{ label; value }[]", description: "Parts; sorted largest first." },
      { name: "title", type: "string", description: "Required — names the chart." },
      { name: "centerLabel", type: "string", default: `"Total"`, description: "Under the total." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "radial-rings": {
    importLine: `import { RadialRings } from "@yaykit/ui";`,
    sections: [{ id: "rings", title: "Today's goals", code: `<RadialRings title="Today" rings={[{ label: "Move", value: 420, max: 500 }, …]} />`, render: () => <div className="w-full max-w-sm"><RadialRings title="Today's goals" rings={[{ label: "Orders packed", value: 42, max: 50 }, { label: "Designs proofed", value: 8, max: 12 }, { label: "Emails answered", value: 19, max: 20 }]} /></div> }],
    a11y: ["Every ring's percentage is in the image's name and the legend.", tableNote],
    props: [{ name: "rings", type: "{ label; value; max }[]", description: "Up to 4 goals." }],
  },
  gauge: {
    importLine: `import { Gauge } from "@yaykit/ui";`,
    sections: [{ id: "gauge", title: "A score with zones", description: "Drag the slider.", code: `<Gauge title="Shop health score" value={72} zones={[50, 80]} />`, render: () => <GaugeDemo /> }],
    a11y: ["A meter (aria-valuenow) whose value text includes the zone name, so it never relies on red/green alone."],
    props: [
      { name: "value / min / max", type: "number", default: "— / 0 / 100", description: "The reading." },
      { name: "zones", type: "[number, number]", default: "[50, 80]", description: "Where the zones change." },
      { name: "lowIsGood", type: "boolean", default: "false", description: "Flip the colours (e.g. error rate)." },
      { name: "zoneLabels", type: "[string, string, string]", description: "Translate the zone names." },
    ],
  },
  "funnel-chart": {
    importLine: `import { FunnelChart } from "@yaykit/ui";`,
    sections: [{ id: "funnel", title: "From visit to order", code: `<FunnelChart title="Checkout funnel" steps={[{ label: "Visited", value: 12400 }, …]} />`, render: () => <div className="w-full max-w-xl"><FunnelChart title="Checkout funnel" description="Last 30 days" steps={[{ label: "Visited", value: 12400 }, { label: "Added to cart", value: 3100 }, { label: "Started checkout", value: 1420 }, { label: "Ordered", value: 960 }]} /></div> }],
    a11y: ["The image's name reads every step in order; the table adds “of first step” and “from previous”.", tableNote],
    props: [{ name: "steps", type: "{ label; value }[]", description: "In order, biggest first." }],
  },
  "sankey-chart": {
    importLine: `import { SankeyChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "sankey",
        title: "Cash flow",
        description: "Flows are coloured by where they started.",
        code: `<SankeyChart title="Cash flow" links={[{ source: "Salary", target: "Budget", value: 4200 }, …]} />`,
        render: () => (
          <SankeyChart
            className="w-full"
            title="November cash flow"
            valueFormat={usd}
            links={[
              { source: "Salary", target: "Budget", value: 4200 },
              { source: "Sticker shop", target: "Budget", value: 1300 },
              { source: "Budget", target: "Rent", value: 1600 },
              { source: "Budget", target: "Food", value: 700 },
              { source: "Budget", target: "Savings", value: 2000 },
              { source: "Budget", target: "Fun", value: 600 },
              { source: "Budget", target: "Supplies", value: 600 },
            ]}
          />
        ),
        align: "start",
      },
    ],
    a11y: ["Arrows step through each flow (“Budget → Rent: $1,600”).", "Every flow is in the table."],
    props: [
      { name: "links", type: "{ source; target; value }[]", description: "Columns are worked out from the links." },
      { name: "height", type: "number", default: "320", description: "px." },
    ],
  },
  sparkline: {
    importLine: `import { Sparkline } from "@yaykit/ui";`,
    sections: [
      {
        id: "spark",
        title: "In stat cards and tables",
        code: `<Sparkline label="Orders" values={[12, 18, 15, 22, 30]} />`,
        render: () => (
          <div className="flex w-full flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {[["Orders", "342", [12, 18, 15, 22, 26, 30]], ["Visitors", "12.4k", [40, 38, 44, 52, 49, 61]], ["Refunds", "4", [9, 7, 8, 5, 6, 4]]].map(([l, v, vals]) => (
                <Card key={l as string} className="gap-2 p-5">
                  <Stat><StatLabel>{l as string}</StatLabel><StatValue>{v as string}</StatValue></Stat>
                  <Sparkline label={l as string} values={vals as number[]} width={140} height={36} />
                </Card>
              ))}
            </div>
            <Table aria-label="Packs">
              <TableHeader><TableRow><TableHead>Pack</TableHead><TableHead>Last 6 weeks</TableHead></TableRow></TableHeader>
              <TableBody>
                {[["Holo cats", [4, 6, 9, 8, 12, 15]], ["Vinyl suns", [10, 9, 7, 8, 6, 5]]].map(([n, vals]) => (
                  <TableRow key={n as string}><TableCell className="font-semibold">{n as string}</TableCell><TableCell><Sparkline label={`${n} sales`} values={vals as number[]} /></TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ),
        align: "start",
      },
    ],
    a11y: ["An image named with one sentence: “Orders: from 12 to 30, up 150%.”"],
    props: [
      { name: "values", type: "number[]", description: "At least two." },
      { name: "label", type: "string", description: "What the numbers are." },
      { name: "width / height / area", type: "number / number / boolean", default: "96 / 28 / true", description: "Size and shading." },
    ],
  },
};
