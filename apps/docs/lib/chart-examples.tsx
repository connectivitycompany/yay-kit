"use client";

import type { ReactNode } from "react";
import { BarList, BarSegment, Chart, DonutChart, FunnelChart, Gauge, PieChart, RadialRings, SankeyChart } from "@yaykit/ui";
import { gb, MapDemo, RadarDemo, ScatterDemo, storage, topPages, TreemapDemo } from "./docs-charts";
import { BoxPlotDemo, BulletDemo, CandlestickDemo, ChordDemo, ClockDemo, CohortDemo, DumbbellDemo, ForecastDemo, HeatGridDemo, HistogramDemo, LineDemo, LiveDemo, MiniDemo, OpinionDemo, RankDemo, SunburstDemo, WaterfallDemo } from "./docs-charts-new";

const eur = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

const sales = [{ m: "Jul", shop: 32, web: 21 }, { m: "Aug", shop: 28, web: 26 }, { m: "Sep", shop: 35, web: 34 }, { m: "Oct", shop: 31, web: 41 }, { m: "Nov", shop: 44, web: 58 }, { m: "Dec", shop: 52, web: 73 }];
const both = [{ key: "shop", label: "Shop" }, { key: "web", label: "Website" }];

interface ChartExample {
  slug: string;
  name: string;
  answers: string;
  /** Takes the whole row. */
  wide?: boolean;
  chart: ReactNode;
}

export const chartGallery: { group: string; items: ChartExample[] }[] = [
  {
    group: "Over time",
    items: [
      { slug: "line-chart", name: "Line Chart", answers: "How does it change over time?", wide: true, chart: <LineDemo /> },
      { slug: "chart", name: "Area Chart", answers: "How much is it, month by month?", chart: <Chart type="area" title="Orders by month" data={sales} xKey="m" series={both} height={260} /> },
      { slug: "forecast-chart", name: "Forecast Chart", answers: "Where is it heading?", chart: <ForecastDemo /> },
      { slug: "candlestick-chart", name: "Candlestick Chart", answers: "How did the price move?", wide: true, chart: <CandlestickDemo /> },
      { slug: "live-chart", name: "Live Chart", answers: "What's happening right now?", chart: <LiveDemo /> },
      { slug: "rank-chart", name: "Rank Chart", answers: "Who overtook whom?", chart: <RankDemo /> },
      { slug: "mini-charts", name: "Mini Charts", answers: "How is each one doing?", wide: true, chart: <MiniDemo /> },
    ],
  },
  {
    group: "Compare",
    items: [
      { slug: "chart", name: "Bar Chart", answers: "Which one is bigger?", chart: <Chart type="bar" title="Shop and website" data={sales} xKey="m" series={both} height={260} /> },
      { slug: "bar-list", name: "Bar List", answers: "What's on top?", chart: <BarList title="Top pages" valueLabel="Visits" limit={5} data={topPages} /> },
      { slug: "dumbbell-chart", name: "Dumbbell Chart", answers: "Did it get better?", chart: <DumbbellDemo /> },
      { slug: "bullet-chart", name: "Bullet Chart", answers: "Did we hit the target?", chart: <BulletDemo /> },
      { slug: "opinion-chart", name: "Opinion Chart", answers: "What do people think?", wide: true, chart: <OpinionDemo /> },
      { slug: "radar-chart", name: "Radar Chart", answers: "Strong and weak sides?", chart: <RadarDemo /> },
      { slug: "radial-rings", name: "Radial Rings", answers: "How close are the goals?", chart: <RadialRings title="Today's goals" rings={[{ label: "Orders packed", value: 42, max: 50 }, { label: "Designs proofed", value: 8, max: 12 }, { label: "Emails answered", value: 19, max: 20 }]} /> },
    ],
  },
  {
    group: "Parts of a whole",
    items: [
      { slug: "donut-chart", name: "Donut Chart", answers: "What share does each part have?", chart: <DonutChart title="How people pay" centerLabel="Orders" data={[{ label: "Card", value: 620 }, { label: "Bank transfer", value: 210 }, { label: "Gift card", value: 95 }, { label: "Cash", value: 60 }]} /> },
      { slug: "pie-chart", name: "Pie Chart", answers: "Is it more than half?", chart: <PieChart title="Where orders come from" data={[{ label: "Website", value: 640 }, { label: "Shop", value: 290 }, { label: "Phone", value: 80 }]} /> },
      { slug: "bar-segment", name: "Bar Segment", answers: "What's using the space?", chart: <BarSegment title="Storage" description="100 GB plan" max={100} valueFormat={gb} data={storage} /> },
      { slug: "sunburst-chart", name: "Sunburst Chart", answers: "What's inside each part?", chart: <SunburstDemo /> },
      { slug: "treemap", name: "Treemap", answers: "What are all the parts?", wide: true, chart: <TreemapDemo /> },
      { slug: "waterfall-chart", name: "Waterfall Chart", answers: "How did we get to this number?", wide: true, chart: <WaterfallDemo /> },
    ],
  },
  {
    group: "Patterns",
    items: [
      { slug: "scatter-chart", name: "Scatter Chart", answers: "Do these two go together?", chart: <ScatterDemo /> },
      { slug: "histogram", name: "Histogram", answers: "What's normal?", chart: <HistogramDemo /> },
      { slug: "box-plot", name: "Box Plot", answers: "How much does it vary?", chart: <BoxPlotDemo /> },
      { slug: "clock-chart", name: "Clock Chart", answers: "What time of day?", chart: <ClockDemo /> },
      { slug: "heat-grid", name: "Heat Grid", answers: "When is it busy?", wide: true, chart: <HeatGridDemo /> },
      { slug: "cohort-chart", name: "Cohort Chart", answers: "Do people come back?", wide: true, chart: <CohortDemo /> },
    ],
  },
  {
    group: "Flow and place",
    items: [
      { slug: "world-map", name: "World Map", answers: "Where in the world?", wide: true, chart: <MapDemo /> },
      { slug: "sankey-chart", name: "Sankey Chart", answers: "Where does it flow to?", wide: true, chart: <SankeyChart title="Where the money goes" valueFormat={eur} links={[{ source: "Shop", target: "Income", value: 5200 }, { source: "Website", target: "Income", value: 7400 }, { source: "Income", target: "Materials", value: 4100 }, { source: "Income", target: "Rent", value: 2900 }, { source: "Income", target: "Wages", value: 3800 }, { source: "Income", target: "Saved", value: 1800 }]} /> },
      { slug: "funnel-chart", name: "Funnel Chart", answers: "Where do people drop off?", chart: <FunnelChart title="From visit to order" steps={[{ label: "Visited", value: 12400 }, { label: "Added to cart", value: 3100 }, { label: "Checkout", value: 1420 }, { label: "Ordered", value: 960 }]} /> },
      { slug: "chord-chart", name: "Chord Chart", answers: "What goes back and forth?", chart: <ChordDemo /> },
    ],
  },
  {
    group: "One number",
    items: [
      { slug: "gauge", name: "Gauge", answers: "Is this number good?", chart: <Gauge title="Shop health score" description="Reviews, refunds and on-time shipping" value={86} /> },
    ],
  },
];
