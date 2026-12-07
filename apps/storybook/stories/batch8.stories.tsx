import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Blockquote,
  ClipboardInput,
  Code,
  ColorPickerPanel,
  ColorSwatch,
  DownloadTrigger,
  Editable,
  Field,
  FileUpload,
  Heading,
  Highlight,
  Link,
  List,
  ListItem,
  Marquee,
  Rating,
  Text,
  ToggleTip,
} from "@yaykit/ui";

const meta = {
  title: "Batch 8/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-2xl flex-col items-start gap-8"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inputs: Story = {
  name: "Rating, Color, Editable, File Upload",
  render: () => (
    <>
      <Rating aria-label="Rating" defaultValue={3} />
      <div className="flex gap-2">
        <ColorSwatch color="#f0492b" name="Tomato" />
        <ColorSwatch color="#ffc531" name="Sunflower" />
      </div>
      <ColorPickerPanel />
      <Editable label="Pack name" defaultValue="Summer stickers" />
      <Field label="Designs"><FileUpload accept="image/*" /></Field>
    </>
  ),
};

export const Actions: Story = {
  name: "Toggle Tip, Clipboard, Download, Marquee",
  render: () => (
    <>
      <ToggleTip content="Shiny rainbow vinyl." />
      <ClipboardInput label="Link" value="https://yaykit.dev" />
      <DownloadTrigger data="hello" fileName="hello.txt" mimeType="text/plain">Download</DownloadTrigger>
      <Marquee label="Demo" className="w-full">
        {["One", "Two", "Three", "Four"].map((x) => <span key={x} className="rounded-[10px] border-2 border-edge bg-accent px-3 py-1">{x}</span>)}
      </Marquee>
    </>
  ),
};

export const Typography: Story = {
  render: () => (
    <>
      <Heading level={1} size="xl">Say yay</Heading>
      <Text tone="muted">Body text with a <Link href="#x">link</Link> and <Code>code</Code>.</Text>
      <Blockquote author="Ani">Stick it everywhere.</Blockquote>
      <List marker="number"><ListItem>One</ListItem><ListItem>Two</ListItem></List>
      <Highlight text="Smug cats and smug foxes" query="smug" />
    </>
  ),
};
