import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Carousel, Chart, DataTable, Field, FloatingPanel, QrCode, RichTextEditor, type DataTableColumn } from "@yaykit/ui";

const meta = {
  title: "Batch 11/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-3xl flex-col items-start gap-8"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const months = [
  { month: "Jan", holo: 120, matte: 80 },
  { month: "Feb", holo: 150, matte: 95 },
  { month: "Mar", holo: 135, matte: 130 },
  { month: "Apr", holo: 190, matte: 125 },
];
const series = [{ key: "holo", label: "Holo" }, { key: "matte", label: "Matte" }];

export const Charts: Story = {
  render: () => (
    <>
      <Chart className="w-full" type="bar" title="Packs sold" data={months} xKey="month" series={series} />
      <Chart className="w-full" type="line" title="Packs sold (line)" data={months} xKey="month" series={series} />
      <Chart className="w-full" type="area" title="Holo packs" data={months} xKey="month" series={[series[0]!]} />
    </>
  ),
};

type Row = { id: string; name: string; qty: number };
const rows: Row[] = ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay", "Gus"].map((name, i) => ({ id: String(i), name, qty: (i * 13) % 40 }));
const cols: DataTableColumn<Row>[] = [
  { key: "name", header: "Name", sortable: true, searchable: true },
  { key: "qty", header: "Qty", sortable: true, align: "end" },
];

export const Table: Story = {
  render: () => <DataTable className="w-full" data={rows} columns={cols} rowKey={(r) => r.id} caption="Orders" defaultPageSize={5} selectable />,
};

export const CarouselStory: Story = {
  name: "Carousel",
  render: () => (
    <Carousel label="Promos" className="w-full">
      {["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success"].map((c, i) => (
        <div key={c} className={`grid h-40 place-items-center rounded-card font-display text-2xl font-extrabold ${c}`}>Slide {i + 1}</div>
      ))}
    </Carousel>
  ),
};

const PanelStory = () => {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative h-72 w-full rounded-card border-2 border-dashed border-line bg-sunken">
      {!open ? <Button className="m-4" onClick={() => setOpen(true)}>Open</Button> : null}
      <FloatingPanel inline open={open} onOpenChange={setOpen} title="Notes" defaultPosition={{ x: 20, y: 20 }}>
        <p className="text-sm">Drag, resize, minimise.</p>
      </FloatingPanel>
    </div>
  );
};
export const Panel: Story = { render: () => <PanelStory /> };

export const Qr: Story = {
  name: "QR Code",
  render: () => (
    <div className="flex gap-8">
      <QrCode value="https://yaykit.dev" caption="yaykit.dev" />
      <QrCode value="https://yaykit.dev/packs" logo="Y" />
    </div>
  ),
};

export const Editor: Story = {
  render: () => (
    <Field label="Description" className="w-full">
      <RichTextEditor defaultValue="<p>Hello <b>world</b></p>" />
    </Field>
  ),
};
