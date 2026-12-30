"use client";

import { useId, useState, type ComponentProps, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { cn } from "../lib/cn";
import { Checkbox } from "./checkbox";
import { Input } from "./input";

/**
 * TransferList — two lists side by side; tick items and move them across.
 * `value` holds the keys on the right ("chosen") side.
 */

export interface TransferOption {
  value: string;
  label: ReactNode;
  /** Plain text for search and announcements, when label isn't a string. */
  text?: string;
  disabled?: boolean;
}

export interface TransferListProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  options: TransferOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  searchable?: boolean;
  labels?: {
    available?: string;
    chosen?: string;
    search?: string;
    empty?: string;
    moveRight?: string;
    moveAllRight?: string;
    moveLeft?: string;
    moveAllLeft?: string;
    selected?: (n: number, total: number) => string;
    moved?: (n: number, to: string) => string;
  };
}

const textOf = (o: TransferOption) => o.text ?? (typeof o.label === "string" ? o.label : o.value);

export const TransferList = ({
  options,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  searchable = true,
  labels: l,
  className,
  ...props
}: TransferListProps) => {
  const labels = {
    available: "Available",
    chosen: "Chosen",
    search: "Search",
    empty: "Nothing here",
    moveRight: "Move selected to",
    moveAllRight: "Move all to",
    moveLeft: "Move selected to",
    moveAllLeft: "Move all to",
    selected: (n: number, t: number) => `${n}/${t} selected`,
    moved: (n: number, to: string) => `${n} moved to ${to}`,
    ...l,
  };
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [announce, setAnnounce] = useState("");

  const chosenSet = new Set(value);
  const left = options.filter((o) => !chosenSet.has(o.value));
  // keep the chosen side in the order items were chosen
  const right = value.map((v) => options.find((o) => o.value === v)).filter(Boolean) as TransferOption[];

  const commit = (next: string[], moved: number, to: string) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
    setChecked(new Set());
    setAnnounce(labels.moved(moved, to));
  };

  const moveRight = (items: TransferOption[]) => {
    const add = items.filter((o) => !o.disabled).map((o) => o.value);
    if (add.length) commit([...value, ...add], add.length, labels.chosen);
  };
  const moveLeft = (items: TransferOption[]) => {
    const drop = new Set(items.filter((o) => !o.disabled).map((o) => o.value));
    if (drop.size) commit(value.filter((v) => !drop.has(v)), drop.size, labels.available);
  };

  const toggle = (v: string) =>
    setChecked((s) => {
      const n = new Set(s);
      if (n.has(v)) n.delete(v);
      else n.add(v);
      return n;
    });

  const leftChecked = left.filter((o) => checked.has(o.value));
  const rightChecked = right.filter((o) => checked.has(o.value));

  const arrow = (d: string) => (
    <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
  const moveBtn = "grid size-10 place-items-center rounded-[12px] border-[3px] border-edge bg-surface text-fg shadow-sticker transition-[background-color] duration-(--yay-duration-base) hover:bg-sunken disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

  return (
    <div data-slot="transfer-list" className={cn("grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]", className)} {...props}>
      <Side title={labels.available} items={left} checked={checked} toggle={toggle} setChecked={setChecked} searchable={searchable} labels={labels} />
      <div role="group" aria-label="Move items" className="flex justify-center gap-2 sm:flex-col">
        <button type="button" className={moveBtn} disabled={!leftChecked.length} onClick={() => moveRight(leftChecked)} aria-label={`${labels.moveRight} ${labels.chosen}`}>
          {arrow("M9 6l6 6-6 6")}
        </button>
        <button type="button" className={moveBtn} disabled={!left.length} onClick={() => moveRight(left)} aria-label={`${labels.moveAllRight} ${labels.chosen}`}>
          {arrow("M6 6l6 6-6 6M12 6l6 6-6 6")}
        </button>
        <button type="button" className={moveBtn} disabled={!rightChecked.length} onClick={() => moveLeft(rightChecked)} aria-label={`${labels.moveLeft} ${labels.available}`}>
          {arrow("M15 6l-6 6 6 6")}
        </button>
        <button type="button" className={moveBtn} disabled={!right.length} onClick={() => moveLeft(right)} aria-label={`${labels.moveAllLeft} ${labels.available}`}>
          {arrow("M18 6l-6 6 6 6M12 6l-6 6 6 6")}
        </button>
      </div>
      <Side title={labels.chosen} items={right} checked={checked} toggle={toggle} setChecked={setChecked} searchable={searchable} labels={labels} />
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
};

const Side = ({
  title,
  items,
  checked,
  toggle,
  setChecked,
  searchable,
  labels,
}: {
  title: string;
  items: TransferOption[];
  checked: Set<string>;
  toggle: (v: string) => void;
  setChecked: Dispatch<SetStateAction<Set<string>>>;
  searchable: boolean;
  labels: { search: string; empty: string; selected: (n: number, t: number) => string };
}) => {
  const [q, setQ] = useState("");
  const id = useId();
  const shown = q ? items.filter((o) => textOf(o).toLowerCase().includes(q.toLowerCase())) : items;
  const enabled = shown.filter((o) => !o.disabled);
  const nChecked = enabled.filter((o) => checked.has(o.value)).length;
  const all = enabled.length > 0 && nChecked === enabled.length;

  return (
    <section aria-labelledby={`${id}-t`} className="flex min-w-0 flex-col overflow-hidden rounded-[18px] border-2 border-line bg-surface">
      <header className="flex items-center gap-2.5 border-b-2 border-dashed border-line bg-sunken/70 px-3 py-2">
        <Checkbox
          aria-label={`Select all in ${title}`}
          checked={all ? true : nChecked ? "indeterminate" : false}
          disabled={!enabled.length}
          onCheckedChange={() =>
            setChecked((s) => {
              const n = new Set(s);
              enabled.forEach((o) => (all ? n.delete(o.value) : n.add(o.value)));
              return n;
            })
          }
        />
        <h3 id={`${id}-t`} className="m-0 flex-1 font-display text-sm font-bold">{title}</h3>
        <span className="text-xs tabular-nums text-fg-muted min-w-0 wrap-anywhere">{labels.selected(nChecked, items.length)}</span>
      </header>
      {searchable ? (
        <div className="border-b-2 border-dashed border-line p-2">
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.search} aria-label={`${labels.search} ${title}`} className="h-9 text-sm" />
        </div>
      ) : null}
      <ul className="m-0 flex h-56 list-none flex-col overflow-y-auto p-1.5">
        {shown.length ? (
          shown.map((o) => (
            <li key={o.value}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-sm hover:bg-fg/5",
                  checked.has(o.value) && "bg-accent/30",
                  o.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <Checkbox checked={checked.has(o.value)} disabled={o.disabled} onCheckedChange={() => toggle(o.value)} />
                <span className="min-w-0 truncate">{o.label}</span>
              </label>
            </li>
          ))
        ) : (
          <li className="grid h-full place-items-center text-sm text-fg-muted">{labels.empty}</li>
        )}
      </ul>
    </section>
  );
};
