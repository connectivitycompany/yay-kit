"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
  ask,
  Avatar,
  AvatarFallback,
  Button,
  ButtonGroup,
  CloseButton,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHost,
  DialogTitle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Label,
  NumberInput,
  PasswordInput,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  toast,
  openDialog,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const AlignLeft = () => <I d="M4 6h16M4 12h10M4 18h13" />;
const AlignCenter = () => <I d="M4 6h16M7 12h10M5.5 18h13" />;
const AlignRight = () => <I d="M4 6h16M10 12h10M7 18h13" />;
const Star = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" /></svg>
);

const FavouriteToggle = () => {
  const [on, setOn] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Toggle pressed={on} onPressedChange={setOn}>
        <Star /> {on ? "Saved" : "Save"}
      </Toggle>
      <span className="max-w-full wrap-anywhere font-display text-sm font-bold text-fg-muted">aria-pressed = {String(on)}</span>
    </div>
  );
};

const ZoomGroup = () => {
  const [zoom, setZoom] = useState(100);
  return (
    <ButtonGroup aria-label="Zoom">
      <Button variant="paper" size="sm" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(25, z - 25))}>−</Button>
      <Button variant="paper" size="sm" className="min-w-20 tabular-nums" onClick={() => setZoom(100)}>
        {zoom}%
      </Button>
      <Button variant="paper" size="sm" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(400, z + 25))}>+</Button>
    </ButtonGroup>
  );
};

const DismissibleTip = () => {
  const [open, setOpen] = useState(true);
  return open ? (
    <div className="relative flex max-w-sm items-start gap-3 rounded-[16px] border-2 border-dashed border-line bg-surface p-4 pe-14">
      <p className="leading-relaxed">Tip: hold Shift while dragging to snap stickers to the grid.</p>
      <CloseButton size="sm" variant="paper" aria-label="Dismiss tip" className="absolute end-3 top-3" onClick={() => setOpen(false)} />
    </div>
  ) : (
    <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Bring the tip back</Button>
  );
};

const CollapsibleDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full max-w-sm">
      <div className="flex items-center justify-between gap-4">
        <p className="font-display font-bold">3 stickers in your basket</p>
        <CollapsibleTrigger asChild>
          <Button size="sm" variant="paper">{open ? "Hide" : "Show"}</Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <ul className="mt-3 flex flex-col gap-2">
          {["Smug cat", "Pizza slice", "Tiny cactus"].map((s) => (
            <li key={s} className="rounded-[12px] border-2 border-line bg-surface px-3 py-2">{s}</li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
};

const DrawerDemo = ({ side }: { side: "right" | "left" | "bottom" | "top" }) => (
  <Drawer>
    <DrawerTrigger asChild>
      <Button variant={side === "right" ? "solid" : "paper"} className="capitalize">
        {side}
      </Button>
    </DrawerTrigger>
    <DrawerContent side={side}>
      <DrawerHeader>
        <DrawerTitle>Filter stickers</DrawerTitle>
        <DrawerDescription>Pick what you want to see.</DrawerDescription>
      </DrawerHeader>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor={`d-${side}-holo`}>Holographic only</Label>
          <Switch id={`d-${side}-holo`} />
        </div>
        <div className="flex flex-col gap-3">
          <Label>Max price</Label>
          <Slider defaultValue={[30]} max={60} aria-label="Max price" />
        </div>
      </div>
      <DrawerFooter>
        <DrawerClose asChild>
          <Button variant="paper">Cancel</Button>
        </DrawerClose>
        <DrawerClose asChild>
          <Button onClick={() => toast.success("Filters applied")}>Apply</Button>
        </DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
);

const QuantityDemo = () => {
  const [qty, setQty] = useState<number | null>(2);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Field label="Quantity" hint="1 to 10 packs.">
        <NumberInput value={qty} onValueChange={setQty} min={1} max={10} />
      </Field>
      <p className="text-sm text-fg-muted">Value: <span className="font-mono text-fg">{String(qty)}</span></p>
    </div>
  );
};

const AskDemo = () => (
  <>
    <DialogHost />
    <Button
      onClick={async () => {
        const sure = await ask({ title: "Delete “Summer stickers”?", description: "All 12 stickers go with it.", action: "Delete", cancel: "Keep it", tone: "danger" });
        toast(sure ? "Pack deleted" : "Nothing happened");
      }}
    >
      Delete pack
    </Button>
  </>
);

const OpenDemo = () => (
  <>
    <DialogHost />
    <Button
      onClick={async () => {
        const size = await openDialog<string>((close) => (
          <DialogContent>
            <DialogTitle>Which size?</DialogTitle>
            <DialogDescription>You can change it until we print.</DialogDescription>
            <DialogFooter>
              <Button variant="paper" onClick={() => close("Small")}>Small</Button>
              <Button onClick={() => close("Large")}>Large</Button>
            </DialogFooter>
          </DialogContent>
        ));
        toast(size ? `${size} it is` : "No size picked");
      }}
    >
      Pick a size
    </Button>
  </>
);

export const batch4Docs: Record<string, ComponentDoc> = {
  toggle: {
    importLine: `import { Toggle } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Pressed in",
        description: "Off it sits up like a Button. On, it's pressed flat into the page and filled with yellow.",
        code: `const [on, setOn] = useState(false);

<Toggle pressed={on} onPressedChange={setOn}>
  <StarIcon /> {on ? "Saved" : "Save"}
</Toggle>`,
        render: () => <FavouriteToggle />,
      },
      {
        id: "icons",
        title: "Icon toggles",
        code: `<Toggle size="icon" aria-label="Bold">B</Toggle>`,
        render: () => (
          <div className="flex gap-2">
            <Toggle size="icon" aria-label="Bold" defaultPressed className="font-extrabold">B</Toggle>
            <Toggle size="icon" aria-label="Italic" className="italic">I</Toggle>
            <Toggle size="icon" aria-label="Underline" className="underline">U</Toggle>
          </div>
        ),
      },
    ],
    a11y: [
      "A button with aria-pressed, so screen readers say “pressed” / “not pressed”.",
      "Keep the label the same when it changes state (aria-label=\"Bold\"), and let aria-pressed carry the state.",
    ],
    props: [
      { name: "pressed / defaultPressed", type: "boolean", description: "On or off." },
      { name: "onPressedChange", type: "(pressed: boolean) => void", description: "Called when it flips." },
      { name: "size", type: `"sm" | "md" | "icon"`, default: `"md"`, description: "Size." },
    ],
  },

  "toggle-group": {
    importLine: `import { ToggleGroup, ToggleGroupItem } from "@yaykit/ui";`,
    sections: [
      {
        id: "single",
        title: "Pick one",
        description: "type=\"single\" works like a radio group.",
        code: `<ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
  <ToggleGroupItem value="left" aria-label="Left"><AlignLeft /></ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Center"><AlignCenter /></ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Right"><AlignRight /></ToggleGroupItem>
</ToggleGroup>`,
        render: () => (
          <ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
            <ToggleGroupItem value="left" aria-label="Left"><AlignLeft /></ToggleGroupItem>
            <ToggleGroupItem value="center" aria-label="Center"><AlignCenter /></ToggleGroupItem>
            <ToggleGroupItem value="right" aria-label="Right"><AlignRight /></ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        id: "multiple",
        title: "Pick several",
        code: `<ToggleGroup type="multiple" aria-label="Finishes">…</ToggleGroup>`,
        render: () => (
          <ToggleGroup type="multiple" defaultValue={["matte"]} aria-label="Finishes" size="sm">
            <ToggleGroupItem value="matte">Matte</ToggleGroupItem>
            <ToggleGroupItem value="glossy">Glossy</ToggleGroupItem>
            <ToggleGroupItem value="holo">Holo</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        id: "vertical",
        title: "Vertical",
        code: `<ToggleGroup type="single" orientation="vertical">…</ToggleGroup>`,
        render: () => (
          <ToggleGroup type="single" orientation="vertical" defaultValue="week" aria-label="Range" size="sm">
            <ToggleGroupItem value="day">Day</ToggleGroupItem>
            <ToggleGroupItem value="week">Week</ToggleGroupItem>
            <ToggleGroupItem value="month">Month</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
    ],
    a11y: [
      "Single: items are radios, arrow keys move between them. Multiple: items are toggle buttons.",
      "Tab enters the group once; give the group an aria-label.",
    ],
    props: [
      { name: "type", type: `"single" | "multiple"`, description: "Required. One or many on." },
      { name: "value / defaultValue", type: "string | string[]", description: "Pressed item(s)." },
      { name: "onValueChange", type: "(value) => void", description: "Called on change." },
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Layout and arrow keys." },
      { name: "size", type: `"sm" | "md" | "icon"`, default: `"md"`, description: "Size of every item." },
    ],
    propsFor: "ToggleGroup",
  },

  "button-group": {
    importLine: `import { ButtonGroup } from "@yaykit/ui";`,
    sections: [
      {
        id: "joined",
        title: "Joined strip",
        description: "Edges overlap and inner corners square off; tilts switch off so the strip stays straight.",
        code: `<ButtonGroup aria-label="Zoom">
  <Button variant="paper" aria-label="Zoom out">−</Button>
  <Button variant="paper">{zoom}%</Button>
  <Button variant="paper" aria-label="Zoom in">+</Button>
</ButtonGroup>`,
        render: () => <ZoomGroup />,
      },
      {
        id: "mixed",
        title: "Split button",
        code: `<ButtonGroup aria-label="Publish">
  <Button>Publish</Button>
  <Button size="icon" aria-label="More publish options">▾</Button>
</ButtonGroup>`,
        render: () => (
          <ButtonGroup aria-label="Publish">
            <Button onClick={() => toast.success("Published!")}>Publish</Button>
            <Button size="icon" aria-label="More publish options">▾</Button>
          </ButtonGroup>
        ),
      },
      {
        id: "vertical",
        title: "Vertical",
        code: `<ButtonGroup orientation="vertical">…</ButtonGroup>`,
        render: () => (
          <ButtonGroup orientation="vertical" aria-label="Move">
            <Button variant="paper" size="sm">Move up</Button>
            <Button variant="paper" size="sm">Move down</Button>
          </ButtonGroup>
        ),
      },
    ],
    a11y: ["role=\"group\" — give it an aria-label so the group has a name.", "Each button stays a normal tab stop."],
    props: [{ name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Direction of the strip." }],
  },

  "close-button": {
    importLine: `import { CloseButton } from "@yaykit/ui";`,
    sections: [
      {
        id: "variants",
        title: "Variants and sizes",
        description: "Its shadow deepens on hover. The same × is used by Dialog and Drawer.",
        code: `<CloseButton />
<CloseButton variant="paper" size="sm" />
<CloseButton variant="ghost" size="lg" />`,
        render: () => (
          <>
            <CloseButton />
            <CloseButton variant="paper" size="sm" />
            <CloseButton variant="ghost" size="lg" />
          </>
        ),
      },
      {
        id: "dismiss",
        title: "Dismiss something",
        code: `<CloseButton aria-label="Dismiss tip" onClick={() => setOpen(false)} />`,
        render: () => <DismissibleTip />,
      },
    ],
    a11y: ["Named “Close” by default — rename it with aria-label when “close” isn't specific enough.", "type=\"button\" by default."],
    props: [
      { name: "variant", type: `"sunny" | "paper" | "ghost"`, default: `"sunny"`, description: "Colour." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Diameter." },
      { name: "aria-label", type: "string", default: `"Close"`, description: "What it closes." },
    ],
  },

  "hover-card": {
    importLine: `import { HoverCard, HoverCardTrigger, HoverCardContent } from "@yaykit/ui";`,
    sections: [
      {
        id: "profile",
        title: "Profile preview",
        description: "Hover (or focus) the link to peek at the profile.",
        code: `<HoverCard>
  <HoverCardTrigger href="/u/gor">@gor</HoverCardTrigger>
  <HoverCardContent>…</HoverCardContent>
</HoverCard>`,
        render: () => (
          <p className="text-lg">
            Designed by{" "}
            <HoverCard openDelay={250}>
              <HoverCardTrigger href="#profile" className="rounded-[4px] font-display font-bold underline decoration-2 underline-offset-4 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
                @gor
              </HoverCardTrigger>
              <HoverCardContent className="flex gap-4">
                <Avatar size="lg"><AvatarFallback tone="mint">GM</AvatarFallback></Avatar>
                <div className="flex flex-col gap-1">
                  <p className="font-display font-extrabold">Gor M.</p>
                  <p className="text-sm text-fg-muted">Draws cats, mostly smug ones. 42 sticker packs.</p>
                </div>
              </HoverCardContent>
            </HoverCard>
            .
          </p>
        ),
      },
    ],
    a11y: [
      "Opens on hover and on keyboard focus of the trigger; Escape closes it.",
      "Screen-reader users won't get it, and touch users can't hover — only put “nice to have” previews in it.",
      "Keep the trigger a real link to a page with the same information.",
    ],
    props: [
      { name: "openDelay", type: "number", default: "700", description: "ms before opening (on HoverCard)." },
      { name: "closeDelay", type: "number", default: "300", description: "ms before closing (on HoverCard)." },
      { name: "side / align", type: "string", description: "Placement (on HoverCardContent)." },
    ],
  },

  "dialog-host": {
    importLine: `import { ask, DialogHost, openDialog } from "@yaykit/ui";`,
    sections: [
      {
        id: "ask",
        title: "Ask a question",
        description: "Put the host in your layout once. `ask` is true only when they press the action.",
        code: `// once, in your layout
<DialogHost />

// anywhere in your client code
const remove = async () => {
  const sure = await ask({
    title: "Delete “Summer stickers”?",
    description: "All 12 stickers go with it.",
    action: "Delete",
    cancel: "Keep it",
    tone: "danger",
  });
  toast(sure ? "Pack deleted" : "Nothing happened");
};`,
        render: () => <AskDemo />,
      },
      {
        id: "open",
        title: "Open your own dialog",
        description: "You get back what you pass to `close`, or undefined when it's dismissed. A DrawerContent works too.",
        code: `const pick = async () => {
  const size = await openDialog<string>((close) => (
    <DialogContent>
      <DialogTitle>Which size?</DialogTitle>
      <DialogDescription>You can change it until we print.</DialogDescription>
      <DialogFooter>
        <Button variant="paper" onClick={() => close("Small")}>Small</Button>
        <Button onClick={() => close("Large")}>Large</Button>
      </DialogFooter>
    </DialogContent>
  ));
  toast(size ? \`\${size} it is\` : "No size picked");
};`,
        render: () => <OpenDemo />,
      },
    ],
    a11y: ["The same dialogs as Dialog and Alert Dialog: focus stays inside, Escape closes, and focus goes back to where it was.", "A question starts on the button that says no."],
    props: [
      { name: "ask(options)", type: "Promise<boolean>", description: "`title`, `description`, `action`, `cancel`, and `tone`: \"warning\" or \"danger\"." },
      { name: "openDialog(render)", type: "Promise<T | undefined>", description: "`render` gets a `close(value)` function and returns a DialogContent or DrawerContent." },
      { name: "<DialogHost />", type: "component", description: "Shows them. Without one, both calls fail with a clear error." },
    ],
  },
  "alert-dialog": {
    importLine: `import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "delete",
        title: "Confirm a delete",
        description: "Taped down with hazard tape: clicking outside does nothing, and focus starts on Cancel.",
        code: `<AlertDialog>
  <AlertDialogTrigger asChild><Button>Delete pack</Button></AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogTitle>Delete “Summer stickers”?</AlertDialogTitle>
    <AlertDialogDescription>All 12 stickers go with it. This can’t be undone.</AlertDialogDescription>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep it</AlertDialogCancel>
      <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
        render: () => (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button>Delete pack</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Delete “Summer stickers”?</AlertDialogTitle>
              <AlertDialogDescription>All 12 stickers go with it. This can’t be undone.</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction onClick={() => toast.danger("Pack deleted")}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ),
      },
      {
        id: "warning",
        title: "Warning tone",
        code: `<AlertDialogContent tone="warning">…</AlertDialogContent>`,
        render: () => (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="sunny">Leave without saving</Button>
            </AlertDialogTrigger>
            <AlertDialogContent tone="warning">
              <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
              <AlertDialogDescription>Your changes to this pack will be lost.</AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Stay</AlertDialogCancel>
                <AlertDialogAction className="bg-accent text-on-accent hover:bg-accent-hover">Leave</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ),
      },
    ],
    a11y: [
      "role=\"alertdialog\", named by its title and described by its description.",
      "Focus starts on Cancel, so pressing Enter by accident never confirms.",
      "Escape cancels; clicking the dimmed page does not.",
    ],
    props: [
      { name: "tone", type: `"danger" | "warning"`, default: `"danger"`, description: "Tape and icon colour (on AlertDialogContent)." },
      { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Control it yourself (on AlertDialog)." },
    ],
    propsFor: "AlertDialogContent",
  },

  drawer: {
    importLine: `import {
  Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle,
  DrawerDescription, DrawerFooter, DrawerClose,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "sides",
        title: "From any edge",
        description: "Only the edge facing the page is rounded. Bottom drawers get a pull tab.",
        code: `<Drawer>
  <DrawerTrigger asChild><Button>Filters</Button></DrawerTrigger>
  <DrawerContent side="right">
    <DrawerHeader>
      <DrawerTitle>Filter stickers</DrawerTitle>
      <DrawerDescription>Pick what you want to see.</DrawerDescription>
    </DrawerHeader>
    …
    <DrawerFooter>
      <DrawerClose asChild><Button>Apply</Button></DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`,
        render: () => (
          <>
            <DrawerDemo side="right" />
            <DrawerDemo side="left" />
            <DrawerDemo side="bottom" />
            <DrawerDemo side="top" />
          </>
        ),
      },
    ],
    a11y: [
      "Same as Dialog: role=\"dialog\", focus trapped inside, Escape closes, focus returns to the trigger.",
      "Left and right flip automatically in right-to-left layouts.",
      "Slides in, or appears instantly under reduced motion.",
    ],
    props: [
      { name: "side", type: `"right" | "left" | "bottom" | "top"`, default: `"right"`, description: "Which edge it comes from." },
      { name: "hideClose", type: "boolean", default: "false", description: "Hide the corner × sticker." },
      { name: "closeLabel", type: "string", default: `"Close"`, description: "Name of the × button." },
    ],
    propsFor: "DrawerContent",
  },

  collapsible: {
    importLine: `import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Show and hide",
        description: "Bring your own trigger; the content unrolls smoothly.",
        code: `<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger asChild>
    <Button>{open ? "Hide" : "Show"}</Button>
  </CollapsibleTrigger>
  <CollapsibleContent>…</CollapsibleContent>
</Collapsible>`,
        align: "start",
        render: () => <CollapsibleDemo />,
      },
    ],
    a11y: ["The trigger gets aria-expanded and aria-controls.", "Hidden content is removed from the tab order and screen readers."],
    props: [
      { name: "open / defaultOpen", type: "boolean", description: "Open or closed." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Called on toggle." },
      { name: "disabled", type: "boolean", description: "Lock it." },
    ],
    propsFor: "Collapsible",
  },

  "number-input": {
    importLine: `import { NumberInput } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Quantity",
        description: "Type, use the − / + stickers, or the arrow keys. Values are clamped and snapped when you leave the field.",
        code: `<Field label="Quantity" hint="1 to 10 packs.">
  <NumberInput value={qty} onValueChange={setQty} min={1} max={10} />
</Field>`,
        align: "start",
        render: () => <QuantityDemo />,
      },
      {
        id: "format",
        title: "Currency and decimals",
        description: "formatOptions formats the value for the reader's locale when the field isn't focused.",
        code: `<NumberInput
  defaultValue={4.5}
  step={0.5}
  min={0}
  formatOptions={{ style: "currency", currency: "EUR" }}
/>`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-xs gap-4">
            <Field label="Price per sticker">
              <NumberInput defaultValue={4.5} step={0.5} min={0} formatOptions={{ style: "currency", currency: "EUR" }} locale="de-DE" />
            </Field>
            <Field label="Discount">
              <NumberInput defaultValue={0.15} step={0.05} min={0} max={1} formatOptions={{ style: "percent" }} />
            </Field>
          </div>
        ),
      },
    ],
    a11y: [
      "role=\"spinbutton\" with aria-valuenow/min/max, and aria-valuetext when formatted.",
      "Arrow keys step, Page Up/Down step ×10, Home/End jump to min/max.",
      "The − / + buttons are skipped by Tab (the keyboard already has arrows) but stay clickable.",
      "Works inside Field like Input: label, hint, error and disabled are wired automatically.",
    ],
    props: [
      { name: "value / defaultValue", type: "number | null", description: "The number (null = empty)." },
      { name: "onValueChange", type: "(value: number | null) => void", description: "Called with the clamped value." },
      { name: "min / max / step", type: "number", default: "— / — / 1", description: "Limits and step size." },
      { name: "formatOptions", type: "Intl.NumberFormatOptions", description: "Display format when not focused." },
      { name: "locale", type: "string", description: "Locale for formatting (defaults to the browser's)." },
      { name: "decrementLabel / incrementLabel", type: "string", default: `"Decrease" / "Increase"`, description: "Button names, for translation." },
    ],
  },

  "password-input": {
    importLine: `import { PasswordInput } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Show and hide",
        description: "The eye is a real toggle button after the input, so it's reachable with Tab.",
        code: `<Field label="Password" hint="At least 8 characters.">
  <PasswordInput autoComplete="new-password" />
</Field>`,
        align: "start",
        render: () => (
          <Field label="Password" hint="At least 8 characters." className="w-full max-w-xs">
            <PasswordInput autoComplete="new-password" placeholder="••••••••" />
          </Field>
        ),
      },
    ],
    a11y: [
      "The toggle says “Show password” / “Hide password” and reports aria-pressed.",
      "Spellcheck and auto-capitalisation are off so the browser never “corrects” a password.",
      "Use autoComplete=\"new-password\" on sign-up forms so password managers offer a strong one.",
    ],
    props: [
      { name: "visible / defaultVisible", type: "boolean", default: "false", description: "Show the password as text." },
      { name: "onVisibleChange", type: "(visible: boolean) => void", description: "Called when the eye is toggled." },
      { name: "showLabel / hideLabel", type: "string", description: "Toggle names, for translation." },
    ],
  },
};
