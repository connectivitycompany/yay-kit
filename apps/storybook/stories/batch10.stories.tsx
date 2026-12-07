import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Attachment,
  ConfettiButton,
  Listbox,
  Marker,
  Message,
  MessageScroller,
  PeelReveal,
  Prose,
  Stamp,
  Sticker,
  Trace,
  TreeView,
} from "@yaykit/ui";

const meta = {
  title: "Batch 10/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-2xl flex-col items-start gap-8"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Originals: Story = {
  render: () => (
    <>
      <Sticker peel tilt="left" className="bg-primary px-5 py-3 font-display text-xl font-extrabold text-on-primary">yay!</Sticker>
      <ConfettiButton>Celebrate</ConfettiButton>
      <div className="flex gap-4"><Stamp>Approved</Stamp><Stamp tone="sold" angle="right">Sold out</Stamp></div>
      <PeelReveal cover="Peel me">YAY-42</PeelReveal>
    </>
  ),
};

export const Chat: Story = {
  name: "Chat & AI",
  render: () => (
    <>
      <MessageScroller label="Chat" className="h-60 w-full rounded-card border-2 border-line">
        <Marker>Today</Marker>
        <Message author="Ani">Hi!</Message>
        <Message side="end">Hello 👋</Message>
      </MessageScroller>
      <Attachment name="sheet.png" size={1200000} />
      <Trace steps={[{ id: "1", title: "Search", status: "done" }, { id: "2", title: "Write", status: "running" }]} />
    </>
  ),
};

export const Collections: Story = {
  name: "Listbox, Tree View, Prose",
  render: () => (
    <>
      <Listbox label="Finish" options={[{ value: "a", label: "Matte" }, { value: "b", label: "Glossy" }]} className="w-56" />
      <TreeView label="Folders" nodes={[{ id: "a", label: "Animals", children: [{ id: "c", label: "Cats" }] }, { id: "f", label: "Food" }]} defaultExpanded={["a"]} />
      <Prose><h2>Care guide</h2><p>Peel slowly.</p><ul><li>Keep dry</li></ul></Prose>
    </>
  ),
};
