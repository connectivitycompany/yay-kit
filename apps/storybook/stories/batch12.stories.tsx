import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Banner,
  BottomNavigation,
  Countdown,
  DateRangePicker,
  Field,
  MasonryGallery,
  PhoneInput,
  SortableList,
  SpeedDial,
  TimePicker,
  TransferList,
} from "@yaykit/ui";

const meta = {
  title: "Batch 12/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-3xl flex-col items-start gap-8"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const dot = <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5" /></svg>;

export const SpeedDialStory: Story = {
  name: "Speed Dial",
  render: () => (
    <div className="flex h-72 items-end">
      <SpeedDial label="Quick actions" actions={[{ label: "Copy", icon: dot }, { label: "Share", icon: dot }, { label: "Print", icon: dot }]} />
    </div>
  ),
};

export const Transfer: Story = {
  render: () => <TransferList className="w-full" options={["Cats", "Foxes", "Suns", "Ferns"].map((t) => ({ value: t, label: t }))} />,
};

const NavStory = () => {
  const [v, setV] = useState("home");
  return (
    <div className="w-80 overflow-hidden rounded-card border-2 border-line">
      <div className="h-40" />
      <BottomNavigation value={v} onValueChange={setV} items={[{ value: "home", label: "Home", icon: dot }, { value: "find", label: "Find", icon: dot }, { value: "me", label: "Me", icon: dot, badge: 2 }]} />
    </div>
  );
};
export const BottomNav: Story = { render: () => <NavStory /> };

const art = (c: string, h: number) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${h}"><rect width="400" height="${h}" fill="${c}"/></svg>`)}`;
export const Gallery: Story = {
  render: () => (
    <MasonryGallery
      className="w-full"
      columns={3}
      images={[["#d7381b", 500], ["#ffc531", 300], ["#3fc1a0", 420], ["#5aa9ff", 360], ["#e2569c", 280]].map(([c, h], i) => ({ src: art(c as string, h as number), alt: `Colour ${i + 1}`, width: 400, height: h as number }))}
    />
  ),
};

export const Time: Story = {
  render: () => (
    <div className="flex gap-6">
      <Field label="24-hour"><TimePicker hourCycle={24} defaultValue="14:05" /></Field>
      <Field label="12-hour"><TimePicker hourCycle={12} defaultValue="14:05" locale="en-US" /></Field>
    </div>
  ),
};

export const Range: Story = {
  render: () => <Field label="Dates" className="w-80"><DateRangePicker /></Field>,
};

const SortStory = () => {
  const [items, setItems] = useState(["Design", "Print", "Cut", "Ship"]);
  return <SortableList className="w-80" label="Steps" items={items} getKey={(s) => s} getLabel={(s) => s} renderItem={(s) => s} onReorder={setItems} />;
};
export const Sortable: Story = { render: () => <SortStory /> };

export const Phone: Story = {
  render: () => <Field label="Phone" className="w-80"><PhoneInput defaultCountry="AM" /></Field>,
};

export const CountdownStory: Story = {
  name: "Countdown",
  render: () => <Countdown to={new Date(Date.now() + 3 * 86_400_000)} />,
};

export const BannerStory: Story = {
  name: "Banner",
  render: () => (
    <div className="w-full">
      <Banner dismissible>Holo packs are back for one week only.</Banner>
    </div>
  ),
};
