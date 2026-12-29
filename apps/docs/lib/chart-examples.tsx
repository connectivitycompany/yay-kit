"use client";

import type { ReactNode } from "react";
import { Chart, DonutChart, FunnelChart, Gauge, RadialRings, SankeyChart } from "@yaykit/ui";
import { MapDemo, RadarDemo, ScatterDemo, TreemapDemo } from "./docs-charts";

const eur = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

const sales = [{ m: "Jul", shop: 32, web: 21 }, { m: "Aug", shop: 28, web: 26 }, { m: "Sep", shop: 35, web: 34 }, { m: "Oct", shop: 31, web: 41 }, { m: "Nov", shop: 44, web: 58 }, { m: "Dec", shop: 52, web: 73 }];
const both = [{ key: "shop", label: "Shop" }, { key: "web", label: "Website" }];

/** `wide` ones take the whole row. */
export const chartGallery: { slug: string; name: string; answers: string; wide?: boolean; chart: ReactNode }[] = [
  { slug: "world-map", name: "World Map", answers: "Where in the world?", wide: true, chart: <MapDemo /> },
  { slug: "chart", name: "Chart", answers: "How does it change over time?", chart: <Chart type="area" title="Orders by month" data={sales} xKey="m" series={both} height={260} /> },
  { slug: "chart", name: "Chart", answers: "Which one is bigger?", chart: <Chart type="bar" title="Shop and website" data={sales} xKey="m" series={both} height={260} /> },
  { slug: "scatter-chart", name: "Scatter Chart", answers: "Do these two go together?", chart: <ScatterDemo /> },
  { slug: "radar-chart", name: "Radar Chart", answers: "Strong and weak sides?", chart: <RadarDemo /> },
  { slug: "treemap", name: "Treemap", answers: "What are all the parts?", wide: true, chart: <TreemapDemo /> },
  { slug: "donut-chart", name: "Donut Chart", answers: "What share does each part have?", chart: <DonutChart title="How people pay" centerLabel="Orders" data={[{ label: "Card", value: 620 }, { label: "Bank transfer", value: 210 }, { label: "Gift card", value: 95 }, { label: "Cash", value: 60 }]} /> },
  { slug: "radial-rings", name: "Radial Rings", answers: "How close are the goals?", chart: <RadialRings title="Today's goals" rings={[{ label: "Orders packed", value: 42, max: 50 }, { label: "Designs proofed", value: 8, max: 12 }, { label: "Emails answered", value: 19, max: 20 }]} /> },
  { slug: "sankey-chart", name: "Sankey Chart", answers: "Where does it flow to?", wide: true, chart: <SankeyChart title="Where the money goes" valueFormat={eur} links={[{ source: "Shop", target: "Income", value: 5200 }, { source: "Website", target: "Income", value: 7400 }, { source: "Income", target: "Materials", value: 4100 }, { source: "Income", target: "Rent", value: 2900 }, { source: "Income", target: "Wages", value: 3800 }, { source: "Income", target: "Saved", value: 1800 }]} /> },
  { slug: "funnel-chart", name: "Funnel Chart", answers: "Where do people drop off?", chart: <FunnelChart title="From visit to order" steps={[{ label: "Visited", value: 12400 }, { label: "Added to cart", value: 3100 }, { label: "Checkout", value: 1420 }, { label: "Ordered", value: 960 }]} /> },
  { slug: "gauge", name: "Gauge", answers: "Is this number good?", chart: <Gauge title="Shop health score" description="Reviews, refunds and on-time shipping" value={86} /> },
];
