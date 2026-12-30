"use client";

import { useEffect, useState } from "react";
import { BoxPlot, BulletChart, CandlestickChart, ChordChart, ClockChart, CohortChart, DumbbellChart, ForecastChart, HeatGrid, Histogram, LineChart, LiveChart, MiniCharts, OpinionChart, RankChart, SunburstChart, WaterfallChart, type Candlestick } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

/** The examples, shared by each chart's page and the gallery. */

const eur = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;
const eurCents = { style: "currency", currency: "EUR" } as const;
const minutes = { style: "unit", unit: "minute" } as const;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Looks random, but is the same on the server and in the browser. */
const wobble = (seed: number) => {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

export const WaterfallDemo = () => <WaterfallChart title="From sales to profit" description="December" valueFormat={eur} steps={[{ label: "Sales", value: 84000, total: true }, { label: "Refunds", value: -6200 }, { label: "Clay", value: -21500 }, { label: "Wages", value: -28400 }, { label: "Classes", value: 12800 }, { label: "Rent", value: -9000 }, { label: "Profit", total: true }]} />;

const candles = Array.from({ length: 44 }, (_, i) => i).reduce<Candlestick[]>((list, i) => {
  const open = list[i - 1]?.close ?? 42, close = Math.round((open + (wobble(i + 3) - 0.46) * 3.4) * 100) / 100;
  const day = new Date(Date.UTC(2026, 9, 30 + i + Math.floor((i + 4) / 5) * 2));
  return [...list, { date: day.toISOString().slice(0, 10), open, close, high: Math.round((Math.max(open, close) + wobble(i + 60) * 1.3) * 100) / 100, low: Math.round((Math.min(open, close) - wobble(i + 90) * 1.3) * 100) / 100, volume: Math.round(40000 + wobble(i + 120) * 90000) }];
}, []);
export const CandlestickDemo = () => <CandlestickChart title="Harbour Clay shares" description="Made-up prices, day by day" valueFormat={eurCents} data={candles} />;

const plan = months.map((label, i) => {
  const real = [31, 34, 33, 39, 42, 41, 47, 52][i];
  if (real !== undefined) return { label, value: real * 1000 };
  const forecast = 52 + (i - 7) * 4.5, unsure = (i - 7) * 3.2;
  return { label, forecast: Math.round(forecast * 1000), low: Math.round((forecast - unsure) * 1000), high: Math.round((forecast + unsure * 1.2) * 1000) };
});
export const ForecastDemo = () => <ForecastChart title="Sales this year" valueFormat={eur} data={plan} />;

const baskets = Array.from({ length: 420 }, (_, i) => Math.round((8 + (wobble(i) + wobble(i + 500) + wobble(i + 900) ** 2 * 1.6) * 34) * 100) / 100);
export const HistogramDemo = () => <Histogram title="What people spend" description="420 orders" countLabel="orders" medianLabel="Half spend under" valueFormat={eur} values={baskets} />;

const waits = [["Post", 26, 9], ["Courier", 14, 4], ["Bike", 9, 7], ["Pick-up", 5, 2]].map(([label, middle, wide], g) => ({ label: String(label), values: [...Array.from({ length: 40 }, (_, i) => Math.round(Number(middle) + (wobble(i + g * 50) + wobble(i + g * 80 + 7) - 1) * Number(wide) * 1.6)), ...(g === 1 ? [31, 34] : g === 2 ? [28] : [])] }));
export const BoxPlotDemo = () => <BoxPlot title="Hours until it's there" valueFormat={{ style: "unit", unit: "hour" }} groups={waits} />;

export const DumbbellDemo = () => <DumbbellChart title="Time to answer" description="Since the new help desk" fromLabel="Before" toLabel="Now" valueFormat={minutes} data={[{ label: "Returns", from: 64, to: 21 }, { label: "Orders", from: 48, to: 17 }, { label: "Classes", from: 35, to: 26 }, { label: "Wholesale", from: 22, to: 31 }]} />;

export const RankDemo = () => (
  <RankChart
    title="Best-selling glazes"
    periods={["Aug", "Sep", "Oct", "Nov", "Dec"]}
    series={[{ label: "Sea green", values: [310, 340, 420, 510, 640] }, { label: "Oat", values: [480, 470, 460, 480, 505] }, { label: "Ink blue", values: [390, 430, 450, 400, 390] }, { label: "Rust", values: [150, 210, 260, 420, 560] }, { label: "Chalk", values: [420, 380, 300, 280, 260] }, { label: "Plum", values: [120, 140, 180, 190, 210] }]}
    highlight={["Sea green", "Rust"]}
  />
);

export const BulletDemo = () => <BulletChart title="This month's targets" rows={[{ label: "Sales", value: 84000, target: 90000, steps: [50000, 75000], valueFormat: eur }, { label: "New customers", value: 312, target: 280, steps: [150, 240] }, { label: "Rating", note: "out of 5", value: 4.6, target: 4.5, max: 5, steps: [3, 4] }]} />;

export const OpinionDemo = () => <OpinionChart title="What 200 buyers told us" scale={["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"]} rows={[{ label: "It arrived in one piece", counts: [4, 8, 14, 72, 102] }, { label: "The colour was right", counts: [12, 26, 38, 80, 44] }, { label: "Delivery was quick", counts: [30, 52, 40, 54, 24] }, { label: "I'd buy again", counts: [6, 14, 30, 78, 72] }]} />;

const towns = ["Leiden", "Utrecht", "Antwerp", "Ghent", "Bremen", "Aarhus", "Malmö", "Bergen"].map((label, t) => ({ label, values: months.map((_, i) => Math.round(18 + wobble(t + 40) * 26 + (wobble(t + 70) - 0.35) * i * 6 + wobble(t * 20 + i) * 12)) }));
export const MiniDemo = () => <MiniCharts title="Orders by shop" labels={months} data={towns} />;

const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], open = Array.from({ length: 14 }, (_, i) => `${i + 8}:00`);
const visits = week.map((_, d) => open.map((_, h) => (d === 0 && h < 4 ? null : Math.round((d > 4 ? 46 : 20) * Math.exp(-(((h - (d > 4 ? 6 : 9)) / 3.4) ** 2)) + wobble(d * 14 + h) * 9 + 2))));
export const HeatGridDemo = () => <HeatGrid title="When the shop is full" description="Visitors per hour. Closed on Monday mornings." rows={week} columns={open} values={visits} />;

