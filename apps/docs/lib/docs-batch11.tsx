"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Carousel,
  Chart,
  DataTable,
  Field,
  FloatingPanel,
  QrCode,
  RichTextEditor,
  type DataTableColumn,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const months = [
  { month: "Jan", holo: 120, matte: 80, vinyl: 45 },
  { month: "Feb", holo: 150, matte: 95, vinyl: 60 },
  { month: "Mar", holo: 135, matte: 130, vinyl: 72 },
  { month: "Apr", holo: 190, matte: 125, vinyl: 88 },
  { month: "May", holo: 240, matte: 160, vinyl: 110 },
  { month: "Jun", holo: 210, matte: 180, vinyl: 140 },
];

type Order = { id: string; customer: string; pack: string; qty: number; status: "Printed" | "Shipped" | "Queued" };
const orders: Order[] = [
  ["Ana Perez", "Holo cats", 40, "Shipped"],
  ["Ben Okafor", "Matte foxes", 12, "Queued"],
  ["Cleo Martin", "Vinyl suns", 25, "Printed"],
  ["Dev Rao", "Holo cats", 8, "Shipped"],
  ["Eli Novak", "Glitter stars", 60, "Printed"],
  ["Fay Lindqvist", "Matte foxes", 15, "Shipped"],
  ["Gus Moreno", "Vinyl suns", 30, "Queued"],
  ["Hana Sato", "Glitter stars", 22, "Shipped"],
  ["Ivo Kovač", "Holo cats", 5, "Printed"],
  ["Jin Park", "Vinyl suns", 18, "Shipped"],
  ["Kai Müller", "Matte foxes", 50, "Queued"],
  ["Lu Wen", "Glitter stars", 9, "Shipped"],
].map(([customer, pack, qty, status], i) => ({ id: `YAY-${1040 + i}`, customer, pack, qty, status }) as Order);

const tone = { Shipped: "mint", Printed: "sunny", Queued: "paper" } as const;
const orderCols: DataTableColumn<Order>[] = [
  { key: "id", header: "Order", sortable: true, searchable: true, className: "font-mono text-xs" },
  { key: "customer", header: "Customer", sortable: true, searchable: true },
  { key: "pack", header: "Pack", searchable: true },
  { key: "qty", header: "Qty", sortable: true, align: "end" },
  { key: "status", header: "Status", sortable: true, cell: (o) => <Badge variant={tone[o.status]}>{o.status}</Badge> },
];

const TableDemo = () => {
  const [sel, setSel] = useState<string[]>([]);
  return (
    <DataTable
      className="w-full"
      data={orders}
      columns={orderCols}
      rowKey={(o) => o.id}
      caption="Sticker orders"
      defaultPageSize={5}
      selectable
      selected={sel}
      onSelectedChange={setSel}
      toolbar={sel.length ? <Button size="sm" variant="paper" onClick={() => setSel([])}>Clear {sel.length}</Button> : null}
    />
  );
};

const slides = [
  { bg: "bg-primary text-on-primary", t: "Holo season", s: "New shiny packs every Friday." },
  { bg: "bg-accent text-on-accent", t: "Print your own", s: "Upload art, we die-cut it." },
  { bg: "bg-success text-on-success", t: "Free shipping", s: "On orders over 20 stickers." },
  { bg: "bg-sky text-ink", t: "Sticker swaps", s: "Trade doubles with friends." },
];
const Slide = ({ s }: { s: (typeof slides)[number] }) => (
  <div className={`grid min-h-48 content-center rounded-card p-6 text-center wrap-break-word max-sm:p-3 ${s.bg}`}>
    <p className="font-display text-xl font-extrabold sm:text-3xl">{s.t}</p>
    <p className="mt-1 font-medium opacity-90">{s.s}</p>
  </div>
);

