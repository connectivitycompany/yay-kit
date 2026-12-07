import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Calendar,
  DateInput,
  DatePicker,
  Field,
  Image,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ProgressCircle,
  Steps,
  Timeline,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@yaykit/ui";

const meta = {
  title: "Batch 7/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-2xl flex-col items-start gap-8"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const nov = (d: number) => new Date(2026, 10, d);

export const Dates: Story = {
  render: () => (
    <>
      <Calendar locale="en-GB" defaultValue={nov(27)} />
      <Calendar mode="range" locale="en-US" defaultValue={{ from: nov(10), to: nov(16) }} />
      <Field label="Delivery date"><DatePicker locale="en-GB" defaultValue={nov(27)} /></Field>
      <Field label="Birthday"><DateInput locale="en-GB" /></Field>
    </>
  ),
};

export const Progression: Story = {
  name: "Steps, Timeline, Progress Circle",
  render: () => (
    <>
      <Steps current={1} steps={[{ title: "Design" }, { title: "Print" }, { title: "Ship" }]} />
      <Timeline>
        <TimelineItem tone="mint"><TimelineTitle>Delivered</TimelineTitle><TimelineTime dateTime="2026-11-29">29 Nov</TimelineTime></TimelineItem>
        <TimelineItem><TimelineTitle>Ordered</TimelineTitle><TimelineTime dateTime="2026-11-27">27 Nov</TimelineTime></TimelineItem>
      </Timeline>
      <div className="flex gap-4">
        <ProgressCircle aria-label="A" value={70} size="lg" />
        <ProgressCircle aria-label="B" value={null} />
      </div>
    </>
  ),
};

export const Display: Story = {
  name: "Item & Image",
  render: () => (
    <>
      <Item variant="sticker" className="max-w-md">
        <ItemMedia>★</ItemMedia>
        <ItemContent><ItemTitle>Summer stickers</ItemTitle><ItemDescription>12 stickers</ItemDescription></ItemContent>
      </Item>
      <Image src="/missing.png" alt="Broken image fallback" frame="snapshot" caption="Mochi" ratio="1" containerClassName="w-44" />
    </>
  ),
};
