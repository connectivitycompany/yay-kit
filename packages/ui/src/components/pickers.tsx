"use client";

import {
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, CloseIcon } from "../lib/icons";
import { menuItem, menuSurface } from "../lib/surfaces";
import { usePortalContainer } from "./utilities";
import { useFieldControl, useFieldLabelId } from "./field";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "./popover";
import { Checkbox } from "./checkbox";
import { ClipboardButton } from "./clipboard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

/* ==========================================================================
   MultiSelect — type to filter, pick many, see them as chips
   ========================================================================== */

export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Extra words that should match. */
  keywords?: string[];
}

export interface MultiSelectProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Most that can be picked. */
  max?: number;
  emptyText?: ReactNode;
  /** Words for a chip's remove button. */
  removeLabel?: (label: string) => string;
  clearLabel?: string;
}

/**
 * MultiSelect — a combobox that keeps the list open while you pick several.
 * Picks show as chips; Backspace in an empty box removes the last one.
 * Enter toggles the highlighted option, Escape closes.
 */
export const MultiSelect = ({
  options,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  max,
  emptyText = "No matches",
  removeLabel = (l) => `Remove ${l}`,
  clearLabel = "Clear all",
  placeholder = "Search…",
  className,
  ...props
}: MultiSelectProps) => {
  const controlProps = useFieldControl(props) as ComponentProps<"input">;
  const labelId = useFieldLabelId();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const value = valueProp ?? inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [said, setSaid] = useState("");
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const full = max !== undefined && value.length >= max;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => [o.label, ...(o.keywords ?? [])].some((s) => s.toLowerCase().includes(q)));
  }, [options, query]);

  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  const set = (next: string[], words: string) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
    setSaid(`${words}. ${next.length} selected.`);
  };
  const toggle = (o: MultiSelectOption) => {
    if (o.disabled) return;
    if (value.includes(o.value)) set(value.filter((v) => v !== o.value), `${o.label} removed`);
    else if (!full) { set([...value, o.value], `${o.label} added`); setQuery(""); setActive(0); }
    else setSaid(`You can pick up to ${max}.`);
  };
  const remove = (v: string) => {
    set(value.filter((x) => x !== v), `${labelOf(v)} removed`);
    inputRef.current?.focus();
  };
  const step = (d: number) => {
    if (!filtered.length) return;
    const next = active < 0 ? (d > 0 ? 0 : filtered.length - 1) : (active + d + filtered.length) % filtered.length;
    setActive(next);
    inputRef.current?.ownerDocument.getElementById(`${listId}-${next}`)?.scrollIntoView?.({ block: "nearest" });
  };

  const onKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    props.onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === "ArrowDown") { e.preventDefault(); if (!open) setOpen(true); else step(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); else step(-1); }
    else if (e.key === "Enter" && open && filtered[active]) { e.preventDefault(); toggle(filtered[active]!); }
    else if (e.key === "Backspace" && !query && value.length) remove(value[value.length - 1]!);
    else if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          ref={anchorRef}
          data-slot="multi-select"
          onClick={() => { inputRef.current?.focus(); setOpen(true); }}
          className={cn(
            "flex min-h-11 w-full min-w-0 flex-wrap items-center gap-1.5 rounded-sticker border-2 border-line bg-surface py-1.5 ps-2 pe-1.5",
            "hover:border-fg-muted/60 has-[input:focus-visible]:border-fg has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-dashed has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-focus",
            "has-[input[aria-invalid=true]]:border-danger has-[input:disabled]:opacity-55",
            className,
          )}
        >
          <ul aria-label="Selected" className="contents">
            {value.map((v) => (
              <li key={v} className="flex items-center gap-1 rounded-[min(var(--yay-radius-pill),1rem)] border-2 border-edge bg-accent py-0.5 ps-2.5 pe-0.5 text-sm font-semibold text-on-accent min-w-0 wrap-anywhere">
                {labelOf(v)}
                <button type="button" aria-label={removeLabel(labelOf(v))} onClick={(e) => { e.stopPropagation(); remove(v); }} className="grid size-5 place-items-center rounded-full outline-none hover:bg-fg/10 focus-visible:outline-2 focus-visible:outline-focus">
                  <CloseIcon className="size-3" />
                </button>
              </li>
            ))}
          </ul>
          <input
            ref={inputRef}
            {...controlProps}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && filtered[active] ? `${listId}-${active}` : undefined}
            autoComplete="off"
            placeholder={value.length ? "" : placeholder}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); if (!open) setOpen(true); }}
            onKeyDown={onKey}
            onBlur={(e) => { props.onBlur?.(e); if (!anchorRef.current?.contains(e.relatedTarget as Node)) setQuery(""); }}
            className="h-8 min-w-24 flex-1 bg-transparent px-1.5 text-base text-fg outline-none placeholder:text-fg-muted"
          />
          {value.length ? (
            <button type="button" aria-label={clearLabel} onClick={(e) => { e.stopPropagation(); set([], "Cleared"); inputRef.current?.focus(); }} className="grid size-8 place-items-center rounded-[9px] text-fg-muted outline-none hover:bg-fg/8 hover:text-fg focus-visible:outline-2 focus-visible:outline-focus">
              <CloseIcon className="size-4" />
            </button>
          ) : null}
          <button
            type="button"
            tabIndex={-1}
            aria-label="Show options"
            aria-expanded={open}
            aria-controls={listId}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => { e.stopPropagation(); setOpen(!open); inputRef.current?.focus(); }}
            className={cn("grid size-8 shrink-0 place-items-center rounded-[9px] border-2 border-edge bg-accent text-on-accent shadow-sticker transition-[rotate] duration-(--yay-duration-base) motion-reduce:transition-none", open && "rotate-180")}
          >
            <ChevronDownIcon className="size-4" />
          </button>
        </div>
      </PopoverAnchor>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          sideOffset={8}
          align="start"
          collisionPadding={12}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => { if (anchorRef.current?.contains(e.target as Node)) e.preventDefault(); }}
          className={cn(menuSurface, "w-(--radix-popover-trigger-width) max-h-[min(20rem,var(--radix-popover-content-available-height))]")}
        >
          <div
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby={controlProps["aria-label"] ? undefined : labelId}
            aria-label={controlProps["aria-label"] ?? (labelId ? undefined : "Options")}
          >
            {filtered.length === 0 ? <div role="status" className="px-3 py-6 text-center font-display text-sm font-bold text-fg-muted">{emptyText}</div> : null}
            {filtered.map((o, i) => {
              const on = value.includes(o.value);
              const off = o.disabled || (!on && full);
              return (
                <div
                  key={o.value}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={on}
                  aria-disabled={off || undefined}
                  data-highlighted={i === active ? "" : undefined}
                  data-disabled={off ? "" : undefined}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => setActive(i)}
                  onMouseLeave={() => setActive((a) => (a === i ? -1 : a))}
                  onClick={() => toggle(o)}
                  className={menuItem}
                >
                  <span aria-hidden="true" className={cn("grid size-5 place-items-center rounded-[6px] border-2", on ? "border-edge bg-primary text-on-primary" : "border-line")}>
                    {on ? <CheckIcon className="size-3.5" /> : null}
                  </span>
                  {o.label}
                </div>
              );
            })}
          </div>
          {max !== undefined ? <p className="m-0 px-3 pb-1 pt-2 text-xs text-fg-muted">{value.length} of {max} picked</p> : null}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
      <span role="status" className="sr-only">{said}</span>
    </Popover>
  );
};

