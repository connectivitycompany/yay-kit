"use client";

import { useState } from "react";
import { AnimatedIcon, Button, cn, ColorPickerPanel, Input, Popover, PopoverContent, PopoverTrigger, SegmentedControl, Switch, Tabs, TabsContent, TabsList, TabsTrigger, toast, type AnimatedIconName } from "@yaykit/ui";
import { iconCount, iconGroups } from "@/lib/icon-groups";

/** Mid tones, so each one is easy to see on both the light and the dark page. */
const presets = [
  { color: "#e5484d", name: "Red" },
  { color: "#c2740a", name: "Amber" },
  { color: "#2f9e6e", name: "Green" },
  { color: "#2f7fe0", name: "Blue" },
  { color: "#8a63e6", name: "Violet" },
  { color: "#d6409f", name: "Pink" },
];

export const IconGallery = () => {
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState(false);
  const [look, setLook] = useState("line");
  const filled = look === "filled";
  const [group, setGroup] = useState<string>(iconGroups[0]!.title);
  /** Undefined until a colour is picked: icons then follow the text colour. */
  const [color, setColor] = useState<string>();
  // "arrow left" and "arrow-left" both work, and so does another word for the same thing, like "delete" for trash
  const asked = query.toLowerCase().split(/[\s-]+/).filter(Boolean);
  const searching = asked.length > 0;
  const found = searching ? iconGroups.flatMap(({ icons }) => icons).filter(({ name, words }) => asked.every((word) => name.includes(word) || words.split(" ").some((w) => w.startsWith(word)))) : [];
  const total = searching ? found.length : iconGroups.find(({ title }) => title === group)!.icons.length;

  const copy = async (name: AnimatedIconName) => {
    try {
      await navigator.clipboard.writeText(`<AnimatedIcon name="${name}"${filled ? " filled" : ""}${color ? ` color="${color}"` : ""} />`);
      toast.success(`Copied ${name}`);
    } catch {
      toast.danger("Couldn't copy. Your browser blocked it.");
    }
  };

  const grid = (icons: { name: AnimatedIconName }[]) => (
    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-5 lg:grid-cols-8">
      {icons.map(({ name: n }) => (
        <li key={n}>
          <button type="button" onClick={() => copy(n)} aria-label={`Copy ${n}`} className="flex w-full flex-col items-center gap-2.5 rounded-[14px] border-2 border-line bg-surface px-2 py-5 text-xs font-semibold text-fg-muted outline-none transition-colors hover:border-fg-muted/60 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
            <AnimatedIcon name={n} playing={playing} filled={filled} color={color} className={cn("size-7", !color && "text-fg")} />
            <span className="max-w-full truncate">{n}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Input type="search" aria-label="Search icons" placeholder={`Search ${iconCount} icons…`} value={query} onChange={(e) => setQuery(e.target.value)} className="w-full sm:max-w-3xs" />
        <label className="flex cursor-pointer items-center gap-3 font-semibold"><Switch checked={playing} onCheckedChange={setPlaying} /> Play them all</label>
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" className="flex h-11 items-center gap-2.5 rounded-sticker border-2 border-line bg-surface ps-2 pe-3.5 font-semibold outline-none transition-[border-color] hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus data-[state=open]:border-fg">
              <span aria-hidden="true" className="size-6 rounded-[8px] bg-fg" style={{ background: color }} />
              Color
              {color ? <span className="font-mono text-sm font-normal uppercase text-fg-muted max-sm:hidden">{color}</span> : null}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" aria-label="Icon color" className="flex w-auto flex-col gap-4 p-4">
            <ColorPickerPanel value={color ?? presets[0]!.color} onValueChange={setColor} presets={presets} labels={{ presets: "Ready-made colors" }} />
              <Button variant="paper" size="sm" disabled={!color} onClick={() => setColor(undefined)}>Reset color</Button>
          </PopoverContent>
        </Popover>
        <SegmentedControl aria-label="Icon style" size="sm" value={look} onValueChange={setLook} options={[{ value: "line", label: "Line" }, { value: "filled", label: "Filled" }]} />
        {/* only read aloud: the tabs already show the numbers */}
        <p role="status" className="sr-only">{total === 1 ? "1 icon" : `${total} icons`}</p>
      </div>
      {/* Searching looks through every group, so no tab is chosen then. Choosing one ends the search. */}
      <Tabs value={searching ? "" : group} onValueChange={(next) => { setGroup(next); setQuery(""); }}>
        <TabsList aria-label="Kinds of icons" className="grid w-full grid-cols-5 lg:grid-cols-10">
          {iconGroups.map(({ title, icons }) => (
            <TabsTrigger key={title} value={title} className="gap-1.5 whitespace-nowrap px-1 max-sm:px-0 max-sm:text-[0.8rem]">{title} <span className="text-xs font-semibold tabular-nums text-fg-muted max-sm:hidden">{icons.length}</span></TabsTrigger>
          ))}
        </TabsList>
        {iconGroups.map(({ title, icons }) => <TabsContent key={title} value={title}>{grid(icons)}</TabsContent>)}
      </Tabs>
      {searching ? (found.length ? grid(found) : <p className="m-0 rounded-[14px] border-2 border-dashed border-line px-4 py-8 text-center text-fg-muted">No icon for “{query.trim()}”. Try another word, like “money” or “photo”.</p>) : null}
    </div>
  );
};
