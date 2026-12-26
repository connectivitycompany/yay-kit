"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarStatus,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
  Skeleton,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  toast,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const ConfirmDelete = () => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="paper">Delete pack…</Button>
      </DialogTrigger>
      <DialogContent hideClose>
        <DialogHeader>
          <DialogTitle>Delete “Summer stickers”?</DialogTitle>
          <DialogDescription>All 12 stickers go with it. This can’t be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="paper">Keep it</Button>
          </DialogClose>
          <Button
            onClick={() => {
              setOpen(false);
              toast.danger("Pack deleted");
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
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
        <DropdownMenuItem onSelect={() => toast("Renaming…")}>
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
          <DropdownMenuRadioItem value="lg">Large</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={() => toast.danger("Pack deleted")}>
          Delete pack
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const tones = ["tomato", "sunny", "mint", "sky", "berry"] as const;

export const displayOverlayDocs: Record<string, ComponentDoc> = {
  dialog: {
    importLine: `import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "form",
        title: "With a form",
        code: `<Dialog>
  <DialogTrigger asChild>
    <Button>Name your pack</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Name your sticker pack</DialogTitle>
      <DialogDescription>You can rename it later.</DialogDescription>
    </DialogHeader>
    <Field label="Pack name"><Input /></Field>
    <DialogFooter>
      <DialogClose asChild><Button variant="paper">Cancel</Button></DialogClose>
      <DialogClose asChild><Button>Save</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
        render: () => (
          <Dialog>
            <DialogTrigger asChild>
              <Button>Name your pack</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Name your sticker pack</DialogTitle>
                <DialogDescription>You can rename it later.</DialogDescription>
              </DialogHeader>
              <Field label="Pack name"><Input placeholder="Summer stickers" /></Field>
              <DialogFooter>
                <DialogClose asChild><Button variant="paper">Cancel</Button></DialogClose>
                <DialogClose asChild><Button>Save</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ),
      },
      {
        id: "confirm",
        title: "Confirm a destructive action",
        description: "Hide the corner close button and make both choices explicit. (A dedicated Alert Dialog is on the way.)",
        code: `<DialogContent hideClose>
  <DialogTitle>Delete “Summer stickers”?</DialogTitle>
  <DialogDescription>This can’t be undone.</DialogDescription>
  <DialogFooter>
    <DialogClose asChild><Button variant="paper">Keep it</Button></DialogClose>
    <Button onClick={handleDelete}>Delete</Button>
  </DialogFooter>
</DialogContent>`,
        render: () => <ConfirmDelete />,
      },
    ],
    a11y: [
      "role=\"dialog\", named by DialogTitle and described by DialogDescription.",
      "Focus moves inside on open and is trapped there; Escape or an outside click closes it.",
      "Focus returns to the button that opened it.",
      "The page behind is hidden from screen readers while it's open.",
    ],
    props: [
      { name: "open / defaultOpen", type: "boolean", description: "Whether it's open (on Dialog)." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on open/close (on Dialog)." },
      { name: "hideClose", type: "boolean", default: "false", description: "Hide the corner close sticker." },
      { name: "closeLabel", type: "string", default: `"Close"`, description: "Accessible name of the close button." },
    ],
    propsFor: "DialogContent",
  },

  popover: {
    importLine: `import { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Settings popover",
        code: `<Popover>
  <PopoverTrigger asChild>
    <Button variant="paper">Share settings</Button>
  </PopoverTrigger>
  <PopoverContent>
    <Label htmlFor="dl">Allow downloads</Label>
    <Switch id="dl" defaultChecked />
  </PopoverContent>
</Popover>`,
        render: () => (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="paper">Share settings</Button>
            </PopoverTrigger>
            <PopoverContent className="flex flex-col gap-4">
              <p className="font-display text-lg font-extrabold">Share this pack</p>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="pod-dl">Allow downloads</Label>
                <Switch id="pod-dl" defaultChecked />
              </div>
              <PopoverClose asChild>
                <Button size="sm" variant="mint" className="self-end">Done</Button>
              </PopoverClose>
            </PopoverContent>
          </Popover>
        ),
      },
      {
        id: "sides",
        title: "Placement",
        code: `<PopoverContent side="right" align="start">…</PopoverContent>`,
        render: () => (
          <>
            {(["top", "right", "bottom"] as const).map((side) => (
              <Popover key={side}>
                <PopoverTrigger asChild>
                  <Button variant="paper" size="sm">{side}</Button>
                </PopoverTrigger>
                <PopoverContent side={side} className="w-56">
                  <p className="text-sm">Popping off the {side}.</p>
                </PopoverContent>
              </Popover>
            ))}
          </>
        ),
      },
    ],
    a11y: ["Focus moves into the popover; Escape closes it and returns focus.", "The trigger gets aria-expanded and aria-controls."],
    props: [
      { name: "side", type: `"top" | "right" | "bottom" | "left"`, default: `"bottom"`, description: "Preferred side; flips if there's no room." },
      { name: "align", type: `"start" | "center" | "end"`, default: `"center"`, description: "Alignment along the trigger." },
      { name: "arrow", type: "boolean", default: "true", description: "Show the pointer tab." },
    ],
    propsFor: "PopoverContent",
  },

  tooltip: {
    importLine: `import { Tooltip } from "@yaykit/ui";`,
    sections: [
      {
        id: "sides",
        title: "Sides",
        code: `<Tooltip content="Copy link" side="top">
  <Button>Top</Button>
</Tooltip>`,
        render: () => (
          <>
            {(["top", "right", "bottom", "left"] as const).map((side) => (
              <Tooltip key={side} content={`On the ${side}`} side={side}>
                <Button variant="paper" size="sm">{side}</Button>
              </Tooltip>
            ))}
          </>
        ),
      },
    ],
    a11y: [
      "Opens on hover and on keyboard focus; Escape closes it.",
      "Only for short extra hints — never put the only copy of important info in a tooltip.",
      "Once one has opened, the next one nearby shows without waiting.",
      "Touch screens can't hover: use a Toggle Tip there.",
    ],
    props: [
      { name: "content", type: "ReactNode", description: "Required. What the tooltip says." },
      { name: "side", type: `"top" | "right" | "bottom" | "left"`, default: `"top"`, description: "Preferred side." },
      { name: "align", type: `"start" | "center" | "end"`, default: `"center"`, description: "Alignment." },
      { name: "delayDuration", type: "number", description: "Wait before it opens, in ms. TooltipProvider sets it for many at once." },
    ],
  },

  "dropdown-menu": {
    importLine: `import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut,
  DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "full",
        title: "Everything at once",
        description: "Labels, shortcuts, a submenu, checkbox and radio items, and a danger item.",
        code: `<DropdownMenu>
  <DropdownMenuTrigger asChild><Button>Pack actions</Button></DropdownMenuTrigger>
  <DropdownMenuContent align="start">
    <DropdownMenuLabel>Pack</DropdownMenuLabel>
    <DropdownMenuItem>Rename <DropdownMenuShortcut>⌘R</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>Export as…</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>…</DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuSeparator />
    <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Cutting grid</DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem tone="danger">Delete pack</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
        render: () => <MenuDemo />,
      },
    ],
    a11y: [
      "Opens with Enter, Space or ArrowDown; arrows move, typing jumps to an item.",
      "ArrowRight opens a submenu, ArrowLeft closes it; Escape closes the menu and returns focus.",
      "Checkbox and radio items announce their checked state.",
    ],
    props: [
      { name: "tone", type: `"default" | "danger"`, default: `"default"`, description: "Danger turns the highlight tomato (on DropdownMenuItem)." },
      { name: "inset", type: "boolean", description: "Indent to line up with checkbox/radio items." },
      { name: "onSelect", type: "(event) => void", description: "Runs when the item is chosen." },
      { name: "disabled", type: "boolean", description: "Skipped by keyboard, can't be chosen." },
    ],
    propsFor: "DropdownMenuItem",
  },

  tabs: {
    importLine: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Basic",
        code: `<Tabs defaultValue="design">
  <TabsList aria-label="Pack sections">
    <TabsTrigger value="design">Design</TabsTrigger>
    <TabsTrigger value="print">Print</TabsTrigger>
  </TabsList>
  <TabsContent value="design">…</TabsContent>
  <TabsContent value="print">…</TabsContent>
</Tabs>`,
        align: "start",
        render: () => (
          <Tabs defaultValue="design" className="w-full max-w-md">
            <TabsList aria-label="Pack sections">
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="print">Print</TabsTrigger>
              <TabsTrigger value="ship">Ship</TabsTrigger>
            </TabsList>
            <TabsContent value="design" className="text-fg-muted">Draw the stickers and pick a finish.</TabsContent>
            <TabsContent value="print" className="text-fg-muted">Each sheet holds up to 24 stickers.</TabsContent>
            <TabsContent value="ship" className="text-fg-muted">Ships flat in a recycled envelope.</TabsContent>
          </Tabs>
        ),
      },
      {
        id: "vertical",
        title: "Vertical",
        code: `<Tabs orientation="vertical" defaultValue="profile">…</Tabs>`,
        align: "start",
        render: () => (
          <Tabs orientation="vertical" defaultValue="profile" className="w-full max-w-md">
            <TabsList aria-label="Settings">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              <TabsTrigger value="alerts">Alerts</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="text-fg-muted">Your name and avatar.</TabsContent>
            <TabsContent value="billing" className="text-fg-muted">Cards and invoices.</TabsContent>
            <TabsContent value="alerts" className="text-fg-muted">What we email you about.</TabsContent>
          </Tabs>
        ),
      },
    ],
    a11y: ["Tab enters the list, arrow keys switch tabs, Home/End jump to the ends.", "Each panel is labelled by its tab."],
    props: [
      { name: "value / defaultValue", type: "string", description: "Active tab." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when the tab changes." },
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Layout and arrow-key direction." },
      { name: "activationMode", type: `"automatic" | "manual"`, default: `"automatic"`, description: "Switch on focus, or only on Enter/Space." },
    ],
    propsFor: "Tabs",
  },

  toast: {
    importLine: `import { Toaster, toast } from "@yaykit/ui";`,
    sections: [
      {
        id: "tones",
        title: "Tones",
        description: "Put <Toaster /> once in your root layout, then call toast() from anywhere.",
        code: `toast("Draft saved");
toast.success("Yay! Pack published", { description: "12 stickers are live." });
toast.sunny("New sticker unlocked");
toast.danger("Upload failed");`,
        render: () => (
          <>
            <Button variant="paper" onClick={() => toast("Draft saved")}>Plain</Button>
            <Button variant="mint" onClick={() => toast.success("Yay! Pack published", { description: "12 stickers are live." })}>Success</Button>
            <Button variant="sunny" onClick={() => toast.sunny("New sticker unlocked")}>Sunny</Button>
            <Button onClick={() => toast.danger("Upload failed")}>Danger</Button>
          </>
        ),
      },
      {
        id: "action",
        title: "With an action",
        code: `toast.danger("Upload failed", {
  description: "The file is bigger than 10 MB.",
  action: { label: "Try again", onClick: retry },
});`,
        render: () => (
          <Button
            onClick={() =>
              toast.danger("Upload failed", {
                description: "The file is bigger than 10 MB.",
                action: { label: "Try again", onClick: () => toast("Retrying…") },
              })
            }
          >
            Fail an upload
          </Button>
        ),
      },
    ],
    a11y: [
      "Announced politely by screen readers without stealing focus.",
      "Pauses while hovered or focused; F8 jumps to the toast area.",
      "Swipe right or press Escape (when focused) to dismiss.",
      "Don't put the only way to do something in a toast — it disappears.",
    ],
    props: [
      { name: "description", type: "ReactNode", description: "Second line of text." },
      { name: "tone", type: `"paper" | "success" | "danger" | "sunny"`, default: `"paper"`, description: "Or use toast.success() etc." },
      { name: "duration", type: "number", default: "5000", description: "ms before it closes itself." },
      { name: "action", type: "{ label, onClick, altText? }", description: "An optional button." },
    ],
    propsFor: "toast(title, options)",
  },

  spinner: {
    importLine: `import { Spinner } from "@yaykit/ui";`,
    sections: [
      {
        id: "sizes",
        title: "Sizes and tones",
        code: `<Spinner size="sm" tone="muted" />
<Spinner tone="primary" />
<Spinner size="lg" />`,
        render: () => (
          <>
            <Spinner size="sm" tone="muted" />
            <Spinner tone="primary" />
            <Spinner size="lg" />
          </>
        ),
      },
    ],
    a11y: ["role=\"status\" with a visually hidden label (default “Loading”).", "Under reduced motion it slows right down instead of stopping, so it still reads as busy."],
    props: [
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Diameter." },
      { name: "tone", type: `"current" | "primary" | "muted"`, default: `"current"`, description: "Colour." },
      { name: "label", type: "string", default: `"Loading"`, description: "What screen readers hear." },
    ],
  },

  skeleton: {
    importLine: `import { Skeleton } from "@yaykit/ui";`,
    sections: [
      {
        id: "profile",
        title: "A loading profile",
        description: "Shape it with classes so it matches the content that's coming.",
        code: `<Skeleton className="size-12 rounded-full" />
<Skeleton className="h-4 w-2/3 rounded-pill" />
<Skeleton className="h-4 w-1/2 rounded-pill" />`,
        render: () => (
          <div className="flex w-full max-w-sm items-center gap-4">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3 rounded-pill" />
              <Skeleton className="h-4 w-1/2 rounded-pill" />
            </div>
          </div>
        ),
      },
    ],
    a11y: ["Hidden from screen readers. Put aria-busy=\"true\" on the region that's loading."],
    props: [{ name: "className", type: "string", description: "Size and shape." }],
  },

  avatar: {
    importLine: `import { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarStatus } from "@yaykit/ui";`,
    sections: [
      {
        id: "sizes",
        title: "Sizes and tones",
        code: `<Avatar size="sm"><AvatarFallback tone="mint">SM</AvatarFallback></Avatar>
<Avatar size="md"><AvatarFallback tone="sky">MD</AvatarFallback></Avatar>
<Avatar size="lg"><AvatarFallback tone="tomato">LG</AvatarFallback></Avatar>`,
        render: () => (
          <>
            <Avatar size="sm"><AvatarFallback tone="mint">SM</AvatarFallback></Avatar>
            <Avatar size="md"><AvatarFallback tone="sky">MD</AvatarFallback></Avatar>
            <Avatar size="lg"><AvatarFallback tone="tomato">LG</AvatarFallback></Avatar>
          </>
        ),
      },
      {
        id: "group",
        title: "Group",
        description: "Each one is slapped on at its own angle. Hover lifts it to the front.",
        code: `<AvatarGroup>
  <Avatar><AvatarFallback tone="tomato">GM</AvatarFallback></Avatar>
  …
</AvatarGroup>`,
        render: () => (
          <AvatarGroup>
            {tones.map((t, i) => (
              <Avatar key={t} size="lg"><AvatarFallback tone={t}>{"AMLKJS"[i]}</AvatarFallback></Avatar>
            ))}
          </AvatarGroup>
        ),
      },
      {
        id: "overflow",
        title: "Group with “+N”",
        description: "Show a few faces and the real headcount.",
        code: `<AvatarGroup aria-label="Who's going" max={3} total={48}>
  …
</AvatarGroup>`,
        render: () => (
          <AvatarGroup aria-label="Who's going" max={3} total={48} size="lg">
            {tones.map((t, i) => (
              <Avatar key={t} size="lg"><AvatarFallback tone={t}>{"AMLKJS"[i]}</AvatarFallback></Avatar>
            ))}
          </AvatarGroup>
        ),
      },
      {
        id: "status",
        title: "Status dot",
        description: "Each state has its own shape, not only its own colour.",
        code: `<AvatarStatus status="busy">
  <Avatar><AvatarFallback>GM</AvatarFallback></Avatar>
</AvatarStatus>`,
        render: () => (
          <div className="flex flex-wrap items-end gap-6">
            {(["online", "away", "busy", "offline"] as const).map((st, i) => (
              <div key={st} className="flex flex-col items-center gap-2 text-sm font-semibold">
                <AvatarStatus status={st}>
                  <Avatar size="lg"><AvatarFallback tone={tones[i]}>{"ASLK"[i]}</AvatarFallback></Avatar>
                </AvatarStatus>
                <span aria-hidden="true" className="capitalize">{st}</span>
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "image",
        title: "Image with fallback",
        description: "If the image fails to load, the initials show instead.",
        code: `<Avatar>
  <AvatarImage src="/photo.jpg" alt="Gor M." />
  <AvatarFallback>GM</AvatarFallback>
</Avatar>`,
        render: () => (
          <Avatar size="lg">
            <AvatarImage src="/missing-photo.jpg" alt="Gor M." />
            <AvatarFallback tone="berry">GM</AvatarFallback>
          </Avatar>
        ),
      },
    ],
    a11y: ["Give AvatarImage a real alt (the person's name).", "Initials are text, so screen readers read them.", "The “+N” sticker is read as “45 more”; give the group an aria-label to name it.", "AvatarStatus says the state in words for screen readers (override with label)."],
    props: [
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "On Avatar." },
      { name: "tone", type: `"tomato" | "sunny" | "mint" | "sky" | "berry"`, default: `"sunny"`, description: "On AvatarFallback." },
      { name: "max / total", type: "number", description: "On AvatarGroup: show this many, count the rest as “+N”." },
      { name: "status", type: `"online" | "away" | "busy" | "offline"`, description: "On AvatarStatus." },
    ],
  },

  badge: {
    importLine: `import { Badge } from "@yaykit/ui";`,
    sections: [
      {
        id: "variants",
        title: "Variants",
        code: `<Badge variant="tomato">Hot</Badge>
<Badge variant="sunny">Beta</Badge>
<Badge variant="mint">Shipped</Badge>
<Badge variant="paper">Draft</Badge>`,
        render: () => (
          <>
            <Badge variant="tomato">Hot</Badge>
            <Badge variant="sunny">Beta</Badge>
            <Badge variant="mint">Shipped</Badge>
            <Badge variant="paper">Draft</Badge>
          </>
        ),
      },
      {
        id: "tilt",
        title: "Tilted",
        code: `<Badge tilt="left">Fresh</Badge>
<Badge tilt="right" variant="mint">New</Badge>`,
        render: () => (
          <>
            <Badge tilt="left">Fresh</Badge>
            <Badge tilt="right" variant="mint">New</Badge>
          </>
        ),
      },
    ],
    a11y: ["Plain text, so it's read as part of the content around it.", "Don't rely on its colour alone — the word carries the meaning."],
    props: [
      { name: "variant", type: `"tomato" | "sunny" | "mint" | "paper"`, default: `"sunny"`, description: "Colour." },
      { name: "tilt", type: `"left" | "right" | "none"`, default: `"none"`, description: "Resting angle." },
    ],
  },

  card: {
    importLine: `import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@yaykit/ui";`,
    sections: [
      {
        id: "anatomy",
        title: "Anatomy",
        code: `<Card>
  <CardHeader>
    <CardTitle>Summer pack</CardTitle>
    <CardDescription>12 stickers · matte</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
  <CardFooter><Button size="sm">Open</Button></CardFooter>
</Card>`,
        render: () => (
          <Card className="w-72">
            <CardHeader>
              <CardTitle>Summer pack</CardTitle>
              <CardDescription>12 stickers · matte finish</CardDescription>
            </CardHeader>
            <CardContent className="text-fg-muted">Sunshine, ice cream and one very smug cat.</CardContent>
            <CardFooter>
              <Button size="sm">Open</Button>
              <Button size="sm" variant="ghost">Share</Button>
            </CardFooter>
          </Card>
        ),
      },
      {
        id: "tilt-interactive",
        title: "Tilted and interactive",
        description: "interactive deepens the card's shadow on hover — use it when the whole card is a link.",
        code: `<Card tilt="left" interactive>…</Card>`,
        render: () => (
          <>
            {(["left", "right"] as const).map((t) => (
              <Card key={t} tilt={t} interactive className="w-60">
                <CardHeader>
                  <CardTitle>
                    <a href="#tilt-interactive" className="outline-none after:absolute after:inset-0">Tilt {t}</a>
                  </CardTitle>
                  <CardDescription>The whole card is clickable.</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </>
        ),
      },
    ],
    a11y: ["CardTitle is an h3 — keep heading levels in order on your page.", "For a clickable card, put one real link in the title and stretch it (after:absolute)."],
    props: [
      { name: "tilt", type: `"none" | "left" | "right"`, default: `"none"`, description: "Resting angle." },
      { name: "interactive", type: "boolean", default: "false", description: "Deeper shadow on hover; focus ring follows the inner link." },
    ],
  },
};