const kept = [1, 0.62, 0.48, 0.41, 0.37, 0.35, 0.33];
const cohorts = ["June", "July", "August", "September", "October", "November"].map((label, c) => {
  const start = Math.round(380 + wobble(c + 5) * 420);
  return { label, people: kept.slice(0, 7 - c).map((share, i) => Math.round(start * (i ? share + c * 0.018 + (wobble(c * 7 + i) - 0.5) * 0.05 : 1))) };
});
export const CohortDemo = () => <CohortChart title="Who comes back" description="New members each month" periodLabel={(n) => (n ? `Month ${n}` : "Start")} cohorts={cohorts} />;

export const SunburstDemo = () => (
  <SunburstChart
    title="Where the budget goes"
    valueFormat={eur}
    items={[
      { label: "People", children: [{ label: "Makers", children: [{ label: "Full time", value: 21000 }, { label: "Part time", value: 9000 }] }, { label: "Shop", children: [{ label: "Leiden", value: 7000 }, { label: "Utrecht", value: 5000 }] }, { label: "Office", value: 7000 }] },
      { label: "Materials", children: [{ label: "Clay", children: [{ label: "Stoneware", value: 9000 }, { label: "Porcelain", value: 5000 }] }, { label: "Glaze", value: 8000 }, { label: "Boxes", value: 5000 }] },
      { label: "Places", children: [{ label: "Studio", children: [{ label: "Rent", value: 8000 }, { label: "Energy", value: 3000 }] }, { label: "Market stalls", value: 4000 }] },
      { label: "Marketing", children: [{ label: "Photos", value: 5000 }, { label: "Ads", value: 4000 }] },
    ]}
  />
);

export const ChordDemo = () => <ChordChart title="Stock moved between shops" links={[{ from: "Leiden", to: "Utrecht", value: 42 }, { from: "Utrecht", to: "Leiden", value: 18 }, { from: "Leiden", to: "Antwerp", value: 30 }, { from: "Antwerp", to: "Ghent", value: 36 }, { from: "Ghent", to: "Utrecht", value: 14 }, { from: "Utrecht", to: "Antwerp", value: 24 }, { from: "Ghent", to: "Leiden", value: 9 }]} />;

