"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Switch,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@yaykit/ui";

/** Showcase for Tabs, Select, Popover, Dropdown Menu and Toast. */
export function SheetOverlays() {
  const [showGrid, setShowGrid] = useState(true);
  const [showGrain, setShowGrain] = useState(false);
  const [size, setSize] = useState("md");

  return (
    <>
      {/* ── tabs ──────────────────────────────────────── */}
      <Card className="gap-6">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CardTitle>Tabs</CardTitle>
            <Badge variant="sunny" tilt="right">arrow keys</Badge>
          </div>
          <CardDescription>
            The active tab peels up out of the tray. Use the arrow keys to move between tabs, and
            Home or End to jump to the first or last.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="design">
            <TabsList aria-label="Sticker pack sections">
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="print">Print</TabsTrigger>
              <TabsTrigger value="ship">Ship</TabsTrigger>
            </TabsList>
            <TabsContent value="design" className="flex flex-col gap-4">
              <p className="text-fg-muted">Draw the stickers and pick a finish.</p>
              <Field label="Pack name">
                <Input defaultValue="Summer stickers" />
              </Field>
            </TabsContent>
            <TabsContent value="print">
              <p className="text-fg-muted">
                Each sheet holds up to 24 stickers. We cut a white edge around every one.
              </p>
            </TabsContent>
            <TabsContent value="ship">
              <p className="text-fg-muted">Ships flat in a recycled envelope. Yay for the planet.</p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* ── select ────────────────────────────────────── */}
      <Card tilt="right" className="gap-6">
        <CardHeader>
          <CardTitle>Select</CardTitle>
          <CardDescription>
            Works inside a Field just like Input does. The chosen option gets a stamped check, and
            typing a letter jumps to a matching option.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <Field label="Sticker finish" hint="Holographic costs a little more.">
            <Select defaultValue="matte">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Classic</SelectLabel>
                  <SelectItem value="matte">Matte</SelectItem>
                  <SelectItem value="glossy">Glossy</SelectItem>
                </SelectGroup>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel>Fancy</SelectLabel>
                  <SelectItem value="holo">Holographic</SelectItem>
                  <SelectItem value="glitter">Glitter</SelectItem>
                  <SelectItem value="clear" disabled>
                    Clear (sold out)
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Country" error="Pick where we should ship.">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Choose a country…" />
              </SelectTrigger>
              <SelectContent>
                {["Armenia", "Brazil", "Germany", "Hungary", "Japan", "Kenya", "Mexico", "United States"].map(
                  (c) => (
                    <SelectItem key={c} value={c.toLowerCase()}>
                      {c}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </Field>
        </CardContent>
      </Card>

      {/* ── popover + dropdown ────────────────────────── */}
      <Card tilt="left" className="gap-6">
        <CardHeader>
          <CardTitle>Popover &amp; Dropdown Menu</CardTitle>
          <CardDescription>
            Both pop off their trigger. The highlighted menu row looks marked with a yellow
            highlighter, and dividers are the dashed cut line.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="paper">Share settings</Button>
            </PopoverTrigger>
            <PopoverContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p className="font-display text-lg font-extrabold leading-tight">Share this pack</p>
                <p className="text-sm text-fg-muted">Anyone with the link can see it.</p>
              </div>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="pop-download">Allow downloads</Label>
                <Switch id="pop-download" defaultChecked />
              </div>
              <PopoverClose asChild>
                <Button
                  size="sm"
                  variant="mint"
                  className="self-end"
                  onClick={() => toast.success("Link copied", { description: "Paste it anywhere." })}
                >
                  Copy link
                </Button>
              </PopoverClose>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="sunny" tilt="right">
                Pack actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Pack</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => toast("Renaming…")}>
                Rename
                <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast("Duplicated")}>
                Duplicate
                <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Export as…</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>PNG sheet</DropdownMenuItem>
                  <DropdownMenuItem>SVG cut file</DropdownMenuItem>
                  <DropdownMenuItem disabled>PDF (soon)</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>View</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
                Cutting grid
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={showGrain} onCheckedChange={setShowGrain}>
                Paper grain
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={size} onValueChange={setSize}>
                <DropdownMenuRadioItem value="sm">Small stickers</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="md">Medium stickers</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="lg">Large stickers</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem tone="danger" onSelect={() => toast.danger("Pack deleted")}>
                Delete pack
                <DropdownMenuShortcut>⌫</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>

      {/* ── toast ─────────────────────────────────────── */}
      <Card className="gap-6">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CardTitle>Toast</CardTitle>
            <Badge variant="tomato">toast()</Badge>
          </div>
          <CardDescription>
            Call <code className="font-mono text-[0.9em]">toast()</code> from anywhere. Toasts tilt
            slightly as they stack, pause while you hover, and you can swipe them away.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button
            variant="mint"
            onClick={() =>
              toast.success("Yay! Pack published", { description: "12 stickers are live." })
            }
          >
            Success
          </Button>
          <Button variant="paper" tilt="right" onClick={() => toast("Draft saved")}>
            Plain
          </Button>
          <Button
            variant="sunny"
            onClick={() => toast.sunny("New sticker unlocked", { description: "You found the ★." })}
          >
            Sunny
          </Button>
          <Button
            tilt="right"
            onClick={() =>
              toast.danger("Upload failed", {
                description: "The file is bigger than 10 MB.",
                action: { label: "Try again", onClick: () => toast("Retrying…") },
              })
            }
          >
            Error + action
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
