"use client";

import { useState } from "react";
import { BarList, BarSegment, Card, DonutChart, FunnelChart, Gauge, PieChart, RadarChart, RadialRings, SankeyChart, ScatterChart, Slider, Sparkline, Stat, StatLabel, StatValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Treemap, WorldMap } from "@yaykit/ui";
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

const eur = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

const ScatterDemo = () => (
  <ScatterChart
    title="Price and rating"
    description="Each mark is a product. Bigger ones sold more."
    trend
    xLabel="Price"
    yLabel="Rating"
    sizeLabel="Sold"
    xFormat={eur}
    yFormat={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
    series={[
      { label: "Mugs", points: [{ label: "Enamel mug", x: 18, y: 4.7, size: 420 }, { label: "Tall mug", x: 24, y: 4.4, size: 180 }, { label: "Travel mug", x: 32, y: 3.9, size: 95 }, { label: "Espresso cup", x: 12, y: 4.8, size: 260 }] },
      { label: "Bowls", points: [{ label: "Soup bowl", x: 28, y: 4.5, size: 150 }, { label: "Salad bowl", x: 46, y: 4.1, size: 70 }, { label: "Snack bowl", x: 15, y: 4.3, size: 210 }] },
      { label: "Plates", points: [{ label: "Dinner plate", x: 38, y: 4.6, size: 130 }, { label: "Side plate", x: 21, y: 4.0, size: 110 }, { label: "Platter", x: 58, y: 3.7, size: 30 }] },
    ]}
  />
);

const RadarDemo = () => (
  <RadarChart title="How two cafés compare" max={10} axes={["Coffee", "Food", "Seats", "Quiet", "Price", "Wi-Fi"]} series={[{ label: "Corner", values: [9, 6, 4, 7, 6, 8] }, { label: "Harbour", values: [6, 8, 9, 3, 8, 5] }]} />
);

const TreemapDemo = () => (
  <Treemap title="Where the budget goes" description="This year, by team" valueFormat={{ ...eur, notation: "compact" }} items={[{ label: "Studio rent", value: 42000, group: "Places" }, { label: "Workshop", value: 18000, group: "Places" }, { label: "Market stalls", value: 7000, group: "Places" }, { label: "Clay", value: 26000, group: "Making" }, { label: "Glazes", value: 14000, group: "Making" }, { label: "Kiln power", value: 11000, group: "Making" }, { label: "Boxes", value: 6000, group: "Making" }, { label: "Photos", value: 9000, group: "Selling" }, { label: "Fairs", value: 12000, group: "Selling" }, { label: "Website", value: 5000, group: "Selling" }]} />
);

const MapDemo = () => (
  <WorldMap title="Orders by country" description="Last 12 months" valueLabel="Orders" values={{ NL: 1840, DE: 1210, FR: 640, GB: 980, US: 1420, CA: 310, AM: 160, JP: 270, AU: 190, BR: 85, SE: 220, ES: 340, IN: 75, ZA: 40 }} markers={[{ lat: 51.92, lng: 4.48, label: "Rotterdam" }, { lat: 35.68, lng: 139.69, label: "Tokyo" }]} />
);

const gb = { style: "unit", unit: "gigabyte", maximumFractionDigits: 0 } as const;
const topPages = [{ label: "/pricing", value: 4820 }, { label: "/", value: 9310 }, { label: "/blog/how-we-pack", value: 2140 }, { label: "/shop/mugs", value: 3675 }, { label: "/about", value: 960 }, { label: "/careers", value: 410 }, { label: "/contact", value: 655 }];
const storage = [{ label: "Photos", value: 38 }, { label: "Videos", value: 21 }, { label: "Files", value: 9 }, { label: "Mail", value: 4 }];

export { gb, MapDemo, RadarDemo, ScatterDemo, storage, topPages, TreemapDemo };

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
  "pie-chart": {
    importLine: `import { PieChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "pie",
        title: "Where orders come from",
        description: "Best with two or three parts. For more, or for close numbers, a Bar List is easier to read.",
        code: `<PieChart\n  title="Where orders come from"\n  data={[\n    { label: "Website", value: 640 },\n    { label: "Shop", value: 290 },\n    { label: "Phone", value: 80 },\n  ]}\n/>`,
        render: () => <div className="w-full max-w-sm"><PieChart title="Where orders come from" data={[{ label: "Website", value: 640 }, { label: "Shop", value: 290 }, { label: "Phone", value: 80 }]} /></div>,
      },
    ],
    a11y: ["An image whose name lists every part and its share.", tableNote],
    props: [
      { name: "data", type: "{ label; value }[]", description: "Parts, sorted largest first. After five, the small ones become one." },
      { name: "title", type: "string", description: "Required. Names the chart." },
      { name: "otherLabel", type: "string", default: `"Other"`, description: "Name of the part that holds the small ones." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
      { name: "size", type: "number", default: "220", description: "Width in pixels." },
    ],
  },
  "bar-list": {
    importLine: `import { BarList } from "@yaykit/ui";`,
    sections: [
      {
        id: "pages",
        title: "Top pages",
        description: "Sorted for you. The button shows the ones past the limit.",
        code: `<BarList\n  title="Top pages"\n  valueLabel="Visits"\n  limit={5}\n  data={[\n    { label: "/", value: 9310 },\n    { label: "/pricing", value: 4820 },\n    …\n  ]}\n/>`,
        render: () => <div className="w-full max-w-md"><BarList title="Top pages" valueLabel="Visits" limit={5} data={topPages} /></div>,
      },
      {
        id: "links",
        title: "With links and money",
        code: `<BarList\n  title="Best sellers"\n  valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}\n  data={[\n    { label: "Enamel mug", value: 7560, href: "/primitives/product-card" },\n    { label: "Soup bowl", value: 4200, href: "/primitives/product-card" },\n    { label: "Side plate", value: 2310, href: "/primitives/product-card" },\n  ]}\n/>`,
        render: () => <div className="w-full max-w-md"><BarList title="Best sellers" valueFormat={usd} data={[{ label: "Enamel mug", value: 7560, href: "/primitives/product-card" }, { label: "Soup bowl", value: 4200, href: "/primitives/product-card" }, { label: "Side plate", value: 2310, href: "/primitives/product-card" }]} /></div>,
      },
    ],
    a11y: ["A real ordered list, so names and numbers are read as text and no extra table is needed.", "The bars are decoration."],
    props: [
      { name: "data", type: "{ label; value; href?; icon? }[]", description: "The rows. `href` makes the name a link." },
      { name: "title", type: "string", description: "Required. Names the list." },
      { name: "limit", type: "number", description: "Show this many, with a button for the others." },
      { name: "sort", type: "boolean", default: "true", description: "Largest first. Turn it off to keep your order." },
      { name: "valueLabel", type: "string", description: "What the numbers count." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
      { name: "moreLabel / lessLabel", type: "(hidden: number) => string / string", description: "Words on the button." },
    ],
  },
  "bar-segment": {
    importLine: `import { BarSegment } from "@yaykit/ui";`,
    sections: [
      {
        id: "storage",
        title: "What fills the disk",
        description: "With `max`, the rest of the bar is what's left.",
        code: `<BarSegment\n  title="Storage"\n  description="100 GB plan"\n  max={100}\n  valueFormat={{ style: "unit", unit: "gigabyte" }}\n  data={[\n    { label: "Photos", value: 38 },\n    { label: "Videos", value: 21 },\n    { label: "Files", value: 9 },\n    { label: "Mail", value: 4 },\n  ]}\n/>`,
        render: () => <div className="w-full max-w-lg"><BarSegment title="Storage" description="100 GB plan" max={100} valueFormat={gb} data={storage} /></div>,
      },
      {
        id: "whole",
        title: "Without a limit",
        code: `<BarSegment title="Time this week" valueFormat={{ style: "unit", unit: "hour" }} data={[{ label: "Making", value: 22 }, { label: "Packing", value: 9 }, { label: "Email", value: 6 }]} />`,
        render: () => <div className="w-full max-w-lg"><BarSegment title="Time this week" valueFormat={{ style: "unit", unit: "hour" }} data={[{ label: "Making", value: 22 }, { label: "Packing", value: 9 }, { label: "Email", value: 6 }]} /></div>,
      },
    ],
    a11y: ["An image whose name lists every part and its value.", tableNote],
    props: [
      { name: "data", type: "{ label; value }[]", description: "Parts, sorted largest first. After five, the small ones become one." },
      { name: "title", type: "string", description: "Required. Names the chart." },
      { name: "max", type: "number", description: "The full length, when the parts don't fill it." },
      { name: "restLabel", type: "string", default: `"Free"`, description: "Name of the empty part." },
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
  "scatter-chart": {
    importLine: `import { ScatterChart } from "@yaykit/ui";`,
    sections: [{ id: "scatter", title: "Price against rating", description: "Give points a size and it becomes a bubble chart.", code: `<ScatterChart
  title="Price and rating"
  xLabel="Price"
  yLabel="Rating"
  sizeLabel="Sold"
  trend
  series={[
    { label: "Mugs", points: [{ label: "Enamel mug", x: 18, y: 4.7, size: 420 }, …] },
    { label: "Bowls", points: [{ label: "Soup bowl", x: 28, y: 4.5, size: 150 }, …] },
  ]}
/>`, render: () => <div className="w-full max-w-2xl"><ScatterDemo /></div> }],
    a11y: ["Each group has its own shape as well as its own colour.", tableNote],
    props: [
      { name: "series", type: "{ label; points: { label; x; y; size? }[] }[]", description: "Up to 5 groups." },
      { name: "xLabel / yLabel / sizeLabel", type: "string", description: "What the numbers are." },
      { name: "trend", type: "boolean", default: "false", description: "The straight line that fits best." },
      { name: "xFormat / yFormat / sizeFormat", type: "Intl.NumberFormatOptions", description: "How to write each number." },
      { name: "height", type: "number", default: "320", description: "In pixels. The width follows the space." },
    ],
  },
  "radar-chart": {
    importLine: `import { RadarChart } from "@yaykit/ui";`,
    sections: [{ id: "radar", title: "Two cafés, six scores", code: `<RadarChart
  title="How two cafés compare"
  max={10}
  axes={["Coffee", "Food", "Seats", "Quiet", "Price", "Wi-Fi"]}
  series={[
    { label: "Corner", values: [9, 6, 4, 7, 6, 8] },
    { label: "Harbour", values: [6, 8, 9, 3, 8, 5] },
  ]}
/>`, render: () => <div className="w-full max-w-lg"><RadarDemo /></div> }],
    a11y: ["The image's name reads every score.", "Each shape has its own line style and marks.", tableNote],
    props: [
      { name: "axes", type: "string[]", description: "The corners. 5 to 8 read best." },
      { name: "series", type: "{ label; values: number[] }[]", description: "Up to 3 shapes, values in the order of the corners." },
      { name: "max", type: "number", description: "The value at the edge." },
      { name: "size", type: "number", default: "340", description: "Height in pixels." },
    ],
  },
  treemap: {
    importLine: `import { Treemap } from "@yaykit/ui";`,
    sections: [{ id: "treemap", title: "A budget in one box", code: `<Treemap
  title="Where the budget goes"
  valueFormat={{ style: "currency", currency: "EUR", notation: "compact" }}
  items={[
    { label: "Studio rent", value: 42000, group: "Places" },
    { label: "Clay", value: 26000, group: "Making" },
    …
  ]}
/>`, render: () => <div className="w-full max-w-2xl"><TreemapDemo /></div> }],
    a11y: ["Tiles too small for words still answer to the arrow keys and are in the table.", tableNote],
    props: [
      { name: "items", type: "{ label; value; group? }[]", description: "Groups keep together and share a colour. Up to 5 groups." },
      { name: "height", type: "number", default: "320", description: "In pixels. The width follows the space." },
      { name: "valueFormat", type: "Intl.NumberFormatOptions", description: "How to write the numbers." },
    ],
  },
  "world-map": {
    importLine: `import { WorldMap } from "@yaykit/ui";`,
    sections: [{ id: "map", title: "Orders by country", description: "The whole map is about 3 KB. Country names come from the browser, in the reader's language.", code: `<WorldMap
  title="Orders by country"
  valueLabel="Orders"
  values={{ NL: 1840, DE: 1210, US: 1420, JP: 270 }}
  markers={[{ lat: 51.92, lng: 4.48, label: "Rotterdam" }]}
/>`, render: () => <div className="w-full"><MapDemo /></div> }],
    a11y: ["The image's name reads the five biggest countries and the marked places.", tableNote],
    props: [
      { name: "values", type: "Record<string, number>", description: "A number for each two-letter country code." },
      { name: "markers", type: "{ lat; lng; label }[]", description: "Your own places." },
      { name: "valueLabel / less / more", type: "string", default: `"Value" / "Less" / "More"`, description: "Words around the numbers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting and the language of the country names." },
    ],
  },
};