/* ==========================================================================
   FilterBar — search plus faceted filters, with the active ones as chips
   ========================================================================== */

export interface FacetOption { value: string; label: string; count?: number }
export interface Facet { id: string; label: string; options: FacetOption[] }
export type FilterValue = Record<string, string[]>;

export interface FilterBarProps extends Omit<ComponentProps<"div">, "onChange"> {
  facets: Facet[];
  value: FilterValue;
  onValueChange: (value: FilterValue) => void;
  search?: string;
  onSearchChange?: (search: string) => void;
  searchLabel?: string;
  /** e.g. 42 — said as "42 results". */
  resultCount?: number;
  resultLabel?: (n: number) => string;
  locale?: string;
}

const FacetMenu = ({ facet, picked, onToggle, onClear, locale }: { facet: Facet; picked: string[]; onToggle: (v: string) => void; onClear: () => void; locale?: string }) => {
  const [q, setQ] = useState("");
  const id = useId();
  const shown = q ? facet.options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : facet.options;
  const fmt = new Intl.NumberFormat(locale);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={picked.length ? `${facet.label}, ${picked.length} selected` : facet.label}
          className={cn(
            "flex min-h-9 items-center gap-1.5 rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 px-3 text-sm font-semibold outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus py-1 min-w-0 wrap-anywhere",
            picked.length ? "border-edge bg-accent text-on-accent" : "border-dashed border-line text-fg hover:border-fg-muted",
          )}
        >
          {picked.length ? null : <span aria-hidden="true">+</span>}
          {facet.label}{" "}
          {picked.length ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] bg-fg px-1.5 text-xs text-surface">{picked.length}</span> : null}
          <ChevronDownIcon aria-hidden="true" className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" arrow={false} className="w-64 p-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="px-2 pb-1 pt-1 font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">{facet.label}</legend>
          {facet.options.length > 7 ? (
            <input aria-label={`Search ${facet.label}`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="mb-1 h-9 w-full rounded-[10px] border-2 border-line bg-surface px-2.5 text-sm outline-none focus-visible:border-fg" />
          ) : null}
          <div className="flex max-h-64 flex-col overflow-auto">
            {shown.map((o) => (
              <label key={o.value} htmlFor={`${id}-${o.value}`} className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-sm hover:bg-sunken">
                <Checkbox id={`${id}-${o.value}`} checked={picked.includes(o.value)} onCheckedChange={() => onToggle(o.value)} className="size-5" />
                <span className="min-w-0 flex-1 wrap-anywhere">{o.label}</span>
                {o.count !== undefined ? <span className="text-xs tabular-nums text-fg-muted">{fmt.format(o.count)}</span> : null}
              </label>
            ))}
            {shown.length === 0 ? <p className="m-0 px-2 py-3 text-sm text-fg-muted">No matches</p> : null}
          </div>
        </fieldset>
        {picked.length ? (
          <button type="button" onClick={onClear} className="mt-1 w-full rounded-[10px] px-2 py-1.5 text-start text-sm font-semibold text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus">
            Clear {facet.label.toLowerCase()}
          </button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
};

/**
 * FilterBar — a search box and one menu per facet (Status, Owner, Tag…),
 * each a list of checkboxes with counts. What's on shows as chips you can
 * remove, and the result count is announced as it changes.
 */
export const FilterBar = ({ facets, value, onValueChange, search, onSearchChange, searchLabel = "Search", resultCount, resultLabel = (n) => `${n} result${n === 1 ? "" : "s"}`, locale, className, ...props }: FilterBarProps) => {
  const active = facets.flatMap((f) => (value[f.id] ?? []).map((v) => ({ facet: f, value: v, label: f.options.find((o) => o.value === v)?.label ?? v })));
  const toggle = (fid: string, v: string) => {
    const cur = value[fid] ?? [];
    onValueChange({ ...value, [fid]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };
  return (
    <div role="search" aria-label="Filters" data-slot="filter-bar" className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2">
        {onSearchChange ? (
          <input type="search" aria-label={searchLabel} placeholder={`${searchLabel}…`} value={search ?? ""} onChange={(e) => onSearchChange(e.target.value)} className="h-9 w-full rounded-pill border-2 border-line bg-surface px-3.5 text-sm text-fg outline-none placeholder:text-fg-muted focus-visible:border-fg sm:w-56" />
        ) : null}
        {facets.map((f) => (
          <FacetMenu key={f.id} facet={f} picked={value[f.id] ?? []} locale={locale} onToggle={(v) => toggle(f.id, v)} onClear={() => onValueChange({ ...value, [f.id]: [] })} />
        ))}
        {resultCount !== undefined ? <p role="status" className="m-0 ms-auto text-sm font-semibold tabular-nums text-fg-muted">{resultLabel(resultCount)}</p> : null}
      </div>
      {active.length ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <ul aria-label="Active filters" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {active.map((a) => (
              <li key={`${a.facet.id}:${a.value}`} className="flex items-center gap-1 rounded-[min(var(--yay-radius-pill),0.875rem)] bg-sunken py-0.5 ps-2.5 pe-0.5 text-xs font-semibold min-w-0 wrap-anywhere">
                <span className="text-fg-muted min-w-0 wrap-anywhere">{a.facet.label}:</span> {a.label}
                <button type="button" aria-label={`Remove ${a.facet.label}: ${a.label}`} onClick={() => toggle(a.facet.id, a.value)} className="grid size-5 place-items-center rounded-full outline-none hover:bg-fg/10 focus-visible:outline-2 focus-visible:outline-focus">
                  <CloseIcon className="size-3" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => { onValueChange(Object.fromEntries(facets.map((f) => [f.id, []]))); onSearchChange?.(""); }} className="max-w-full wrap-anywhere rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-xs font-bold underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus">
            Clear all
          </button>
        </div>
      ) : null}
    </div>
  );
};

/* ==========================================================================
   JsonViewer — a collapsible JSON tree
   ========================================================================== */

export interface JsonViewerProps extends ComponentProps<"section"> {
  data: unknown;
  label?: string;
  /** Open this many levels at first. */
  defaultExpandDepth?: number;
  /** Shows a copy button for the whole JSON. */
  copyable?: boolean;
}

type JPath = string;
const walk = (data: unknown, path: JPath, out: JPath[]) => {
  if (data && typeof data === "object") {
    out.push(path);
    for (const [k, v] of Object.entries(data)) walk(v, `${path}.${k}`, out);
  }
  return out;
};

const JsonValue = ({ v }: { v: unknown }) => {
  if (v === null) return <span className="text-fg-muted min-w-0 wrap-anywhere">null</span>;
  if (typeof v === "string") return <span className="break-all text-success">&quot;{v}&quot;</span>;
  if (typeof v === "number") return <span className="text-[color-mix(in_oklab,var(--color-sky)_60%,var(--color-fg))]">{String(v)}</span>;
  if (typeof v === "boolean") return <span className="text-berry">{String(v)}</span>;
  return <span>{String(v)}</span>;
};

/**
 * JsonViewer — JSON as a tree: open and close objects and arrays, see their
 * size when closed, expand or collapse everything, and copy it. Each branch
 * is a real button with aria-expanded, so it works with a keyboard and a
 * screen reader without a custom tree widget.
 */
export const JsonViewer = ({ data, label = "JSON", defaultExpandDepth = 1, copyable = true, className, ...props }: JsonViewerProps) => {
  const all = useMemo(() => walk(data, "$", []), [data]);
  const [open, setOpen] = useState<Set<JPath>>(() => new Set(all.filter((p) => p.split(".").length <= defaultExpandDepth)));
  const id = useId();
  const toggle = (p: JPath) => setOpen((s) => { const n = new Set(s); if (n.has(p)) n.delete(p); else n.add(p); return n; });

  const node = (key: string | null, v: unknown, path: JPath, last: boolean): ReactNode => {
    const comma = last ? "" : ",";
    const keyEl = key !== null ? <><span className="text-primary">{/^\d+$/.test(key) ? key : `"${key}"`}</span>: </> : null;
    if (v && typeof v === "object") {
      const isArr = Array.isArray(v);
      const entries = Object.entries(v);
      const [o, c] = isArr ? ["[", "]"] : ["{", "}"];
      const isOpen = open.has(path);
      const size = `${entries.length} ${isArr ? (entries.length === 1 ? "item" : "items") : entries.length === 1 ? "key" : "keys"}`;
      return (
        <li key={path}>
          <button type="button" aria-expanded={isOpen} onClick={() => toggle(path)} disabled={!entries.length} className="-ms-4 inline-flex items-baseline gap-1 rounded-[4px] text-start outline-none hover:bg-fg/5 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-focus">
            <span aria-hidden="true" className="inline-block w-3 text-fg-muted">{entries.length ? (isOpen ? "▾" : "▸") : ""}</span>
            <span>{keyEl}{o}{!isOpen || !entries.length ? <><span className="mx-1 rounded-[4px] bg-sunken px-1 text-[11px] text-fg-muted">{size}</span>{c}{comma}</> : null}</span>
          </button>
          {isOpen && entries.length ? (
            <>
              <ul className="m-0 list-none border-s border-dashed border-line ps-5">{entries.map(([k, x], i) => node(isArr ? String(i) : k, x, `${path}.${k}`, i === entries.length - 1))}</ul>
              <span>{c}{comma}</span>
            </>
          ) : null}
        </li>
      );
    }
    return <li key={path}>{keyEl}<JsonValue v={v} />{comma}</li>;
  };

  return (
    <section aria-labelledby={id} data-slot="json-viewer" className={cn("flex min-w-0 flex-col overflow-hidden rounded-card border-2 border-line bg-surface", className)} {...props}>
      <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-line bg-sunken px-3 py-1.5">
        <h3 id={id} className="m-0 me-auto font-display text-sm font-bold">{label}</h3>
        <button type="button" onClick={() => setOpen(new Set(all))} className="rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-1 text-xs font-semibold outline-none hover:bg-fg/8 focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">Expand all</button>
        <button type="button" onClick={() => setOpen(new Set())} className="rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-1 text-xs font-semibold outline-none hover:bg-fg/8 focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">Collapse all</button>
        {copyable ? <ClipboardButton value={JSON.stringify(data, null, 2)} copyLabel="Copy JSON" /> : null}
      </div>
      <ul className="m-0 max-h-[28rem] list-none overflow-auto py-3 pe-3 ps-7 font-mono text-[13px] leading-6">{node(null, data, "$", true)}</ul>
    </section>
  );
};

/* ==========================================================================
   EmojiPicker — search, categories and recents
   ========================================================================== */

export interface Emoji { char: string; name: string }
export interface EmojiCategory { id: string; label: string; icon: string; emojis: Emoji[] }

const raw: [string, string, string, string][] = [
  ["smileys", "Smileys", "😀", "😀 grinning|😃 smiling with big eyes|😄 grin|😁 beaming|😆 laughing|😅 sweat smile|😂 tears of joy|🙂 slight smile|😉 wink|😊 blush|😇 halo|🥰 hearts|😍 heart eyes|🤩 star struck|😘 kiss|😋 yum|😛 tongue out|🤔 thinking|🤨 raised eyebrow|😐 neutral|😴 sleeping|😎 cool|🥳 party|😏 smirk|😕 confused|😮 surprised|😢 crying|😭 sobbing|😤 huff|😡 angry|🤯 mind blown|🥺 pleading|🫠 melting|🤗 hug|🫡 salute|🙃 upside down"],
  ["people", "People", "👋", "👋 wave|👍 thumbs up|👎 thumbs down|👏 clap|🙌 raised hands|🙏 thank you|🤝 handshake|💪 strong|✌️ peace|🤞 fingers crossed|👌 ok hand|🫶 heart hands|👀 eyes|🧠 brain|🙋 raising hand|🤷 shrug|🤦 facepalm|🧑‍💻 coder|🧑‍🍳 cook|🧑‍🎨 artist"],
  ["nature", "Nature", "🌿", "🐶 dog|🐱 cat|🦊 fox|🐻 bear|🐼 panda|🐸 frog|🐝 bee|🦋 butterfly|🐢 turtle|🐙 octopus|🌵 cactus|🌿 herb|🍀 clover|🌸 blossom|🌻 sunflower|🌈 rainbow|☀️ sun|🌙 moon|⭐ star|❄️ snowflake|🔥 fire|🌊 wave water"],
  ["food", "Food", "🍕", "🍎 apple|🍋 lemon|🍌 banana|🍓 strawberry|🥑 avocado|🥕 carrot|🌽 corn|🍞 bread|🥐 croissant|🧀 cheese|🍔 burger|🍕 pizza|🌮 taco|🍣 sushi|🍜 noodles|🍩 doughnut|🍪 cookie|🎂 cake|☕ coffee|🍵 tea|🧋 bubble tea|🍷 wine"],
  ["activity", "Activity", "⚽", "⚽ football|🏀 basketball|🎾 tennis|🏓 ping pong|🎯 bullseye|🎮 video game|🎲 dice|🧩 puzzle|🎨 palette|🎸 guitar|🎧 headphones|🎤 microphone|🏆 trophy|🥇 gold medal|🎉 tada|🎈 balloon|🎁 gift|🎟️ ticket"],
  ["travel", "Travel", "✈️", "🚗 car|🚕 taxi|🚲 bike|🛴 scooter|🚆 train|✈️ plane|🚀 rocket|⛵ boat|🏠 house|🏢 office|🏖️ beach|⛰️ mountain|🗺️ map|🧭 compass|⛺ tent|🌍 globe"],
  ["objects", "Objects", "💡", "💡 idea|📌 pin|📎 paperclip|✏️ pencil|📝 memo|📅 calendar|📈 chart up|📉 chart down|💼 briefcase|💻 laptop|📱 phone|⌚ watch|🔒 lock|🔑 key|🛠️ tools|📦 package|✉️ envelope|🔔 bell|⏰ alarm|💰 money bag|🧾 receipt"],
  ["symbols", "Symbols", "❤️", "❤️ red heart|🧡 orange heart|💛 yellow heart|💚 green heart|💙 blue heart|💜 purple heart|🖤 black heart|💯 hundred|✅ check|❌ cross|⚠️ warning|❓ question|❗ exclamation|➕ plus|🔁 repeat|✨ sparkles|💥 boom|💬 speech|🆕 new|🆗 ok"],
];

export const EMOJI_CATEGORIES: EmojiCategory[] = raw.map(([id, label, icon, list]) => ({
  id,
  label,
  icon,
  emojis: list.split("|").map((s) => {
    const i = s.indexOf(" ");
    return { char: s.slice(0, i), name: s.slice(i + 1) };
  }),
}));

export interface EmojiPickerProps extends Omit<ComponentProps<"div">, "onSelect"> {
  onSelect: (emoji: Emoji) => void;
  /** Recently used, newest first (as characters). */
  recent?: string[];
  categories?: EmojiCategory[];
  columns?: number;
}

/**
 * EmojiPicker — search by name, jump by category, and pick with the mouse or
 * the arrow keys (one Tab stop for the whole grid). Every emoji has a name,
 * so screen readers say “thumbs up”, not a code point.
 */
export const EmojiPicker = ({ onSelect, recent = [], categories = EMOJI_CATEGORIES, columns = 8, className, ...props }: EmojiPickerProps) => {
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(0);
  const [hover, setHover] = useState<Emoji | null>(null);
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);
  const byChar = useMemo(() => new Map(categories.flatMap((c) => c.emojis.map((e) => [e.char, e] as const))), [categories]);

  const sections = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle) {
      const hits = categories.flatMap((c) => c.emojis).filter((e) => e.name.includes(needle));
      return [{ id: "results", label: "Results", icon: "🔎", emojis: hits }];
    }
    const rec = recent.map((c) => byChar.get(c) ?? { char: c, name: c }).slice(0, columns * 2);
    return [...(rec.length ? [{ id: "recent", label: "Recent", icon: "🕘", emojis: rec }] : []), ...categories];
  }, [q, categories, recent, byChar, columns]);

  const flat = sections.flatMap((s) => s.emojis);
  const idx = Math.min(focus, Math.max(0, flat.length - 1));
  const move = (to: number) => {
    const n = Math.max(0, Math.min(flat.length - 1, to));
    setFocus(n);
    grid.current?.querySelector<HTMLButtonElement>(`[data-i="${n}"]`)?.focus();
  };
  const onKey = (e: ReactKeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const map: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: columns, ArrowUp: -columns };
    if (e.key in map) { e.preventDefault(); move(idx + map[e.key]!); }
    if (e.key === "Home") { e.preventDefault(); move(0); }
    if (e.key === "End") { e.preventDefault(); move(flat.length - 1); }
  };

  let n = -1;
  return (
    <div data-slot="emoji-picker" className={cn("flex w-[22rem] max-w-full flex-col overflow-hidden rounded-card border-2 border-edge bg-surface shadow-sticker", className)} {...props}>
      <div className="p-2">
        <input type="search" aria-label="Search emoji" placeholder="Search emoji…" value={q} onChange={(e) => { setQ(e.target.value); setFocus(0); }} className="h-9 w-full rounded-[10px] border-2 border-line bg-surface px-2.5 text-sm text-fg outline-none placeholder:text-fg-muted focus-visible:border-fg" />
      </div>
      {!q ? (
        <nav aria-label="Emoji categories" className="flex gap-0.5 overflow-x-auto border-b-2 border-line px-1.5 pb-1">
          {sections.map((s) => (
            <button key={s.id} type="button" aria-label={s.label} title={s.label} onClick={() => grid.current?.querySelector(`#${CSS.escape(`${id}-${s.id}`)}`)?.scrollIntoView({ block: "start" })} className="grid size-8 shrink-0 place-items-center rounded-[8px] text-lg outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">
              <span aria-hidden="true">{s.icon}</span>
            </button>
          ))}
        </nav>
      ) : null}
      <div ref={grid} onKeyDown={onKey} className="h-64 overflow-y-auto px-2 pb-2">
        {flat.length === 0 ? <p role="status" className="m-0 px-2 py-10 text-center text-sm break-words text-fg-muted">No emoji match “{q}”.</p> : null}
        {sections.map((s) =>
          s.emojis.length ? (
            <div key={s.id} role="group" aria-labelledby={`${id}-${s.id}`}>
              <div id={`${id}-${s.id}`} className="sticky top-0 z-[1] m-0 bg-surface py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-fg-muted">{s.label}</div>
              <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {s.emojis.map((e) => {
                  n += 1;
                  const i = n;
                  return (
                    <button
                      key={`${s.id}-${e.char}`}
                      type="button"
                      data-i={i}
                      tabIndex={i === idx ? 0 : -1}
                      aria-label={e.name}
                      onFocus={() => { setFocus(i); setHover(e); }}
                      onMouseEnter={() => setHover(e)}
                      onClick={() => onSelect(e)}
                      className="grid aspect-square place-items-center rounded-[8px] text-[1.35rem] outline-none hover:bg-sunken focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-edge motion-reduce:transition-none"
                    >
                      <span aria-hidden="true">{e.char}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null,
        )}
      </div>
      <div aria-hidden="true" className="flex h-10 items-center gap-2 border-t-2 border-line px-3 text-sm">
        {hover ? <><span className="text-xl">{hover.char}</span><span className="truncate font-semibold capitalize">{hover.name}</span></> : <span className="text-fg-muted min-w-0 wrap-anywhere">Pick an emoji</span>}
      </div>
    </div>
  );
};

/* ==========================================================================
   ModelPicker — pick an AI model, with speed, cost and context said in words
   ========================================================================== */

export interface ModelOption {
  id: string;
  name: string;
  description?: string;
  provider?: string;
  /** 1 slow – 3 fast. */
  speed?: 1 | 2 | 3;
  /** 1 cheap – 3 pricey. */
  cost?: 1 | 2 | 3;
  /** Context window in tokens. */
  context?: number;
  badge?: string;
  disabled?: boolean;
}

export interface ModelPickerProps {
  models: ModelOption[];
  value: string;
  onValueChange: (id: string) => void;
  label?: string;
  className?: string;
  locale?: string;
}

const speedWords = ["", "Slower", "Balanced", "Fast"];
const costWords = ["", "Low cost", "Medium cost", "High cost"];
const fmtTokens = (n: number, locale?: string) => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(n);

const Dots = ({ n, of = 3, label }: { n: number; of?: number; label: string }) => (
  <span role="img" aria-label={label} className="flex gap-0.5">
    {Array.from({ length: of }, (_, i) => <span key={i} className={cn("size-1.5 rounded-full", i < n ? "bg-current" : "bg-current opacity-20")} />)}
  </span>
);

/**
 * ModelPicker — a menu of models. Each shows what it's for, how fast and
 * how costly it is (as dots and in words) and its context size. Arrow keys
 * move, Enter picks; it's a radio group, so the current one is announced.
 */
export const ModelPicker = ({ models, value, onValueChange, label = "Model", className, locale }: ModelPickerProps) => {
  const cur = models.find((m) => m.id === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" data-slot="model-picker" aria-label={`${label}: ${cur?.name ?? "none"}`} className={cn("flex min-h-10 items-center gap-2 rounded-[min(var(--yay-radius-pill),1.375rem)] border-2 border-line bg-surface ps-3 pe-2 text-sm font-semibold text-fg outline-none hover:border-fg-muted focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus data-[state=open]:border-fg py-1 min-w-0 wrap-anywhere", className)}>
          <span aria-hidden="true">✦</span>
          {cur?.name ?? "Pick a model"}
          <ChevronDownIcon aria-hidden="true" className="size-4 text-fg-muted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[min(22rem,calc(100vw-1.5rem))]">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {models.map((m) => (
            <DropdownMenuRadioItem key={m.id} value={m.id} disabled={m.disabled} className="items-start py-2.5">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-2">
                  <span className="font-bold">{m.name}</span>
                  {m.badge ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] border border-current px-1.5 text-[10px] font-bold uppercase tracking-wide">{m.badge}</span> : null}
                  {m.provider ? <span className="ms-auto text-xs opacity-70">{m.provider}</span> : null}
                </span>
                {m.description ? <span className="text-xs leading-snug opacity-80">{m.description}</span> : null}
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] opacity-80">
                  {m.speed ? <span className="flex items-center gap-1"><Dots n={m.speed} label={speedWords[m.speed]!} /><span aria-hidden="true">{speedWords[m.speed]}</span></span> : null}
                  {m.cost ? <span className="flex items-center gap-1"><Dots n={m.cost} label={costWords[m.cost]!} /><span aria-hidden="true">{costWords[m.cost]}</span></span> : null}
                  {m.context ? <span>{fmtTokens(m.context, locale)} context</span> : null}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/* ==========================================================================
   WorkspaceSwitcher — switch workspace, plus the signed-in user's menu
   ========================================================================== */

export interface Workspace { id: string; name: string; plan?: string; color?: string; unread?: number }
export interface MenuAction { id: string; label: string; icon?: ReactNode; onSelect: () => void; tone?: "default" | "danger" }

export interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  value: string;
  onValueChange: (id: string) => void;
  onCreate?: () => void;
  /** The signed-in person, shown at the bottom. */
  user?: { name: string; email?: string };
  /** Account items, e.g. Profile, Settings, Sign out. */
  actions?: MenuAction[];
  className?: string;
  /** Shrink to just the square (for a collapsed sidebar). */
  compact?: boolean;
}

const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const wsColors = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink", "bg-berry text-ink"];
const wsColor = (id: string) => wsColors[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % wsColors.length]!;

const WsMark = ({ w, size = "size-7" }: { w: Workspace; size?: string }) => <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-[8px] border-2 border-edge font-display text-[11px] font-extrabold", size, w.color ? "" : wsColor(w.id))} style={w.color ? { background: w.color } : undefined}>{initials(w.name)}</span>;

/**
 * WorkspaceSwitcher — the top-of-sidebar menu: the current workspace and
 * plan, a radio list of the others (with unread counts), “New workspace”,
 * and the signed-in person's own items like Settings and Sign out.
 */
export const WorkspaceSwitcher = ({ workspaces, value, onValueChange, onCreate, user, actions = [], className, compact }: WorkspaceSwitcherProps) => {
  const cur = workspaces.find((w) => w.id === value) ?? workspaces[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" data-slot="workspace-switcher" aria-label={compact ? `Workspace: ${cur?.name}` : undefined} className={cn("flex min-w-0 max-w-full items-center gap-2.5 rounded-[14px] p-1.5 text-start outline-none hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus data-[state=open]:bg-sunken", !compact && "w-full pe-2.5", className)}>
          {cur ? <WsMark w={cur} size="size-9" /> : null}
          {!compact && cur ? (
            <>
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="truncate text-sm font-bold min-w-0">{cur.name}{cur.plan ? <span className="sr-only">,&nbsp;</span> : null}</span>
                {cur.plan ? <span className="truncate text-xs text-fg-muted">{cur.plan}</span> : null}
              </span>
              <ChevronDownIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
            </>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {workspaces.map((w) => (
            <DropdownMenuRadioItem key={w.id} value={w.id} aria-label={w.unread ? `${w.name}, ${w.unread} unread` : w.name}>
              <WsMark w={w} size="size-6" />
              <span className="min-w-0 flex-1 truncate">{w.name}</span>{" "}
              {w.unread ? <span className="rounded-[min(var(--yay-radius-pill),0.875rem)] bg-primary px-1.5 text-xs font-bold text-on-primary">{w.unread}</span> : null}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {onCreate ? <DropdownMenuItem onSelect={onCreate}><span aria-hidden="true" className="grid size-6 place-items-center rounded-[8px] border-2 border-dashed border-line">+</span>New workspace</DropdownMenuItem> : null}
        {user || actions.length ? <DropdownMenuSeparator /> : null}
        {user ? (
          <div className="flex flex-col px-3 py-1.5 leading-tight">
            <span className="text-sm font-bold">{user.name}</span>
            {user.email ? <span className="truncate text-xs text-fg-muted">{user.email}</span> : null}
          </div>
        ) : null}
        {actions.map((a) => (
          <DropdownMenuItem key={a.id} tone={a.tone === "danger" ? "danger" : "default"} onSelect={a.onSelect}>
            {a.icon ? <span aria-hidden="true">{a.icon}</span> : null}
            {a.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
