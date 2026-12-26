"use client";

import { useState } from "react";
import { AnimatedIcon, animatedIconNames, Button, cn, ColorPickerPanel, Input, Popover, PopoverContent, PopoverTrigger, SegmentedControl, Switch, toast, type AnimatedIconName } from "@yaykit/ui";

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
  /** Undefined until a colour is picked: icons then follow the text colour. */
  const [color, setColor] = useState<string>();
  const q = query.trim().toLowerCase().replace(/\s+/g, "-");
  const shown = animatedIconNames.filter((n) => n.includes(q));

  const copy = async (name: AnimatedIconName) => {
    try {
      await navigator.clipboard.writeText(`<AnimatedIcon name="${name}"${filled ? " filled" : ""}${color ? ` color="${color}"` : ""} />`);
      toast.success(`Copied ${name}`);
    } catch {
      toast.danger("Couldn't copy. Your browser blocked it.");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Input type="search" aria-label="Search icons" placeholder={`Search ${animatedIconNames.length} icons…`} value={query} onChange={(e) => setQuery(e.target.value)} className="w-full sm:max-w-3xs" />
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
        <p role="status" className="m-0 text-sm text-fg-muted sm:ms-auto">{shown.length === 1 ? "1 icon" : `${shown.length} icons`}</p>
      </div>
      {shown.length ? (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-5 lg:grid-cols-8">
          {shown.map((n) => (
            <li key={n}>
              <button type="button" onClick={() => copy(n)} aria-label={`Copy ${n}`} className="flex w-full flex-col items-center gap-2.5 rounded-[14px] border-2 border-line bg-surface px-2 py-5 text-xs font-semibold text-fg-muted outline-none transition-colors hover:border-fg-muted/60 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                <AnimatedIcon name={n} playing={playing} filled={filled} color={color} className={cn("size-7", !color && "text-fg")} />
                <span className="max-w-full truncate">{n}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 rounded-[14px] border-2 border-dashed border-line px-4 py-8 text-center text-fg-muted">No icon called “{query.trim()}”.</p>
      )}
    </div>
  );
};
