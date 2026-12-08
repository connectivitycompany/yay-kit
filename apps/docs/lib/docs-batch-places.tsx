"use client";

import { useEffect, useState } from "react";
import { AmountInput, PinMap, TrackList, TransactionList, type Transaction } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const MapDemo = () => {
  const [sel, setSel] = useState<string | null>("b");
  return (
    <PinMap
      className="h-72 w-full"
      label="Stays"
      selected={sel}
      onSelect={setSel}
      pins={[
        { id: "a", x: 22, y: 30, label: "€64", name: "Garden studio, €64 a night" },
        { id: "b", x: 46, y: 52, label: "€140", name: "Flat with a view, €140 a night" },
        { id: "c", x: 72, y: 38, label: "€95", name: "Stone cabin, €95 a night" },
        { id: "d", x: 60, y: 78, label: "€79", name: "Artist's flat, €79 a night" },
      ]}
    />
  );
};

const RouteDemo = () => {
  const [p, setP] = useState(0.2);
  useEffect(() => {
    const t = setInterval(() => setP((x) => (x >= 1 ? 0 : x + 0.05)), 600);
    return () => clearInterval(t);
  }, []);
  const route = [{ x: 15, y: 20 }, { x: 35, y: 30 }, { x: 45, y: 60 }, { x: 80, y: 75 }];
  const seg = p * 3;
  const i = Math.min(2, Math.floor(seg));
  const k = seg - i;
  const c = { x: route[i]!.x + (route[i + 1]!.x - route[i]!.x) * k, y: route[i]!.y + (route[i + 1]!.y - route[i]!.y) * k };
  return (
    <PinMap
      className="h-72 w-full"
      label="Delivery"
      seed={3}
      route={route}
      routeProgress={p}
      pins={[
        { id: "shop", ...route[0]!, label: "🍋", name: "Lemon Café", tone: "place" },
        { id: "home", ...route[3]!, label: "🏠", name: "Your address", tone: "home" },
        { id: "courier", ...c, label: "🛵", name: "Your courier", tone: "courier" },
      ]}
    />
  );
};

const TracksDemo = () => {
  const [cur, setCur] = useState<string | null>("2");
  const [playing, setPlaying] = useState(true);
  return (
    <TrackList
      className="w-full max-w-md"
      label="Morning Coffee"
      current={cur}
      playing={playing}
      onPlay={(id) => { if (id === cur) setPlaying((p) => !p); else { setCur(id); setPlaying(true); } }}
      tracks={[
        { id: "1", title: "Golden Hour", artist: "Sofia & the Hills", duration: 201, art: <span className="grid size-full place-items-center bg-[#f4c7a1]">🌅</span> },
        { id: "2", title: "Apricot Trees", artist: "Leo Band", duration: 187, art: <span className="grid size-full place-items-center bg-[#c7d6a3]">🍐</span> },
        { id: "3", title: "Cherry Street", artist: "Amy Vance", duration: 212, explicit: true, art: <span className="grid size-full place-items-center bg-[#e8b4b8]">🍒</span> },
      ]}
    />
  );
};

const now = new Date(2026, 11, 7, 18, 0);
const tx: Transaction[] = [
  { id: "1", at: new Date(2026, 11, 7, 8, 42), merchant: "Lemon Café", amount: -4.2, category: "Eating out", icon: "☕" },
  { id: "2", at: new Date(2026, 11, 7, 11, 5), merchant: "Taxi", amount: -6.8, category: "Transport", icon: "🚕", pending: true },
  { id: "3", at: new Date(2026, 11, 6, 9, 0), merchant: "Salary — Lemon Studio", amount: 2400, category: "Income", icon: "💼" },
  { id: "4", at: new Date(2026, 11, 5, 14, 2), merchant: "Online shop", amount: -129, category: "Shopping", icon: "🛍️", declined: true },
];

const AmountDemo = () => {
  const [v, setV] = useState<number | null>(null);
  return <AmountInput label="How much?" currency="EUR" locale="en-IE" max={240.5} quick={[10, 25, 50]} value={v} onValueChange={setV} />;
};

