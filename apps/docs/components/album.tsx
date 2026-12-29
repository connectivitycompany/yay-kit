"use client";

import { NewLabel } from "@/components/new-label";
import { isNew } from "@/lib/whats-new";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Badge, Input, cn } from "@yaykit/ui";
import type { CatalogCategory, CatalogEntry } from "@/lib/catalog";
import { BlurIn } from "./blur-in";
import { Thumb } from "./thumb";
import { allGestures, gestureLabels, gesturesFor, type Gesture } from "@/lib/gestures";

type Filter = "all" | "new" | "ready" | "planned";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "new", label: "New" },
  { value: "ready", label: "Collected" },
  { value: "planned", label: "Empty slots" },
];

export const Album = ({ catalog }: { catalog: CatalogCategory[] }) => {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());

  const visible = useMemo(
    () =>
      catalog
        .map((cat) => ({
          ...cat,
          items: cat.items.filter(
            (i) =>
              (filter === "all" || (filter === "new" ? isNew(`/primitives/${i.slug}`) : i.status === filter)) &&
              (!gesture || gesturesFor(i.slug).includes(gesture)) &&
              (!q || i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)),
          ),
        }))
        .filter((cat) => cat.items.length > 0),
    [catalog, filter, q, gesture],
  );
  const shown = visible.reduce((n, c) => n + c.items.length, 0);
  // cards that come back while you search or filter are just there
  const [sifted, setSifted] = useState(false);
  if (!sifted && (query || gesture || filter !== "all")) setSifted(true);
  // with every slot filled, "Collected" is everything and "Empty slots" is nothing
  const gaps = catalog.some((c) => c.items.some((i) => i.status === "planned"));
  const total = catalog.reduce((n, c) => n + c.items.length, 0);

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Show" className="inline-flex w-fit max-w-full gap-1 rounded-[16px] bg-sunken p-1.5">
          {filters.filter((f) => gaps || f.value === "all" || f.value === "new").map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "h-9 whitespace-nowrap rounded-[10px] border-[3px] border-transparent px-2.5 font-display text-sm font-bold text-fg-muted sm:px-3.5",
                "transition-[background-color,color,rotate] duration-300 ease-pop hover:text-fg",
                "aria-pressed:-rotate-[1.5deg] aria-pressed:border-edge aria-pressed:bg-surface aria-pressed:text-fg aria-pressed:shadow-sticker",
                "motion-reduce:aria-pressed:rotate-0",
                "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Input
            type="search"
            aria-label="Search primitives"
            placeholder={`Search ${total} primitives…`}
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            className="ps-10"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5 20 20" />
          </svg>
        </div>
      </div>

      <div role="group" aria-label="Filter by gesture" className="-mt-6 flex flex-wrap items-center gap-1.5">
        <span className="me-1 text-sm font-semibold text-fg-muted">By gesture:</span>
        {allGestures.map((gst) => (
          <button
            key={gst}
            type="button"
            aria-pressed={gesture === gst}
            onClick={() => setGesture((cur) => (cur === gst ? null : gst))}
            className={cn(
              "h-8 rounded-pill border-2 border-line bg-surface px-3 text-sm font-semibold transition-[rotate,background-color,border-color,color] hover:border-fg-muted/60",
              "aria-pressed:-rotate-2 aria-pressed:border-edge aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:shadow-sticker motion-reduce:aria-pressed:rotate-0",
              "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
            )}
          >
            {gestureLabels[gst]}
          </button>
        ))}
        {gesture ? <button type="button" onClick={() => setGesture(null)} className="ms-1 text-sm font-semibold underline decoration-primary decoration-2 underline-offset-2">Clear</button> : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown} primitives shown
      </p>

      {visible.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-card border-2 border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-2xl font-extrabold">{query ? <>No stickers match “{query}”.</> : "Nothing here."}</p>
          <p className="text-fg-muted">Try a shorter word, or switch the filter to Everything.</p>
        </div>
      ) : (
        visible.map((cat) => <AlbumPage key={cat.id} category={cat} full={catalog.find((c) => c.id === cat.id)!} still={sifted} />)
      )}
    </div>
  );
};

const AlbumPage = ({ category, full, still }: { category: CatalogCategory; full: CatalogCategory; still: boolean }) => {
  const collected = full.items.filter((i) => i.status === "ready").length;
  return (
    <section id={category.id} aria-labelledby={`${category.id}-title`} className="scroll-mt-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 border-dashed border-line pb-4">
        <div className="flex flex-col gap-1">
          <h2 id={`${category.id}-title`} className="font-display text-3xl font-extrabold tracking-[-0.035em]">
            {category.title}
          </h2>
          <p className="text-fg-muted">{category.blurb}</p>
        </div>
        <span className="font-display text-sm font-bold text-fg-muted">
          <span className="text-fg">{collected}</span> / {full.items.length} collected
        </span>
      </div>
      <ul className="grid gap-x-6 gap-y-7 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {category.items.map((item, i) => (
          <li key={item.slug}>
            <BlurIn order={i % 3} off={still} className="h-full">
              <Slot entry={item} index={i} />
            </BlurIn>
          </li>
        ))}
      </ul>
    </section>
  );
};

const tilts = ["-rotate-[0.8deg]", "rotate-[0.6deg]", "-rotate-[0.3deg]", "rotate-[1deg]"];

const Slot = ({ entry, index }: { entry: CatalogEntry; index: number }) => {
  const ready = entry.status === "ready";
  return (
    <Link
      href={`/primitives/${entry.slug}`}
      className={cn(
        "group relative flex h-full flex-col overflow-visible rounded-card outline-none",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
        ready
          ? [
              "border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker",
              tilts[index % tilts.length],
              "transition-[box-shadow] duration-(--yay-duration-base) ease-pop",
              "hover:shadow-sticker-lift",
              "motion-reduce:rotate-0 motion-reduce:transition-none",
            ]
          : [
              "border-2 border-dashed border-line bg-transparent",
              "transition-[border-color,background-color] duration-300 hover:border-fg-muted/60 hover:bg-surface/40",
            ],
      )}
    >
      <div
        className={cn(
          "relative h-36 overflow-hidden rounded-t-[calc(var(--yay-radius-card)-3px)]",
          ready
            ? "bg-sunken bg-[linear-gradient(to_right,rgb(var(--yay-shadow-ink)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--yay-shadow-ink)/0.05)_1px,transparent_1px)] bg-size-[16px_16px]"
            : "",
        )}
      >
        <Thumb entry={entry} />
      </div>

      <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-3">
        <span className="flex items-center gap-2 font-display text-lg font-extrabold leading-tight tracking-[-0.02em]">
          {entry.name}
          <NewLabel href={`/primitives/${entry.slug}`} />
        </span>
        <span className={cn("text-sm leading-snug", ready ? "text-fg-muted" : "text-fg-muted/90")}>
          {entry.description}
        </span>
      </div>

      {ready ? (
        <Badge variant="mint" tilt="right" className="absolute -end-2 -top-2.5">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          Ready
        </Badge>
      ) : (
        <span className="absolute end-3 top-3 rotate-6 rounded-[6px] border-2 border-dashed border-fg-muted/40 px-1.5 py-0.5 font-display text-[0.65rem] font-bold uppercase tracking-[0.1em] text-fg-muted">
          Soon
        </span>
      )}
    </Link>
  );
};
