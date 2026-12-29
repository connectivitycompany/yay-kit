"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge, Button, ClientOnly, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  Field, NumberInput, PinMap, Skeleton, Slider, toast,
} from "@yaykit/ui";
import { kinds, stays, type Stay } from "./_lib/stays";

const eur = (n: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const NIGHTS = 3;

const Photo = ({ s, className = "" }: { s: Stay; className?: string }) => (
  <div aria-hidden="true" className={`relative grid place-items-center overflow-hidden ${className}`} style={{ background: `linear-gradient(140deg, ${s.tint}, color-mix(in oklab, ${s.tint} 55%, #1f1f1f 8%))` }}>
    <span className="text-6xl drop-shadow-sm">{s.emoji}</span>
  </div>
);

const Stays = () => {
  const [kind, setKind] = useState<(typeof kinds)[number]>("All");
  const [price, setPrice] = useState<[number, number]>([30, 300]);
  const [guests, setGuests] = useState(2);
  const [view, setView] = useState<"list" | "map">("list");
  const [hover, setHover] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<Stay | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const cards = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem("stays-saved") ?? "[]")); } catch {}
  }, []);
  const toggleSave = (id: string) =>
    setSaved((s) => {
      const n = s.includes(id) ? s.filter((x) => x !== id) : [...s, id];
      localStorage.setItem("stays-saved", JSON.stringify(n));
      return n;
    });

  const list = useMemo(() => stays.filter((s) => (kind === "All" || s.kind === kind) && s.price >= price[0] && s.price <= price[1] && s.guests >= guests), [kind, price, guests]);
  const pickedStay = list.find((s) => s.id === picked) ?? null;

  const card = (s: Stay) => {
    const isSaved = saved.includes(s.id);
    return (
      <li key={s.id} ref={(el) => { if (el) cards.current.set(s.id, el); }} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} className={`relative flex flex-col gap-2 rounded-card p-1 transition-colors ${picked === s.id ? "bg-sunken" : ""}`}>
        <Photo s={s} className="aspect-[4/3] rounded-[18px]" />
        <button type="button" aria-pressed={isSaved} onClick={() => toggleSave(s.id)} className="absolute end-3 top-3 z-[1] grid size-10 place-items-center rounded-full bg-surface/90 text-lg shadow-sm outline-none focus-visible:outline-3 focus-visible:outline-focus">
          <span aria-hidden="true">{isSaved ? "❤️" : "🤍"}</span>
          <span className="sr-only">Save {s.title}</span>
        </button>
        {s.superhost ? <Badge variant="paper" className="absolute start-3 top-3">Superhost</Badge> : null}
        <div className="flex flex-col gap-0.5 px-1 pb-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="m-0 text-base font-bold">
              <button type="button" onClick={() => setOpen(s)} className="text-start outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-3 focus-visible:after:outline-focus">{s.title}</button>
            </h2>
            <span className="shrink-0 text-sm"><span aria-hidden="true">★ </span><span className="sr-only">Rated </span>{s.rating.toFixed(2)}</span>
          </div>
          <p className="m-0 text-sm text-fg-muted">{s.kind} in {s.area} · {s.guests} guests · {s.beds} {s.beds > 1 ? "bedrooms" : "bedroom"}</p>
          <p className="m-0 text-sm"><strong>{eur(s.price)}</strong> a night</p>
        </div>
      </li>
    );
  };

  return (
    <main className="flex min-h-dvh flex-col">
      <h1 className="sr-only">Nestle stays</h1>
      <header className="sticky top-0 z-20 flex flex-col gap-3 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          <p className="m-0 font-display text-xl font-extrabold text-primary">nestle</p>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 rounded-pill border-2 border-line bg-surface px-4 py-1.5 text-sm sm:flex-none">
            <span className="font-semibold">Yerevan &amp; around</span>
            <span aria-hidden="true" className="text-fg-muted">·</span>
            <span>12–15 Dec</span>
            <span aria-hidden="true" className="text-fg-muted">·</span>
            <span>{guests} guests</span>
          </div>
          <span className="ms-auto text-sm text-fg-muted">{saved.length ? `${saved.length} saved` : ""}</span>
        </div>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div role="radiogroup" aria-label="Type of place" className="flex max-w-full gap-1.5 overflow-x-auto">
            {kinds.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className="shrink-0 rounded-pill border-2 border-line px-3 py-1 text-sm font-semibold outline-none aria-checked:border-fg aria-checked:bg-fg aria-checked:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                {k}
              </button>
            ))}
          </div>
          <div className="flex w-56 flex-col gap-1 text-sm">
            <span id="price-l" className="font-semibold">Price a night · {eur(price[0])}–{eur(price[1])}{price[1] >= 300 ? "+" : ""}</span>
            <Slider aria-labelledby="price-l" min={30} max={300} step={10} value={price} onValueChange={(v) => setPrice([v[0]!, v[1]!])} thumbLabels={["Lowest price", "Highest price"]} getValueText={(v) => eur(v)} />
          </div>
          <div className="w-36">
            <Field label="Guests"><NumberInput min={1} max={8} value={guests} onValueChange={(v) => setGuests(v ?? 1)} /></Field>
          </div>
        </div>
      </header>

      <p role="status" className="m-0 px-4 pt-3 text-sm text-fg-muted">{list.length} {list.length === 1 ? "stay" : "stays"}{kind !== "All" ? ` · ${kind.toLowerCase()}s` : ""}</p>

      <div className="grid flex-1 gap-4 px-4 pb-24 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:pb-6">
        <section aria-label="Results" className={view === "map" ? "hidden lg:block" : ""}>
          {list.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <p className="m-0 font-semibold">No stays match.</p>
              <Button variant="paper" onClick={() => { setKind("All"); setPrice([30, 300]); setGuests(1); }}>Clear filters</Button>
            </div>
          ) : (
            <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">{list.map(card)}</ul>
          )}
        </section>
        <section aria-label="Map" className={`lg:sticky lg:top-40 lg:h-[calc(100dvh-11rem)] ${view === "list" ? "hidden lg:block" : ""}`}>
          <PinMap
            label="Stays on the map"
            className="h-[70dvh] lg:h-full"
            seed={11}
            selected={picked}
            highlighted={hover}
            onSelect={(id) => setPicked((p) => (p === id ? null : id))}
            pins={list.map((s) => ({ id: s.id, x: s.x, y: s.y, label: eur(s.price), name: `${s.title}, ${eur(s.price)} a night, rated ${s.rating}` }))}
          >
            {pickedStay ? (
              <div className="absolute inset-x-3 bottom-20 z-10 flex gap-3 lg:bottom-3 rounded-card border-2 border-line bg-surface p-2 shadow-lg sm:inset-x-auto sm:end-3 sm:w-80">
                <Photo s={pickedStay} className="size-20 shrink-0 rounded-[12px] [&>span]:text-3xl" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                  <strong className="truncate">{pickedStay.title}</strong>
                  <span className="text-fg-muted">★ {pickedStay.rating.toFixed(2)} · {pickedStay.area}</span>
                  <span><strong>{eur(pickedStay.price)}</strong> a night</span>
                  <Button size="sm" className="mt-1 self-start" onClick={() => setOpen(pickedStay)}>See stay</Button>
                </div>
                <button type="button" onClick={() => setPicked(null)} className="self-start rounded-full px-2 text-fg-muted outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors"><span aria-hidden="true">✕</span><span className="sr-only">Close {pickedStay.title} preview</span></button>
              </div>
            ) : null}
          </PinMap>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-5 z-20 flex justify-center lg:hidden">
        <Button onClick={() => setView((v) => (v === "list" ? "map" : "list"))} className="shadow-lg">{view === "list" ? "🗺 Show map" : "☰ Show list"}</Button>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          {open ? (
            <>
              <Photo s={open} className="-mx-1 aspect-[16/7] rounded-[18px]" />
              <DialogHeader>
                <DialogTitle>{open.title}</DialogTitle>
                <DialogDescription>{open.kind} in {open.area} · hosted by {open.host}{open.superhost ? " (Superhost)" : ""} · ★ {open.rating.toFixed(2)} from {open.reviews} reviews</DialogDescription>
              </DialogHeader>
              <p className="m-0">{open.blurb}</p>
              <ul aria-label="What this place offers" className="m-0 flex list-none flex-wrap gap-2 p-0">{open.perks.map((p) => <li key={p} className="rounded-pill bg-sunken px-3 py-1 text-sm">{p}</li>)}</ul>
              <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-card border-2 border-line p-4 text-sm">
                <dt>{eur(open.price)} × {NIGHTS} nights</dt><dd className="m-0 text-end tabular-nums">{eur(open.price * NIGHTS)}</dd>
                <dt>Cleaning</dt><dd className="m-0 text-end tabular-nums">{eur(25)}</dd>
                <dt>Service fee</dt><dd className="m-0 text-end tabular-nums">{eur(Math.round(open.price * NIGHTS * 0.12))}</dd>
                <dt className="border-t border-line pt-2 font-bold">Total</dt><dd className="m-0 border-t border-line pt-2 text-end font-bold tabular-nums">{eur(open.price * NIGHTS + 25 + Math.round(open.price * NIGHTS * 0.12))}</dd>
              </dl>
              <DialogFooter>
                <Button variant="paper" onClick={() => toggleSave(open.id)}>{saved.includes(open.id) ? "❤️ Saved" : "🤍 Save"}</Button>
                <Button onClick={() => { toast.success(`Request sent to ${open.host} — you'll hear back within a day`); setOpen(null); }}>Request to book</Button>
              </DialogFooter>
              <p className="m-0 text-center text-xs text-fg-muted">You won't be charged yet. (Demo.)</p>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  );
};

const StaysPage = () => <ClientOnly fallback={<Skeleton className="m-4 h-[80dvh] rounded-card" />}><Stays /></ClientOnly>;

export default StaysPage;