export const placesDocs: Record<string, ComponentDoc> = {
  "pin-map": {
    importLine: `import { PinMap } from "@yaykit/ui";`,
    sections: [
      { id: "prices", title: "Price pins", description: "Like a stays marketplace. Press a pin to select it; pass highlighted to lift the pin of a hovered card.", code: `<PinMap label="Stays" selected={id} onSelect={setId} pins={[{ id: "a", x: 22, y: 30, label: "€64", name: "Garden studio, €64 a night" }]} />`, render: () => <MapDemo />, align: "start" },
      { id: "route", title: "Delivery route", description: "A route with progress — done is solid, the rest dashed — and a courier pin.", code: `<PinMap label="Delivery" route={points} routeProgress={0.4} pins={[shop, home, { ...courierXY, label: "🛵", name: "Your courier", tone: "courier" }]} />`, render: () => <RouteDemo />, align: "start" },
    ],
    a11y: [
      "A named group; every pin is a real button named in words (“Garden studio, €64 a night”), so the map works by Tab and by screen reader.",
      "Selected pins use aria-pressed; the route and streets are decoration (aria-hidden).",
      "No map service or API key — it's drawn in SVG. Keep the pins API and swap the drawing for a real map later.",
      "The courier's pulse stops when motion is reduced.",
    ],
    props: [
      { name: "pins", type: "MapPin[]", description: "{ id, x, y (0–100 %), label, name, tone?: price | place | courier | home }." },
      { name: "label", type: "string", description: "Names the map." },
      { name: "selected / onSelect / highlighted", type: "string", description: "Which pin is chosen; which is lifted." },
      { name: "route / routeProgress", type: "{x,y}[] / 0–1", description: "A path and how much of it is done." },
      { name: "seed", type: "number", description: "Changes the drawn streets." },
    ],
  },
  "track-list": {
    importLine: `import { TrackList, formatDuration } from "@yaykit/ui";`,
    sections: [{ id: "list", title: "A playlist", code: `<TrackList label="Morning Coffee" tracks={tracks} current={id} playing={playing} onPlay={play} />`, render: () => <TracksDemo />, align: "start" }],
    a11y: [
      "One button per row, named “Play Golden Hour by Sofia, 3 minutes 21 seconds” (or “Pause …”).",
      "The current row has aria-current; the equaliser is decoration and stops when motion is reduced.",
      "Explicit tracks say “explicit” in the name, not just an E badge.",
    ],
    props: [
      { name: "tracks", type: "Track[]", description: "{ id, title, artist, duration (s), explicit?, art? }." },
      { name: "label", type: "string", description: "Names the list." },
      { name: "current / playing / onPlay", type: "string / boolean / (id) => void", description: "Pressing the playing track should pause." },
    ],
  },
  "transaction-list": {
    importLine: `import { TransactionList } from "@yaykit/ui";`,
    sections: [{ id: "list", title: "Money in and out", code: `<TransactionList locale="en-IE" dayTotals transactions={tx} onSelect={open} />`, render: () => <TransactionList className="w-full max-w-md" locale="en-IE" now={now} dayTotals transactions={tx} onSelect={() => {}} />, align: "start" }],
    a11y: [
      "Grouped under Today / Yesterday / dates as headings.",
      "Each row says “spent” or “received” in words — never only a minus sign or green.",
      "Pending and declined are written out; declined amounts are struck through and left out of day totals.",
    ],
    props: [
      { name: "transactions", type: "Transaction[]", description: "{ id, at, merchant, amount (− = out), category?, icon?, pending?, declined? }." },
      { name: "onSelect", type: "(id) => void", description: "Makes rows buttons." },
      { name: "dayTotals", type: "boolean", description: "Shows each day's net total." },
      { name: "currency / locale / now", type: "string / string / Date", description: "Formatting and what “today” is." },
    ],
  },
  "amount-input": {
    importLine: `import { AmountInput } from "@yaykit/ui";`,
    sections: [{ id: "send", title: "Send money", description: "Try more than the balance.", code: `<AmountInput label="How much?" currency="EUR" max={balance} quick={[10, 25, 50]} value={v} onValueChange={setV} />`, render: () => <AmountDemo />, align: "start" }],
    a11y: [
      "A real labelled text input with inputMode=\"decimal\", so phones show the number pad.",
      "Takes either . or , and uses the locale's decimal sign; extra decimals are cut.",
      "Going over the balance turns the hint into an error (aria-invalid, role=alert) that says the balance.",
      "The currency is read out as its code, not just the symbol.",
    ],
    props: [
      { name: "value / onValueChange", type: "number | null", description: "Controlled." },
      { name: "label", type: "string", description: "Required." },
      { name: "currency / locale", type: "string", description: "Symbol, its side and the decimal sign." },
      { name: "max / maxLabel", type: "number / string", description: "The balance, and what to call it." },
      { name: "quick", type: "number[]", description: "Quick-amount buttons." },
    ],
  },
};
