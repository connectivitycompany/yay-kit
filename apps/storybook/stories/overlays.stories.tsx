import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  Input,
  Label,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Switch,
  Tooltip,
} from "@yaykit/ui";

const meta = {
  title: "Overlays/Overview",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TooltipStory: Story = {
  name: "Tooltip",
  render: () => (
    <div className="flex gap-4 p-16">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side} content={`On the ${side}`} side={side}>
          <Button variant="paper">{side}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

export const PopoverStory: Story = {
  name: "Popover",
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="paper">Share settings</Button>
      </PopoverTrigger>
      <PopoverContent className="flex flex-col gap-4">
        <p className="font-display text-lg font-extrabold">Share this pack</p>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="pp-dl">Allow downloads</Label>
          <Switch id="pp-dl" defaultChecked />
        </div>
        <PopoverClose asChild>
          <Button size="sm" variant="mint" className="self-end">Done</Button>
        </PopoverClose>
      </PopoverContent>
    </Popover>
  ),
};

const MenuDemo = () => {
  const [grid, setGrid] = useState(true);
  const [size, setSize] = useState("md");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="sunny">Pack actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Pack</DropdownMenuLabel>
        <DropdownMenuItem>
          Rename <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Export as…</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>PNG sheet</DropdownMenuItem>
            <DropdownMenuItem>SVG cut file</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
          Cutting grid
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={size} onValueChange={setSize}>
          <DropdownMenuRadioItem value="sm">Small</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="md">Medium</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger">Delete pack</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const DropdownMenuStory: Story = {
  name: "Dropdown Menu",
  render: () => <MenuDemo />,
};

export const DialogStory: Story = {
  name: "Dialog",
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Name your sticker pack</DialogTitle>
          <DialogDescription>You can rename it later.</DialogDescription>
        </DialogHeader>
        <Field label="Pack name">
          <Input placeholder="Summer stickers" />
        </Field>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="paper">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