const calls = [2, 1, 1, 0, 1, 3, 8, 19, 34, 47, 52, 49, 38, 41, 45, 43, 48, 61, 74, 68, 45, 26, 12, 5];
export const ClockDemo = () => <ClockChart title="When people write to us" hours={calls} />;

const before = Array.from({ length: 60 }, (_, i) => Math.round(120 + Math.sin(i / 7) * 34 + wobble(i) * 26));
export const LiveDemo = () => {
  const [value, setValue] = useState(before[59]!);
  useEffect(() => {
    let tick = 60;
    // stands in for your socket
    const timer = setInterval(() => setValue(Math.round(120 + Math.sin(++tick / 7) * 34 + Math.random() * 26 + (tick % 45 > 40 ? 40 : 0))), 1000);
    return () => clearInterval(timer);
  }, []);
  return <LiveChart title="Requests per second" value={value} history={before} limit={180} />;
};

/* ---- line chart --------------------------------------------------------------- */

const thisYear = [31, 34, 33, 39, 42, 41, 47, 52, 58, 61, 72, 84].map((v) => v * 1000), lastYear = [28, 30, 35, 34, 36, 40, 38, 43, 45, 52, 60, 66].map((v) => v * 1000);
export const LineDemo = () => <LineChart title="Sales by month" valueFormat={eur} labels={months} series={[{ label: "This year", values: thisYear }, { label: "Last year", values: lastYear, dashed: true }]} />;

const shops = [["Leiden", 210, 9], ["Utrecht", 180, 14], ["Antwerp", 240, -4], ["Ghent", 120, 6]].map(([label, start, more], s) => ({ label: String(label), values: months.map((_, i) => Math.round(Number(start) + Number(more) * i + (wobble(s * 30 + i) - 0.5) * 44)) }));
const LineShopsDemo = () => <LineChart title="Orders by shop" curve="smooth" labels={months} series={shops} />;

const days = Array.from({ length: 14 }, (_, i) => `${i + 1} Dec`);
const LineGapDemo = () => <LineChart title="Kiln temperature" description="The sensor was off on 6 and 7 December" points valueFormat={{ style: "unit", unit: "celsius" }} labels={days} goal={{ value: 1240, label: "Too hot above" }} series={[{ label: "Kiln", values: [1188, 1196, 1204, 1192, 1201, null, null, 1215, 1222, 1209, 1231, 1246, 1228, 1212] }]} />;

const LineStepDemo = () => <LineChart title="Price of a class" curve="step" fromZero valueFormat={eur} labels={months} series={[{ label: "Price", values: [45, 45, 45, 49, 49, 49, 49, 39, 39, 52, 52, 52] }]} />;

/* ---- the pages --------------------------------------------------------------- */


