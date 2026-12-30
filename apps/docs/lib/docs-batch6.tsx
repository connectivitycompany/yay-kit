"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  CodeBlock,
  Combobox,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  Field,
  Kbd,
  KbdGroup,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  ScrollArea,
  Separator,
  SkipNavLink,
  Status,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TagsInput,
  VisuallyHidden,
  toast,
  useCommandShortcut,
  type SortDirection,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const packs = [
  { name: "Summer stickers", stickers: 12, price: 9, status: "online" as const },
  { name: "Smug cats", stickers: 8, price: 7, status: "online" as const },
  { name: "Tiny cacti", stickers: 16, price: 12, status: "away" as const },
  { name: "Pizza party", stickers: 10, price: 8, status: "offline" as const },
];

const countries = [
  "Argentina", "Armenia", "Australia", "Brazil", "Canada", "Egypt", "France", "Germany", "Hungary", "India",
  "Japan", "Kenya", "Mexico", "Nigeria", "Norway", "Peru", "Portugal", "South Korea", "Spain", "Vietnam",
].map((c) => ({ value: c.toLowerCase().replace(/\s/g, "-"), label: c }));

const SortableTable = () => {
  const [sortKey, setSortKey] = useState<"name" | "stickers" | "price">("name");
  const [dir, setDir] = useState<"ascending" | "descending">("ascending");
  const [selected, setSelected] = useState<Set<string>>(new Set(["Smug cats"]));

  const rows = useMemo(() => {
    const sorted = [...packs].sort((a, b) => (a[sortKey] > b[sortKey] ? 1 : a[sortKey] < b[sortKey] ? -1 : 0));
    return dir === "ascending" ? sorted : sorted.reverse();
  }, [sortKey, dir]);

  const sortOf = (k: typeof sortKey): SortDirection => (sortKey === k ? dir : "none");
  const sortBy = (k: typeof sortKey) => () => {
    if (sortKey === k) setDir((d) => (d === "ascending" ? "descending" : "ascending"));
    else {
      setSortKey(k);
      setDir("ascending");
    }
  };
  const allChecked = selected.size === packs.length ? true : selected.size ? "indeterminate" : false;

  return (
    <Table containerClassName="w-full">
      <TableCaption>Your sticker packs. Click a column title to sort.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox
              aria-label="Select all packs"
              checked={allChecked}
              onCheckedChange={(v) => setSelected(v ? new Set(packs.map((p) => p.name)) : new Set())}
            />
          </TableHead>
          <TableHead sort={sortOf("name")} onSort={sortBy("name")}>Pack</TableHead>
          <TableHead sort={sortOf("stickers")} onSort={sortBy("stickers")}>Stickers</TableHead>
          <TableHead sort={sortOf("price")} onSort={sortBy("price")} className="text-end">Price</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((p) => {
          const on = selected.has(p.name);
          return (
            <TableRow key={p.name} data-state={on ? "selected" : undefined}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${p.name}`}
                  checked={on}
                  onCheckedChange={(v) =>
                    setSelected((s) => {
                      const n = new Set(s);
                      if (v) n.add(p.name);
                      else n.delete(p.name);
                      return n;
                    })
                  }
                />
              </TableCell>
              <TableCell className="font-display font-bold">{p.name}</TableCell>
              <TableCell className="tabular-nums">{p.stickers}</TableCell>
              <TableCell className="text-end tabular-nums">€{p.price}</TableCell>
              <TableCell>
                <Status tone={p.status} size="sm">
                  {p.status === "online" ? "Live" : p.status === "away" ? "Draft" : "Archived"}
                </Status>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell />
          <TableCell>{selected.size} selected</TableCell>
          <TableCell className="tabular-nums">{packs.reduce((n, p) => n + p.stickers, 0)}</TableCell>
          <TableCell className="text-end tabular-nums">€{packs.reduce((n, p) => n + p.price, 0)}</TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
    </Table>
  );
};

const TagsDemo = () => {
  const [tags, setTags] = useState(["cats", "pizza"]);
  return (
    <Field label="Keywords" hint="Press Enter or comma after each one. Max 6." className="w-full max-w-md">
      <TagsInput
        value={tags}
        onValueChange={setTags}
        max={6}
        validate={(t) => (t.length > 20 ? "Keep tags under 20 characters" : true)}
      />
    </Field>
  );
};

const ComboboxDemo = () => {
  const [country, setCountry] = useState<string | null>("armenia");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Field label="Ship to" hint="Start typing a country.">
        <Combobox options={countries} value={country} onValueChange={setCountry} />
      </Field>
      <p className="text-sm text-fg-muted">Value: <span className="font-mono text-fg">{String(country)}</span></p>
    </div>
  );
};

const CommandPaletteDemo = () => {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((o) => !o), []);
  useCommandShortcut(toggle);
  const run = (label: string) => {
    setOpen(false);
    toast.success(label);
  };
  return (
    <>
      <Button variant="paper" onClick={() => setOpen(true)}>
        Open command menu
        <KbdGroup className="ms-1 shrink-0"><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No commands match. Try “pack”.</CommandEmpty>
          <CommandGroup heading="Packs">
            <CommandItem onSelect={() => run("New pack created")} keywords={["create", "add"]}>
              New pack <CommandShortcut>⌘N</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run("Opened Summer stickers")}>Open “Summer stickers”</CommandItem>
            <CommandItem onSelect={() => run("Pack deleted")} keywords={["remove", "trash"]}>Delete pack</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem onSelect={() => run("Dark mode on")} keywords={["theme", "night"]}>Dark mode</CommandItem>
            <CommandItem onSelect={() => run("Language: Հայերեն")} keywords={["language", "locale"]}>Change language</CommandItem>
            <CommandItem disabled>Billing (admins only)</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
};

const ContextDemo = () => {
  const [grid, setGrid] = useState(true);
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-44 w-full max-w-md place-items-center rounded-card border-2 border-dashed border-line text-center font-display font-bold text-fg-muted">
        Right-click (or long-press) this sticker sheet
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>Sheet</ContextMenuLabel>
        <ContextMenuItem onSelect={() => toast("Copied")}>Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut></ContextMenuItem>
        <ContextMenuItem onSelect={() => toast("Pasted")}>Paste <ContextMenuShortcut>⌘V</ContextMenuShortcut></ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>Show cutting grid</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone="danger" onSelect={() => toast.danger("Sheet cleared")}>Clear sheet</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

const MenubarDemo = () => {
  const [grid, setGrid] = useState(true);
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onSelect={() => toast("New pack")}>New pack <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
          <MenubarItem>Open… <MenubarShortcut>⌘O</MenubarShortcut></MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Export</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>PNG sheet</MenubarItem>
              <MenubarItem>SVG cut file</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem tone="danger">Delete pack</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo <MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
          <MenubarItem>Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={grid} onCheckedChange={setGrid}>Cutting grid</MenubarCheckboxItem>
          <MenubarItem disabled>Full screen</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};

const sampleCode = `import { Button, toast } from "@yaykit/ui";

export const SayYay = () => (
  <Button onClick={() => toast.success("Yay!")}>
    Say yay
  </Button>
);`;

export const batch6Docs: Record<string, ComponentDoc> = {
  table: {
    importLine: `import {
  Table, TableHeader, TableBody, TableFooter, TableRow,
  TableHead, TableCell, TableCaption,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "sortable",
        title: "Sortable, selectable",
        description: "Column titles become sort buttons with the right aria-sort. Selected rows keep a stroke of highlighter.",
        code: `<Table>
  <TableCaption>Your sticker packs.</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead sort={sortOf("name")} onSort={sortBy("name")}>Pack</TableHead>
      <TableHead>Stickers</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow data-state={selected ? "selected" : undefined}>
      <TableCell>Summer stickers</TableCell>
      <TableCell>12</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
        align: "start",
        render: () => <SortableTable />,
      },
    ],
    a11y: [
      "Real <table> markup: headers use scope=\"col\" and screen readers can move cell by cell.",
      "Sortable headers are buttons, and the column announces aria-sort (ascending / descending).",
      "Add a TableCaption (or aria-label) so the table has a name.",
      "On small screens the table scrolls sideways inside its sticker instead of squashing.",
    ],
    props: [
      { name: "sort", type: `"ascending" | "descending" | "none"`, description: "On TableHead: makes it a sort button." },
      { name: "onSort", type: "() => void", description: "On TableHead: called when the button is pressed." },
      { name: "data-state", type: `"selected"`, description: "On TableRow: keeps it highlighted." },
      { name: "containerClassName", type: "string", description: "On Table: classes for the scrolling sticker." },
    ],
    propsFor: "Table parts",
  },

  "tags-input": {
    importLine: `import { TagsInput } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Keywords",
        description: "Enter or comma adds a tag; Backspace in an empty field removes the last one; paste “a, b, c” to add several.",
        code: `<Field label="Keywords" hint="Max 6.">
  <TagsInput value={tags} onValueChange={setTags} max={6} />
</Field>`,
        align: "start",
        render: () => <TagsDemo />,
      },
    ],
    a11y: [
      "Each tag's × is a button named “Remove cats”.",
      "Added and removed tags are announced politely to screen readers.",
      "Duplicates and invalid tags are refused with a visible message, and the text stays so you can fix it.",
    ],
    props: [
      { name: "value / defaultValue", type: "string[]", description: "The tags." },
      { name: "onValueChange", type: "(tags: string[]) => void", description: "Called on add/remove." },
      { name: "max", type: "number", description: "Most tags allowed (shows a counter)." },
      { name: "validate", type: "(tag) => boolean | string", description: "Return false or a message to refuse a tag." },
      { name: "allowDuplicates", type: "boolean", default: "false", description: "Allow the same tag twice." },
      { name: "delimiters", type: "string[]", default: `["Enter", ","]`, description: "Keys that add the tag." },
      { name: "tone", type: "Tag tone", default: `"sunny"`, description: "Colour of the tag stickers." },
    ],
  },

  combobox: {
    importLine: `import { Combobox } from "@yaykit/ui";`,
    sections: [
      {
        id: "countries",
        title: "Pick a country",
        description: "Type to filter, arrows to move, Enter to pick. Escape closes; a second Escape clears.",
        code: `<Field label="Ship to">
  <Combobox options={countries} value={country} onValueChange={setCountry} />
</Field>`,
        align: "start",
        render: () => <ComboboxDemo />,
      },
    ],
    a11y: [
      "The ARIA combobox pattern: the input owns a listbox and announces the active option with aria-activedescendant — focus never leaves the input.",
      "Disabled options are skipped by the arrow keys.",
      "Leaving the field without picking puts back the chosen value's label.",
      "Reads the Field for its label, hint, error and disabled state.",
    ],
    props: [
      { name: "options", type: "{ value, label, disabled?, keywords? }[]", description: "Required. The choices." },
      { name: "value / defaultValue", type: "string | null", description: "The chosen value." },
      { name: "onValueChange", type: "(value: string | null) => void", description: "Called when picked or cleared." },
      { name: "emptyText", type: "ReactNode", default: `"No matches"`, description: "Shown when nothing matches." },
      { name: "placeholder", type: "string", default: `"Search…"`, description: "Input placeholder." },
    ],
  },

  command: {
    importLine: `import {
  Command, CommandInput, CommandList, CommandEmpty, CommandGroup,
  CommandItem, CommandSeparator, CommandShortcut, CommandDialog, useCommandShortcut,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "palette",
        title: "⌘K command menu",
        description: "Press ⌘K (Ctrl+K) anywhere on this page, or use the button.",
        code: `const [open, setOpen] = useState(false);
useCommandShortcut(() => setOpen((o) => !o));

<CommandDialog open={open} onOpenChange={setOpen}>
  <CommandInput placeholder="Type a command…" />
  <CommandList>
    <CommandEmpty>No commands match.</CommandEmpty>
    <CommandGroup heading="Packs">
      <CommandItem onSelect={newPack} keywords={["create"]}>
        New pack <CommandShortcut>⌘N</CommandShortcut>
      </CommandItem>
    </CommandGroup>
  </CommandList>
</CommandDialog>`,
        render: () => <CommandPaletteDemo />,
      },
      {
        id: "inline",
        title: "Inline",
        code: `<Command label="Stickers">
  <CommandInput placeholder="Find a sticker…" />
  <CommandList>…</CommandList>
</Command>`,
        align: "start",
        render: () => (
          <Command label="Stickers" className="w-full max-w-sm">
            <CommandInput placeholder="Find a sticker…" />
            <CommandList className="max-h-56">
              <CommandEmpty>No stickers found.</CommandEmpty>
              <CommandGroup heading="Animals">
                {["Smug cat", "Sleepy fox", "Happy otter"].map((s) => (
                  <CommandItem key={s} onSelect={(v) => toast(`Picked ${v}`)}>{s}</CommandItem>
                ))}
              </CommandGroup>
              <CommandGroup heading="Food">
                {["Pizza slice", "Taco", "Ice cream"].map((s) => (
                  <CommandItem key={s} onSelect={(v) => toast(`Picked ${v}`)}>{s}</CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        ),
      },
    ],
    a11y: [
      "The input is a combobox that owns the list; the active item is announced, focus stays in the input.",
      "Arrows move (and wrap), Enter runs, Home/End jump when the search is empty.",
      "Groups with no matches disappear completely; the empty message is announced.",
      "CommandDialog has a hidden title and description for screen readers.",
    ],
    props: [
      { name: "label", type: "string", default: `"Commands"`, description: "On Command: names the list." },
      { name: "filter", type: "(query, haystack) => boolean", description: "On Command: custom matching." },
      { name: "value / keywords", type: "string / string[]", description: "On CommandItem: text used for matching." },
      { name: "onSelect", type: "(value: string) => void", description: "On CommandItem: run the action." },
      { name: "open / onOpenChange", type: "boolean / (open) => void", description: "On CommandDialog." },
    ],
    propsFor: "Command parts",
  },

  "context-menu": {
    importLine: `import {
  ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem,
  ContextMenuCheckboxItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Right-click menu",
        code: `<ContextMenu>
  <ContextMenuTrigger>Right-click this sticker sheet</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut></ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem tone="danger">Clear sheet</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
        render: () => <ContextDemo />,
      },
    ],
    a11y: [
      "Opens with right-click, long-press on touch, or Shift+F10 / the Menu key on a keyboard.",
      "Same keyboard support as Dropdown Menu once open.",
      "It's hidden by nature — always offer the same actions somewhere visible too.",
    ],
    props: [
      { name: "tone", type: `"default" | "danger"`, description: "On ContextMenuItem." },
      { name: "onSelect", type: "(event) => void", description: "On ContextMenuItem." },
    ],
    propsFor: "ContextMenuItem",
  },

  menubar: {
    importLine: `import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem,
  MenubarCheckboxItem, MenubarSeparator, MenubarShortcut,
  MenubarSub, MenubarSubTrigger, MenubarSubContent,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "app",
        title: "App menu bar",
        description: "Once a menu is open, ArrowLeft / ArrowRight hops to its neighbour.",
        code: `<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New pack <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>…</MenubarMenu>
</Menubar>`,
        render: () => <MenubarDemo />,
      },
    ],
    a11y: [
      "role=\"menubar\": Tab reaches it once, arrows move between menus.",
      "Enter / ArrowDown opens a menu; Escape closes it and returns focus to its title.",
    ],
    props: [
      { name: "tone", type: `"default" | "danger"`, description: "On MenubarItem." },
      { name: "align / sideOffset", type: "string / number", description: "On MenubarContent: placement." },
    ],
    propsFor: "Menubar parts",
  },

  "scroll-area": {
    importLine: `import { ScrollArea } from "@yaykit/ui";`,
    sections: [
      {
        id: "list",
        title: "Scrollable list",
        description: "Native scrolling stays (wheel, touch, keyboard); only the bar is a sticker pill.",
        code: `<ScrollArea className="h-64" aria-label="Recent orders">
  …
</ScrollArea>`,
        align: "start",
        render: () => (
          <ScrollArea className="h-64 w-full max-w-sm rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker" aria-label="Recent orders">
            <ul className="flex flex-col p-4 pe-6">
              {Array.from({ length: 20 }, (_, i) => (
                <li key={i} className="flex items-center justify-between border-b-2 border-dashed border-line py-2.5 last:border-0">
                  <span className="font-display font-bold">Order #{1040 + i}</span>
                  <Badge variant={i % 3 ? "paper" : "mint"}>{i % 3 ? "Packed" : "Shipped"}</Badge>
                </li>
              ))}
            </ul>
          </ScrollArea>
        ),
      },
      {
        id: "horizontal",
        title: "Sideways",
        code: `<ScrollArea orientation="horizontal">…</ScrollArea>`,
        align: "start",
        render: () => (
          <ScrollArea orientation="horizontal" className="w-full max-w-md" aria-label="Sticker shelf">
            <div className="flex w-max gap-4 p-4">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className={`grid size-24 shrink-0 place-items-center rounded-[18px] border-[3px] border-edge font-display text-2xl font-extrabold shadow-sticker ${["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success"][i % 3]} ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
                  {i + 1}
                </div>
              ))}
            </div>
          </ScrollArea>
        ),
      },
    ],
    a11y: [
      "With aria-label, the viewport becomes a named, focusable region so keyboard users can scroll it with arrows.",
      "The real scroll position is native, so assistive tech and find-in-page still work.",
    ],
    props: [
      { name: "orientation", type: `"vertical" | "horizontal" | "both"`, default: `"vertical"`, description: "Which bars to show." },
      { name: "aria-label", type: "string", description: "Names the region and makes it focusable." },
      { name: "type", type: `"hover" | "scroll" | "auto" | "always"`, default: `"hover"`, description: "When the bars show." },
    ],
  },

  "skip-nav": {
    importLine: `import { SkipNavLink, SkipNavContent } from "@yaykit/ui";`,
    sections: [
      {
        id: "try",
        title: "Try it",
        description: "Click in this box, then press Tab: the link slaps onto the top corner of the page. It's invisible until focused.",
        code: `// first thing inside <body>
<SkipNavLink />
<SiteHeader />
<SkipNavContent>
  <main>…</main>
</SkipNavContent>`,
        render: () => (
          <div tabIndex={-1} className="grid min-h-32 w-full max-w-md place-items-center rounded-card border-2 border-dashed border-line text-center text-fg-muted outline-none py-1 wrap-anywhere">
            <span>Click here, then press <Kbd>Tab</Kbd></span>
            <SkipNavLink contentId="props">Skip to the props table</SkipNavLink>
          </div>
        ),
      },
    ],
    a11y: [
      "Lets keyboard and switch users jump past the header straight to the content.",
      "The target gets tabIndex=-1 so focus really moves there, not just the scroll position.",
      "Visible on focus, so sighted keyboard users see where they are.",
    ],
    props: [
      { name: "contentId", type: "string", default: `"yay-skip-nav"`, description: "On SkipNavLink: id to jump to." },
      { name: "id", type: "string", default: `"yay-skip-nav"`, description: "On SkipNavContent: must match." },
    ],
  },

  "visually-hidden": {
    importLine: `import { VisuallyHidden } from "@yaykit/ui";`,
    sections: [
      {
        id: "icon",
        title: "Name an icon-only control",
        description: "The text is invisible on screen but read out by screen readers.",
        code: `<Button size="icon">
  <StarIcon aria-hidden />
  <VisuallyHidden>Add to favourites</VisuallyHidden>
</Button>`,
        render: () => (
          <>
            <Button size="icon" variant="sunny">
              <span aria-hidden="true">★</span>
              <VisuallyHidden>Add to favourites</VisuallyHidden>
            </Button>
            <p className="max-w-xs text-sm text-fg-muted">A screen reader says “Add to favourites, button”.</p>
          </>
        ),
      },
    ],
    a11y: ["Hidden with the clip technique, not display:none, so it stays in the accessibility tree.", "Prefer visible text when you can — VisuallyHidden is for when the visual design already makes the meaning clear."],
    props: [{ name: "children", type: "ReactNode", description: "The hidden text." }],
  },

  "code-block": {
    importLine: `import { CodeBlock } from "@yaykit/ui";`,
    sections: [
      {
        id: "file",
        title: "With a filename, line numbers and highlights",
        code: `<CodeBlock
  filename="say-yay.tsx"
  language="tsx"
  lineNumbers
  highlight={[5]}
  code={source}
/>`,
        align: "start",
        render: () => (
          <CodeBlock
            className="w-full"
            filename="say-yay.tsx"
            language="tsx"
            lineNumbers
            highlight={[5]}
            code={sampleCode}
            onCopied={() => toast.success("Copied! Yay.")}
          />
        ),
      },
      {
        id: "plain",
        title: "Plain",
        code: `<CodeBlock code="pnpm add @yaykit/ui" />`,
        align: "start",
        render: () => (
          <div className="flex w-full flex-col gap-4">
            <CodeBlock code="pnpm add @yaykit/ui" />
            <Separator label="every docs page uses it" />
          </div>
        ),
      },
      {
        id: "typing",
        title: "Types itself",
        description: "Starts when it scrolls into view. Its full size is reserved, and Copy always copies all of it.",
        code: `<CodeBlock typing filename="stick.ts" language="ts" code={source} />`,
        render: () => <CodeBlock typing className="w-full max-w-lg" filename="stick.ts" language="ts" code={`const pack = await order({\n  finish: "holo",\n  sheets: 3,\n});\n\nconsole.log(pack.status);`} />,
        motion: true,
      },
    ],
    a11y: [
      "A <figure> named by its filename; the code area is focusable so keyboard users can scroll it.",
      "The copy button changes to “Copied!” and the change is announced.",
      "Line numbers are hidden from screen readers and from text selection.",
    ],
    props: [
      { name: "typing", type: "boolean", default: "false", description: "Type the code out when it scrolls into view." },
      { name: "code", type: "string", description: "Required. The code." },
      { name: "filename", type: "string", description: "Shown on the yellow tab." },
      { name: "language", type: "string", description: "Small label next to the filename." },
      { name: "lineNumbers", type: "boolean", default: "false", description: "Show line numbers." },
      { name: "highlight", type: "number[]", description: "Lines to highlight (1-based)." },
      { name: "onCopied", type: "(code: string) => void", description: "Called after copying." },
      { name: "maxHeight", type: "string", default: `"28rem"`, description: "Scroll after this height." },
    ],
  },
};