const PanelDemo = () => {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-card border-2 border-dashed border-line bg-sunken">
      {!open ? (
        <div className="grid h-full place-items-center">
          <Button onClick={() => setOpen(true)}>Open notes</Button>
        </div>
      ) : null}
      <FloatingPanel inline open={open} onOpenChange={setOpen} title="Sticker notes" defaultPosition={{ x: 24, y: 24 }} defaultSize={{ width: 280, height: 200 }}>
        <p className="text-sm">Drag me by the title, resize from the corner, or use the arrow keys on either.</p>
      </FloatingPanel>
    </div>
  );
};

const EditorDemo = () => {
  const [html, setHtml] = useState("<p>Our <b>holo</b> pack is <i>back</i>!</p><ul><li>12 cats</li><li>8 foxes</li></ul>");
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Field label="Pack description" hint="Select text and press ⌘B, or use the toolbar.">
        <RichTextEditor defaultValue={html} onValueChange={setHtml} />
      </Field>
      <details className="text-xs text-fg-muted">
        <summary className="cursor-pointer font-semibold">HTML output</summary>
        <pre className="mt-2 overflow-x-auto rounded-[10px] bg-sunken p-3 whitespace-pre-wrap">{html}</pre>
      </details>
    </div>
  );
};

export const batch11Docs: Record<string, ComponentDoc> = {
  chart: {
    importLine: `import { Chart } from "@yaykit/ui";`,
    sections: [
      {
        id: "bar",
        title: "Bar",
        description: "Hover or focus the chart and use ← → to read each month. The colours are checked for colour-blind safety.",
        code: `<Chart
  type="bar"
  title="Packs sold"
  data={months}
  xKey="month"
  series={[{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }]}
/>`,
        render: () => <Chart className="w-full" type="bar" title="Packs sold" description="Holo vs matte, first half of the year" data={months} xKey="month" series={[{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }]} />,
      },
      {
        id: "line",
        title: "Line",
        description: "With up to four lines, each one is labelled at its end — no hunting in the legend.",
        code: `<Chart type="line" title="Packs sold" data={months} xKey="month" series={[…3 series]} />`,
        render: () => <Chart className="w-full" type="line" title="Packs sold by finish" data={months} xKey="month" series={[{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }, { key: "vinyl", label: "Vinyl" }]} />,
      },
      {
        id: "stacked",
        title: "Stacked bars",
        description: "Series sit on top of each other, with a thin gap between segments.",
        code: `<Chart type="bar" stacked title="Packs by finish" data={months} xKey="month" series={[…]} />`,
        render: () => <Chart className="w-full" type="bar" stacked title="Packs by finish" data={months} xKey="month" series={[{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }, { key: "vinyl", label: "Vinyl" }]} />,
      },
      {
        id: "area",
        title: "Area, one series",
        description: "A single series needs no legend — the title names it.",
        code: `<Chart type="area" title="Holo packs" series={[{ key: "holo", label: "Holo" }]} … />`,
        render: () => <Chart className="w-full" type="area" title="Holo packs sold" data={months} xKey="month" series={[{ key: "holo", label: "Holo" }]} height={220} />,
      },
    ],
    a11y: [
      "The SVG is an image named by the title; every value is also in a real table (“Show data as a table”).",
      "Focusable: ← → Home End move the readout, which is announced politely. Escape clears it.",
      "Identity never relies on colour alone — legend plus direct labels; palette validated for colour-vision deficiency in light and dark.",
    ],
    props: [
      { name: "type", type: `"bar" | "line" | "area"`, default: `"bar"`, description: "Chart form." },
      { name: "data", type: "Record<string, string | number>[]", description: "Rows." },
      { name: "xKey", type: "string", description: "Field for the category axis." },
      { name: "series", type: "{ key; label }[]", description: "Up to 5 series, coloured in fixed order." },
      { name: "title", type: "string", description: "Required — names the chart." },
      { name: "valueFormat", type: "Intl.NumberFormatOptions", description: "Number formatting for axis and readout." },
      { name: "showTableToggle", type: "boolean", default: "true", description: "Show the data table disclosure." },
      { name: "stacked", type: "boolean", default: "false", description: "Bar charts: stack the series." },
    ],
  },

  "data-table": {
    importLine: `import { DataTable, type DataTableColumn } from "@yaykit/ui";`,
    sections: [
      {
        id: "orders",
        title: "Search, sort, select, page",
        description: "Click a column header to sort (asc → desc → off). Search looks only at searchable columns.",
        code: `const columns: DataTableColumn<Order>[] = [
  { key: "id", header: "Order", sortable: true, searchable: true },
  { key: "qty", header: "Qty", sortable: true, align: "end" },
  { key: "status", header: "Status", cell: (o) => <Badge>{o.status}</Badge> },
];

<DataTable data={orders} columns={columns} rowKey={(o) => o.id}
  caption="Sticker orders" selectable selected={sel} onSelectedChange={setSel} />`,
        render: () => <TableDemo />,
        align: "start",
      },
    ],
    a11y: [
      "A real <table> with a caption; sortable headers are buttons and the header carries aria-sort.",
      "Row count changes after search or paging are announced politely.",
      "Select-all only covers the current page and shows a mixed state when partly selected.",
    ],
    props: [
      { name: "data", type: "T[]", description: "Rows." },
      { name: "columns", type: "DataTableColumn<T>[]", description: "key, header, accessor?, cell?, sortable?, searchable?, align?" },
      { name: "rowKey", type: "(row: T) => string", description: "Stable id per row." },
      { name: "caption", type: "string", description: "Names the table and search box." },
      { name: "pageSizes", type: "number[]", default: "[5, 10, 25]", description: "Rows-per-page choices." },
      { name: "selectable", type: "boolean", default: "false", description: "Adds checkboxes." },
      { name: "toolbar", type: "ReactNode", description: "Extra actions next to search." },
    ],
  },

  carousel: {
    importLine: `import { Carousel } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Swipe or step",
        description: "Swipe, scroll, use the round buttons, the dots, or ← → when the track has focus.",
        code: `<Carousel label="What's new">
  <Slide />
  <Slide />
</Carousel>`,
        render: () => (
          <Carousel label="What's new" className="w-full max-w-xl">
            {slides.map((s) => <Slide key={s.t} s={s} />)}
          </Carousel>
        ),
      },
      {
        id: "multi",
        title: "Several per view, autoplay",
        description: "Autoplay pauses on hover, on focus, with the pause button, and never runs under reduced motion.",
        code: `<Carousel label="Promos" perView={2} autoplay={4000} loop>…</Carousel>`,
        render: () => (
          <Carousel label="Promos" perView={2} autoplay={4000} loop className="w-full">
            {slides.map((s) => <Slide key={s.t} s={s} />)}
          </Carousel>
        ),
      },      {
        id: "stage",
        title: "Centre stage",
        description: "The current slide is full size; its neighbours grow as you drag them in.",
        code: `<Carousel label="Sticker packs" perView={1.7} scale={0.8} counter>…</Carousel>`,
        render: () => (
          <Carousel label="Sticker packs" perView={1.7} scale={0.8} counter className="w-full">
            {slides.map((s) => <Slide key={s.t} s={s} />)}
          </Carousel>
        ),
      },
      {
        id: "vertical",
        title: "Up and down",
        code: `<Carousel label="News" orientation="vertical" height="13rem">…</Carousel>`,
        render: () => (
          <Carousel label="News" orientation="vertical" height="13rem" className="w-full max-w-md">
            {slides.map((s) => <Slide key={s.t} s={s} />)}
          </Carousel>
        ),
      },
    ],
    a11y: [
      "Sizes, dots and the counter follow the scroll. Reduced motion keeps every slide full size.",
      "Region with aria-roledescription “carousel”; each slide is a group named “2 of 4”.",
      "The current dot has aria-current; autoplay has a visible pause control (WCAG 2.2.2).",
    ],
    props: [
      { name: "label", type: "string", description: "Names the carousel." },
      { name: "perView", type: "number", default: "1", description: "Slides visible at once." },
      { name: "autoplay", type: "number", description: "Milliseconds between slides." },
      { name: "loop", type: "boolean", default: "false", description: "Wrap around at the ends." },
      { name: "scale", type: "number", description: "Centres the current slide and shrinks its neighbours, e.g. 0.8." },
      { name: "counter", type: "boolean", default: "false", description: "Show “2 / 4” by the dots." },
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Which way it moves. Vertical uses ↑ ↓." },
      { name: "height", type: "string", default: `"20rem"`, description: "Height of the slide area when vertical." },
      { name: "labels", type: "object", description: "Translate the control labels." },
    ],
  },

  "floating-panel": {
    importLine: `import { FloatingPanel } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Drag, resize, minimise",
        description: "Shown inside a box here with inline; normally it floats over the whole page.",
        code: `<FloatingPanel open={open} onOpenChange={setOpen} title="Sticker notes">
  …
</FloatingPanel>`,
        render: () => <PanelDemo />,
        align: "start",
      },
    ],
    a11y: [
      "A non-modal dialog — the page behind stays usable.",
      "Title bar and resize grip are focusable: arrows move/resize by 10px, Shift by 40px.",
      "Escape closes it when onOpenChange is given.",
    ],
    props: [
      { name: "open", type: "boolean", description: "Shown or not." },
      { name: "onOpenChange", type: "(open) => void", description: "Adds the close button and Escape." },
      { name: "title", type: "ReactNode", description: "Title bar text." },
      { name: "defaultPosition", type: "{ x; y }", description: "Starting spot." },
      { name: "defaultSize / minSize", type: "{ width; height }", description: "Size limits." },
      { name: "inline", type: "boolean", default: "false", description: "Position inside the parent instead of the viewport." },
    ],
  },

  "qr-code": {
    importLine: `import { QrCode } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Link to code",
        description: "Our own encoder, tested against a real QR reader. Always dark on white so phones can scan it, even in dark mode.",
        code: `<QrCode value="https://yaykit.dev" caption="yaykit.dev" />
<QrCode value="https://yaykit.dev/packs" logo="Y" />`,
        render: () => (
          <div className="flex flex-wrap items-start justify-center gap-10">
            <QrCode value="https://yaykit.dev" caption="yaykit.dev" />
            <QrCode value="https://yaykit.dev/packs/holo-cats" logo="Y" caption="With a logo (switches to level H)" />
          </div>
        ),
      },
    ],
    a11y: ["An image named “QR code for …” — always print the link as text nearby for people who can't scan.", "Too-long text shows an error alert instead of a broken code."],
    props: [
      { name: "value", type: "string", description: "Text or URL to encode (up to ~270 bytes)." },
      { name: "size", type: "number", default: "176", description: "Pixels." },
      { name: "level", type: `"L" | "M" | "Q" | "H"`, default: `"M"`, description: "Error correction." },
      { name: "logo", type: "ReactNode", description: "Centre sticker; forces level H." },
      { name: "caption", type: "ReactNode", description: "Text under the code." },
    ],
  },

  "rich-text-editor": {
    importLine: `import { RichTextEditor } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Write with formatting",
        description: "Bold, italic, strike, heading, lists, quote, links, undo. Paste comes in as plain text.",
        code: `<Field label="Pack description">
  <RichTextEditor defaultValue={html} onValueChange={setHtml} />
</Field>`,
        render: () => <EditorDemo />,
      },
    ],
    a11y: [
      "A multiline textbox, labelled by its Field.",
      "Alt+F10 jumps to the toolbar; arrows move along it, toggles use aria-pressed, Escape goes back to the text.",
      "Output is HTML — always sanitise it on the server before showing it to others.",
    ],
    props: [
      { name: "defaultValue", type: "string", description: "Starting HTML." },
      { name: "onValueChange", type: "(html: string) => void", description: "Called on every edit." },
      { name: "placeholder", type: "string", default: `"Write something…"`, description: "Shown when empty." },
      { name: "label", type: "string", description: "Accessible name outside a Field." },
      { name: "minHeight", type: "string", default: `"10rem"`, description: "Editor height." },
    ],
  },
};