export const newChartsDocs: Record<string, ComponentDoc> = {
  "line-chart": {
    importLine: `import { LineChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "compare",
        title: "This year and last year",
        description: "A dashed line for what you compare with. Names sit at the end of the lines, and move below on a phone.",
        code: `<LineChart
  title="Sales by month"
  valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
  labels={["Jan", "Feb", "Mar", …]}
  series={[
    { label: "This year", values: [31000, 34000, 33000, …] },
    { label: "Last year", values: [28000, 30000, 35000, …], dashed: true },
  ]}
/>`,
        render: () => <div className="w-full max-w-3xl"><LineDemo /></div>,
      },
      {
        id: "smooth",
        title: "Several smooth lines",
        description: "The curve never goes higher or lower than your numbers.",
        code: `<LineChart
  title="Orders by shop"
  curve="smooth"
  labels={["Jan", "Feb", "Mar", …]}
  series={[
    { label: "Leiden", values: [214, 209, 231, …] },
    { label: "Utrecht", values: [176, 201, 198, …] },
    { label: "Antwerp", values: [251, 230, 226, …] },
    { label: "Ghent", values: [118, 130, 127, …] },
  ]}
/>`,
        render: () => <div className="w-full max-w-3xl"><LineShopsDemo /></div>,
      },
      {
        id: "gaps",
        title: "Missing numbers and a limit",
        description: "Use null where you have no number: the line stops and starts again, so nothing is made up.",
        code: `<LineChart
  title="Kiln temperature"
  points
  valueFormat={{ style: "unit", unit: "celsius" }}
  goal={{ value: 1240, label: "Too hot above" }}
  labels={["1 Dec", "2 Dec", "3 Dec", …]}
  series={[{ label: "Kiln", values: [1188, 1196, null, null, 1215, …] }]}
/>`,
        render: () => <div className="w-full max-w-3xl"><LineGapDemo /></div>,
      },
      {
        id: "steps",
        title: "Steps",
        description: "For numbers that stay the same until they change, such as a price.",
        code: `<LineChart
  title="Price of a class"
  curve="step"
  fromZero
  valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
  labels={["Jan", "Feb", "Mar", …]}
  series={[{ label: "Price", values: [45, 45, 45, 49, …] }]}
/>`,
        render: () => <div className="w-full max-w-3xl"><LineStepDemo /></div>,
      },
    ],
    a11y: ["Every line is named in words, and a line to compare with is dashed, so colour is never the only sign.", "Focus the chart and use the arrow keys to read each moment; Escape clears. A data table is always one click away."],
    props: [
      { name: "labels", type: "string[]", description: "The moments, left to right." },
      { name: "series", type: "{ label; values: (number | null)[]; dashed? }[]", description: "One line each, up to five. Use null for a missing number." },
      { name: "curve", type: `"straight" | "smooth" | "step"`, default: `"straight"`, description: "How the numbers are joined." },
      { name: "points", type: "boolean", default: "false", description: "A dot on every number." },
      { name: "fromZero", type: "boolean", default: "false", description: "Start the scale at zero." },
      { name: "goal", type: "{ value; label }", description: "A dotted line to reach, or to stay under." },
      { name: "height", type: "number", default: "300", description: "In pixels." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "waterfall-chart": {
    importLine: `import { WaterfallChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "From sales to profit",
        description: "Steps that add rise, steps that take away fall. On a phone the steps become rows.",
        code: `<WaterfallChart
  title="From sales to profit"
  valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
  steps={[
    { label: "Sales", value: 84000, total: true },
    { label: "Refunds", value: -6200 },
    { label: "Clay", value: -21500 },
    { label: "Classes", value: 12800 },
    { label: "Profit", total: true },
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><WaterfallDemo /></div>,
      },
    ],
    a11y: ["Every bar has its number with a plus or a minus, so colour is never the only sign.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "steps", type: "{ label; value?; total? }[]", description: "In order. `total` draws a bar from zero; without a value it's the sum so far." },
      { name: "height", type: "number", default: "300", description: "In pixels." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "candlestick-chart": {
    importLine: `import { CandlestickChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Two months of prices",
        description: "Hollow means it closed higher than it opened, solid means lower. The bars below are how much was traded.",
        code: `<CandlestickChart
  title="Harbour Clay shares"
  valueFormat={{ style: "currency", currency: "EUR" }}
  data={[
    { date: "2026-12-28", open: 42.1, high: 43.4, low: 41.8, close: 43.0, volume: 81200 },
    { date: "2026-12-29", open: 43.0, high: 43.2, low: 41.1, close: 41.5, volume: 96400 },
    …
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><CandlestickDemo /></div>,
      },
    ],
    a11y: ["Up and down differ in shape as well as colour: hollow and solid.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "data", type: "{ date; open; high; low; close; volume? }[]", description: "Oldest first. `date` is a day or a full ISO time." },
      { name: "dateFormat", type: "Intl.DateTimeFormatOptions", default: "day and month", description: "How dates are written." },
      { name: "volumeLabel", type: "string", default: `"Volume"`, description: "Column name in the table." },
      { name: "height", type: "number", default: "320", description: "In pixels." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "forecast-chart": {
    importLine: `import { ForecastChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Sales this year",
        description: "A solid line for what happened and a dashed one for what you expect, with room for being wrong.",
        code: `<ForecastChart
  title="Sales this year"
  valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
  data={[
    { label: "Jul", value: 47000 },
    { label: "Aug", value: 52000 },
    { label: "Sep", forecast: 56500, low: 53300, high: 60340 },
    { label: "Oct", forecast: 61000, low: 54600, high: 68680 },
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><ForecastDemo /></div>,
      },
    ],
    a11y: ["Known and expected differ in line style, not in colour.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "data", type: "{ label; value?; forecast?; low?; high? }[]", description: "`value` for the past, the others for what's next." },
      { name: "valueLabel / forecastLabel / rangeLabel", type: "string", default: `"So far" / "Expected" / "Likely range"`, description: "Words in the legend." },
      { name: "height", type: "number", default: "300", description: "In pixels." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  histogram: {
    importLine: `import { Histogram } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "What people spend",
        description: "Hand it every number. It picks round steps and marks the middle one.",
        code: `<Histogram
  title="What people spend"
  countLabel="orders"
  medianLabel="Half spend under"
  valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
  values={orders.map((order) => order.total)}
/>`,
        render: () => <div className="w-full max-w-2xl"><HistogramDemo /></div>,
      },
    ],
    a11y: ["Its name says how many numbers there are and which is the middle one.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "values", type: "number[]", description: "Every number, uncounted." },
      { name: "bars", type: "number", description: "About how many bars. Steps stay round." },
      { name: "countLabel", type: "string", default: `"Count"`, description: "What one number stands for." },
      { name: "medianLabel", type: "string", default: `"Middle"`, description: "Word at the middle line." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "box-plot": {
    importLine: `import { BoxPlot } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Hours until it's there",
        description: "The box holds the middle half. Dots are the odd ones out.",
        code: `<BoxPlot
  title="Hours until it's there"
  valueFormat={{ style: "unit", unit: "hour" }}
  groups={[
    { label: "Post", values: [22, 25, 26, 31, …] },
    { label: "Courier", values: [11, 13, 14, 34, …] },
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><BoxPlotDemo /></div>,
      },
    ],
    a11y: ["Its name reads the middle and the middle half of every row.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "groups", type: "{ label; values: number[] }[]", description: "One row each, with every number." },
      { name: "points", type: "boolean", default: "false", description: "Show all numbers as dots, not only the odd ones." },
      { name: "medianLabel / middleLabel", type: "string", default: `"Middle" / "Middle half"`, description: "Words in the tooltip and table." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "dumbbell-chart": {
    importLine: `import { DumbbellChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Before and after",
        description: "A ring for before, a dot for after, and the difference at the end.",
        code: `<DumbbellChart
  title="Time to answer"
  fromLabel="Before"
  toLabel="Now"
  valueFormat={{ style: "unit", unit: "minute" }}
  data={[
    { label: "Returns", from: 64, to: 21 },
    { label: "Orders", from: 48, to: 17 },
    { label: "Wholesale", from: 22, to: 31 },
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><DumbbellDemo /></div>,
      },
    ],
    a11y: ["Before and after differ in shape, and each row ends with its change in numbers.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "data", type: "{ label; from; to }[]", description: "One row each." },
      { name: "fromLabel / toLabel", type: "string", default: `"Before" / "After"`, description: "Words in the legend." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "rank-chart": {
    importLine: `import { RankChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Who overtook whom",
        description: "Give it numbers and it works out the places. Pick a few to follow; the others stay grey.",
        code: `<RankChart
  title="Best-selling glazes"
  periods={["Aug", "Sep", "Oct", "Nov", "Dec"]}
  series={[
    { label: "Sea green", values: [310, 340, 420, 510, 640] },
    { label: "Oat", values: [480, 470, 460, 480, 505] },
    { label: "Rust", values: [150, 210, 260, 420, 560] },
    …
  ]}
  highlight={["Sea green", "Rust"]}
/>`,
        render: () => <div className="w-full max-w-2xl"><RankDemo /></div>,
      },
    ],
    a11y: ["The place is written in every dot and the name at the end of every line.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "periods", type: "string[]", description: "The moments, left to right." },
      { name: "series", type: "{ label; values: (number | null)[] }[]", description: "A number per period, the biggest ranks first. Use null for a gap." },
      { name: "highlight", type: "string[]", description: "Names to colour, up to five. By default all, or the top three when there are more than five." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "bullet-chart": {
    importLine: `import { BulletChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Several targets at once",
        description: "The line is the target. Each row can have its own unit.",
        code: `<BulletChart
  title="This month's targets"
  rows={[
    { label: "Sales", value: 84000, target: 90000, steps: [50000, 75000], valueFormat: eur },
    { label: "New customers", value: 312, target: 280, steps: [150, 240] },
    { label: "Rating", note: "out of 5", value: 4.6, target: 4.5, max: 5, steps: [3, 4] },
  ]}
/>`,
        render: () => <div className="w-full max-w-xl"><BulletDemo /></div>,
      },
    ],
    a11y: ["Whether a target is reached is also written out.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "rows", type: "BulletRow[]", description: "`label`, `value`, `target`, and if you like `max`, `steps`, `note` and `valueFormat`." },
      { name: "targetLabel / reachedLabel", type: "string", default: `"Target" / "Reached"`, description: "Words under each bar." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "opinion-chart": {
    importLine: `import { OpinionChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Survey answers",
        description: "Unhappy to one side, happy to the other, so you see at once which way people lean.",
        code: `<OpinionChart
  title="What 200 buyers told us"
  scale={["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"]}
  rows={[
    { label: "It arrived in one piece", counts: [4, 8, 14, 72, 102] },
    { label: "The colour was right", counts: [12, 26, 38, 80, 44] },
    { label: "Delivery was quick", counts: [30, 52, 40, 54, 24] },
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><OpinionDemo /></div>,
      },
    ],
    a11y: ["Each side ends with its share in numbers.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "scale", type: "string[]", description: "The answers, worst to best. With an odd number, the middle one is neutral." },
      { name: "rows", type: "{ label; counts: number[] }[]", description: "How many people picked each answer." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "mini-charts": {
    importLine: `import { MiniCharts } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Eight shops side by side",
        description: "All on the same scale. Point at one month and every chart shows it.",
        code: `<MiniCharts
  title="Orders by shop"
  labels={["Jan", "Feb", "Mar", …]}
  data={[
    { label: "Leiden", values: [24, 31, 29, …] },
    { label: "Utrecht", values: [40, 38, 45, …] },
    …
  ]}
/>`,
        render: () => <div className="w-full max-w-3xl"><MiniDemo /></div>,
      },
    ],
    a11y: ["One stop for the Tab key; the arrow keys move through the months in all of them.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "labels", type: "string[]", description: "The moments, shared by all." },
      { name: "data", type: "{ label; values: number[] }[]", description: "One small chart each." },
      { name: "ownScale", type: "boolean", default: "false", description: "Give each its own scale, to compare shapes and not sizes." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "heat-grid": {
    importLine: `import { HeatGrid } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Busy hours",
        description: "Two lists crossed, darker where there's more. Leave a gap with null.",
        code: `<HeatGrid
  title="When the shop is full"
  rows={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
  columns={["8:00", "9:00", "10:00", …]}
  values={[
    [null, null, 12, …],
    [4, 9, 14, …],
    …
  ]}
/>`,
        render: () => <div className="w-full max-w-2xl"><HeatGridDemo /></div>,
      },
    ],
    a11y: ["The arrow keys move up, down, left and right, and step over gaps.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "rows / columns", type: "string[]", description: "The two lists." },
      { name: "values", type: "(number | null)[][]", description: "One list per row." },
      { name: "showValues", type: "boolean", default: "false", description: "Print the numbers in the squares." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "cohort-chart": {
    importLine: `import { CohortChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Who comes back",
        description: "Everyone who joined in the same month, and how many are still here later.",
        code: `<CohortChart
  title="Who comes back"
  periodLabel={(n) => (n ? \`Month \${n}\` : "Start")}
  cohorts={[
    { label: "June", people: [540, 331, 262, 220] },
    { label: "July", people: [612, 389, 301] },
    { label: "August", people: [488, 317] },
  ]}
/>`,
        render: () => <div className="w-full max-w-3xl"><CohortDemo /></div>,
      },
    ],
    a11y: ["The percentage is written in every square. On a phone it scrolls sideways and the names stay put.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "cohorts", type: "{ label; people: number[] }[]", description: "How many started, then how many were left after each period." },
      { name: "periodLabel", type: "(period: number) => string", default: `"Week 1"…`, description: "Name of each column. 0 is the start." },
      { name: "averageLabel", type: "string", default: `"Average"`, description: "Name of the top row." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "sunburst-chart": {
    importLine: `import { SunburstChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Parts inside parts",
        description: "Start in the middle and read outwards. The total sits in the hole.",
        code: `<SunburstChart
  title="Where the budget goes"
  items={[
    { label: "People", children: [
      { label: "Makers", children: [{ label: "Full time", value: 21000 }, { label: "Part time", value: 9000 }] },
      { label: "Shop", value: 12000 },
    ] },
    { label: "Materials", children: [{ label: "Clay", value: 14000 }, { label: "Glaze", value: 8000 }] },
  ]}
/>`,
        render: () => <div className="w-full max-w-md"><SunburstDemo /></div>,
      },
    ],
    a11y: ["The table gives each part with its full path.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "items", type: "{ label; value?; children? }[]", description: "Three levels fit. Leave `value` out and it's the sum of what's inside." },
      { name: "totalLabel", type: "string", default: `"Total"`, description: "Word in the middle." },
      { name: "size", type: "number", default: "320", description: "Largest width in pixels." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "chord-chart": {
    importLine: `import { ChordChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Back and forth",
        description: "For when things go both ways. For one direction, a Sankey Chart is easier to read.",
        code: `<ChordChart
  title="Stock moved between shops"
  links={[
    { from: "Leiden", to: "Utrecht", value: 42 },
    { from: "Utrecht", to: "Leiden", value: 18 },
    { from: "Leiden", to: "Antwerp", value: 30 },
    …
  ]}
/>`,
        render: () => <div className="w-full max-w-lg"><ChordDemo /></div>,
      },
    ],
    a11y: ["Its name reads every link, from where to where.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "links", type: "{ from; to; value }[]", description: "Each direction has its own entry. Works best with up to five places." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "clock-chart": {
    importLine: `import { ClockChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "A day on a clock",
        description: "Late evening sits next to early morning, which a flat chart pulls apart.",
        code: `<ClockChart
  title="When people write to us"
  hours={[2, 1, 1, 0, 1, 3, 8, 19, 34, 47, 52, 49, 38, 41, 45, 43, 48, 61, 74, 68, 45, 26, 12, 5]}
/>`,
        render: () => <div className="w-full max-w-md"><ClockDemo /></div>,
      },
    ],
    a11y: ["Its name says which hour is the busiest.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "hours", type: "number[]", description: "24 numbers, from midnight on." },
      { name: "busiestLabel", type: "string", default: `"Busiest"`, description: "Word in the middle." },
      { name: "size", type: "number", default: "300", description: "Largest width in pixels." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
  "live-chart": {
    importLine: `import { LiveChart } from "@yaykit/ui";`,
    sections: [
      {
        id: "example",
        title: "Right now",
        description: "Hand it the newest number whenever you have one. The line keeps flowing.",
        code: `const [value, setValue] = useState(0);

useEffect(() => {
  const socket = new WebSocket("wss://example.com/load");
  socket.onmessage = (event) => setValue(Number(event.data));
  return () => socket.close();
}, []);

<LiveChart title="Requests per second" value={value} limit={180} />`,
        render: () => <div className="w-full max-w-2xl"><LiveDemo /></div>,
      },
    ],
    a11y: ["Anyone can pause it. With calm mode on, it steps and doesn't slide.", "Focus the chart and use the arrow keys to read each mark; Escape clears. A data table is always one click away."],
    props: [
      { name: "value", type: "number", description: "The newest number." },
      { name: "every", type: "number", default: "1000", description: "Milliseconds between two points." },
      { name: "seconds", type: "number", default: "60", description: "How far back it goes." },
      { name: "history", type: "number[]", description: "Earlier numbers, so it doesn't start empty." },
      { name: "max", type: "number", description: "Top of the scale. By default it follows the numbers." },
      { name: "limit", type: "number", description: "Draws a line, and says so when the number is above it." },
      { name: "pauseLabel / resumeLabel / limitLabel / overLabel", type: "string", description: "The words." },
      { name: "title", type: "string", description: "Required. Names the chart, on screen and for screen readers." },
      { name: "valueFormat / locale", type: "Intl.NumberFormatOptions / string", description: "Formatting." },
    ],
  },
};
