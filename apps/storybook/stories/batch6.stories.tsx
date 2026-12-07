import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CodeBlock,
  Combobox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Field,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  ScrollArea,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TagsInput,
} from "@yaykit/ui";

const meta = {
  title: "Batch 6/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-2xl flex-col items-start gap-6"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TableStory: Story = {
  name: "Table",
  render: () => (
    <Table aria-label="Packs">
      <TableHeader>
        <TableRow>
          <TableHead sort="ascending">Pack</TableHead>
          <TableHead>Stickers</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow><TableCell>Summer</TableCell><TableCell>12</TableCell></TableRow>
        <TableRow data-state="selected"><TableCell>Smug cats</TableCell><TableCell>8</TableCell></TableRow>
      </TableBody>
    </Table>
  ),
};

export const Inputs: Story = {
  name: "Tags Input & Combobox",
  render: () => (
    <>
      <Field label="Keywords"><TagsInput defaultValue={["cats", "pizza"]} max={5} /></Field>
      <Field label="Country">
        <Combobox options={[{ value: "am", label: "Armenia" }, { value: "jp", label: "Japan" }, { value: "ke", label: "Kenya" }]} />
      </Field>
    </>
  ),
};

export const CommandStory: Story = {
  name: "Command",
  render: () => (
    <Command label="Commands" className="max-w-sm">
      <CommandInput />
      <CommandList>
        <CommandEmpty>Nothing found.</CommandEmpty>
        <CommandGroup heading="Packs">
          <CommandItem>New pack</CommandItem>
          <CommandItem>Delete pack</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
};

export const Menus: Story = {
  name: "Context Menu & Menubar",
  render: () => (
    <>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent><MenubarItem>New</MenubarItem></MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
        </MenubarMenu>
      </Menubar>
      <ContextMenu>
        <ContextMenuTrigger className="grid h-32 w-72 place-items-center rounded-card border-2 border-dashed border-line">Right-click</ContextMenuTrigger>
        <ContextMenuContent><ContextMenuItem>Copy</ContextMenuItem></ContextMenuContent>
      </ContextMenu>
    </>
  ),
};

export const Utilities: Story = {
  name: "Scroll Area & Code Block",
  render: () => (
    <>
      <ScrollArea className="h-40 w-72 rounded-card border-2 border-line" aria-label="List">
        <div className="p-4">{Array.from({ length: 15 }, (_, i) => <p key={i}>Row {i + 1}</p>)}</div>
      </ScrollArea>
      <CodeBlock filename="hello.ts" lineNumbers highlight={[2]} code={"const a = 1;\nconst yay = true;"} />
    </>
  ),
};
