"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useCalm } from "./motion/hooks";

/* ---- KnockoutBracket ----------------------------------------------------------- */

export interface BracketSide {
  name: string;
  score?: number | string;
}

export interface BracketMatch {
  id: string;
  a?: BracketSide;
  b?: BracketSide;
  winner?: "a" | "b";
}

export interface BracketRound {
  name: string;
  matches: BracketMatch[];
}

export interface KnockoutBracketProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  rounds: BracketRound[];
  /** Names the whole bracket ("Sticker of the year"). */
  label: string;
  /** Lets people pick winners (a vote); gets the match id and side. */
  onPick?: (matchId: string, side: "a" | "b") => void;
}

/**
 * KnockoutBracket — rounds side by side, winners moving right, joined by
 * dashed lines. Each round is a list, each match reads "A 3, B 1 — A won".
 * Pass onPick to turn it into a vote. Scrolls sideways on phones.
 */
export function KnockoutBracket({ rounds, label, onPick, className, ...props }: KnockoutBracketProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      data-slot="knockout-bracket"
      className={cn("overflow-x-auto rounded-[16px] pb-2 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus", className)}
      {...props}
    >
      <div className="flex min-w-max gap-10">
        {rounds.map((round, r) => {
          const last = r === rounds.length - 1;
          const pairs: BracketMatch[][] = [];
          for (let i = 0; i < round.matches.length; i += last ? 1 : 2) pairs.push(round.matches.slice(i, i + (last ? 1 : 2)));
          return (
            <section key={round.name} aria-label={round.name} className="flex w-52 flex-col">
              <p className="mb-3 font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">{round.name}</p>
              <ol className="m-0 flex flex-1 list-none flex-col p-0">
                {pairs.map((pair, p) => (
                  <li key={p} className="relative flex flex-1 flex-col">
                    {/* the line joining two matches, heading to the next round */}
                    {!last && pair.length === 2 ? (
                      <span aria-hidden="true" className="absolute -end-5 bottom-1/4 top-1/4 w-5 rounded-e-[10px] border-y-2 border-e-2 border-dashed border-fg-muted/50" />
                    ) : null}
                    {!last && pair.length === 2 ? <span aria-hidden="true" className="absolute -end-10 top-1/2 w-5 border-t-2 border-dashed border-fg-muted/50" /> : null}
                    <ol className="m-0 flex flex-1 list-none flex-col p-0">
                      {pair.map((m) => (
                        <li key={m.id} className="flex flex-1 items-center py-2">
                          <MatchCard match={m} onPick={onPick} />
                        </li>
                      ))}
                    </ol>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function MatchCard({ match, onPick }: { match: BracketMatch; onPick?: (id: string, side: "a" | "b") => void }) {
  const sides = (["a", "b"] as const).map((k) => ({ k, s: match[k] }));
  const winner = match.winner ? match[match.winner]?.name : undefined;
  const summary = [match.a, match.b].map((s) => (s ? `${s.name}${s.score !== undefined ? ` ${s.score}` : ""}` : "to be decided")).join(", ") + (winner ? ` — ${winner} won` : "");
  return (
    <div className="w-full overflow-hidden rounded-[12px] border-[3px] border-edge bg-surface shadow-sticker">
      <span className="sr-only">{summary}</span>
      {sides.map(({ k, s }, i) => {
        const won = match.winner === k;
        const row = (
          <>
            <span className={cn("min-w-0 flex-1 truncate", !s && "italic text-fg-muted")}>{s?.name ?? "TBD"}</span>
            {s?.score !== undefined ? <span className="font-mono text-sm font-bold tabular-nums">{s.score}</span> : null}
            {won ? <span className="text-xs">★</span> : null}
          </>
        );
        const cls = cn(
          "flex w-full items-center gap-2 px-3 py-2 text-start text-sm",
          i === 0 && "border-b-2 border-dashed border-line",
          won ? "bg-accent font-bold text-on-accent" : match.winner ? "text-fg-muted" : "text-fg",
        );
        return onPick && s ? (
          <button
            key={k}
            type="button"
            aria-pressed={won}
            aria-label={`Pick ${s.name}`}
            onClick={() => onPick(match.id, k)}
            className={cn(cls, "outline-none hover:bg-sunken focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-dashed focus-visible:outline-focus", won && "hover:bg-accent")}
          >
            {row}
          </button>
        ) : (
          <div key={k} aria-hidden="true" className={cls}>
            {row}
          </div>
        );
      })}
    </div>
  );
}

/* ---- InfiniteCanvas ------------------------------------------------------------ */

export interface CanvasItem {
  id: string;
  x: number;
  y: number;
  /** Spoken name, listed for screen readers. */
  label: string;
  content: React.ReactNode;
  rotate?: number;
}

export interface InfiniteCanvasProps extends React.ComponentProps<"div"> {
  items: CanvasItem[];
  /** Names the canvas ("Moodboard"). */
  label: string;
  minZoom?: number;
  maxZoom?: number;
  onItemsChange?: (items: CanvasItem[]) => void;
}

/**
 * InfiniteCanvas — a moodboard you can pan (drag the background) and zoom
 * (pinch, Ctrl/⌘ + scroll, or the buttons). Drag stickers to rearrange.
 * Keyboard: focus the board, arrows pan, + and − zoom, 0 resets.
 * Plain scrolling still scrolls the page.
 */
export function InfiniteCanvas({ items: itemsProp, label, minZoom = 0.4, maxZoom = 2.5, onItemsChange, className, style, ...props }: InfiniteCanvasProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [items, setItems] = React.useState(itemsProp);
  const [view, setView] = React.useState({ x: 0, y: 0, z: 1 });
  const [smooth, setSmooth] = React.useState(false);
  const drag = React.useRef<{ kind: "pan" | "item"; id?: string; sx: number; sy: number; ox: number; oy: number } | null>(null);
  const [dragging, setDragging] = React.useState<string | null>(null);
  const pointers = React.useRef(new Map<number, { x: number; y: number }>());
  const pinch = React.useRef<{ d: number; z: number } | null>(null);

  const clampZ = (z: number) => Math.min(maxZoom, Math.max(minZoom, z));
  const zoomAt = React.useCallback(
    (factor: number, cx?: number, cy?: number, animate = false) => {
      const box = ref.current?.getBoundingClientRect();
      const px = cx ?? (box ? box.width / 2 : 0), py = cy ?? (box ? box.height / 2 : 0);
      setSmooth(animate && !calm);
      setView((v) => {
        const z = clampZ(v.z * factor);
        const k = z / v.z;
        return { z, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [calm, minZoom, maxZoom],
  );

  // ctrl/⌘ + wheel (and trackpad pinch) zoom; plain wheel is left to the page
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const box = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - box.left, e.clientY - box.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  function reset() {
    setSmooth(!calm);
    setView({ x: 0, y: 0, z: 1 });
  }

  return (
    <div
      ref={ref}
      role="application"
      aria-roledescription="canvas"
      aria-label={`${label} — drag to pan, arrow keys pan, plus and minus zoom`}
      tabIndex={0}
      data-slot="infinite-canvas"
      data-dragging={dragging ? "" : undefined}
      onKeyDown={(e) => {
        const step = 60;
        const pan: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
        const p = pan[e.key];
        if (p) {
          setSmooth(!calm);
          setView((v) => ({ ...v, x: v.x + p[0], y: v.y + p[1] }));
        } else if (e.key === "+" || e.key === "=") zoomAt(1.25, undefined, undefined, true);
        else if (e.key === "-" || e.key === "_") zoomAt(0.8, undefined, undefined, true);
        else if (e.key === "0") reset();
        else return;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        e.currentTarget.setPointerCapture?.(e.pointerId);
        if (pointers.current.size === 2) {
          const [p1, p2] = [...pointers.current.values()];
          pinch.current = { d: Math.hypot(p1!.x - p2!.x, p1!.y - p2!.y), z: view.z };
          drag.current = null;
          return;
        }
        const itemEl = (e.target as HTMLElement).closest<HTMLElement>("[data-canvas-item]");
        const id = itemEl?.dataset.canvasItem;
        const it = id ? items.find((x) => x.id === id) : undefined;
        setSmooth(false);
        drag.current = it ? { kind: "item", id, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y } : { kind: "pan", sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y };
        setDragging(it ? it.id : "canvas");
      }}
      onPointerMove={(e) => {
        if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch.current && pointers.current.size === 2) {
          const [p1, p2] = [...pointers.current.values()];
          const d = Math.hypot(p1!.x - p2!.x, p1!.y - p2!.y);
          const box = ref.current!.getBoundingClientRect();
          const target = clampZ((pinch.current.z * d) / pinch.current.d);
          zoomAt(target / view.z, (p1!.x + p2!.x) / 2 - box.left, (p1!.y + p2!.y) / 2 - box.top);
          return;
        }
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
        if (d.kind === "pan") setView((v) => ({ ...v, x: d.ox + dx, y: d.oy + dy }));
        else setItems((xs) => xs.map((x) => (x.id === d.id ? { ...x, x: d.ox + dx / view.z, y: d.oy + dy / view.z } : x)));
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) pinch.current = null;
        if (drag.current?.kind === "item") onItemsChange?.(items);
        drag.current = null;
        setDragging(null);
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        drag.current = null;
        pinch.current = null;
        setDragging(null);
      }}
      className={cn(
        "relative h-[420px] touch-none overflow-hidden rounded-[22px] border-[4px] border-edge bg-sunken shadow-sticker outline-none select-none",
        "cursor-grab data-dragging:cursor-grabbing",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        className,
      )}
      style={{
        backgroundImage: "radial-gradient(circle, rgb(var(--yay-shadow-ink) / 0.22) 1.4px, transparent 1.6px)",
        backgroundSize: `${24 * view.z}px ${24 * view.z}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
        ...style,
      }}
      {...props}
    >
      <div
        className={cn("absolute left-0 top-0 origin-top-left", smooth && "transition-transform duration-300 ease-out")}
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        onTransitionEnd={() => setSmooth(false)}
      >
        {items.map((it) => (
          <div
            key={it.id}
            data-canvas-item={it.id}
            aria-hidden="true"
            className={cn("absolute cursor-grab transition-[rotate,scale] duration-200 ease-pop", dragging === it.id && "z-10 scale-105 rotate-0 cursor-grabbing")}
            style={{ left: it.x, top: it.y, rotate: dragging === it.id ? "0deg" : `${it.rotate ?? 0}deg` }}
          >
            {it.content}
          </div>
        ))}
      </div>
      <ul className="sr-only">
        {items.map((it) => (
          <li key={it.id}>{it.label}</li>
        ))}
      </ul>
      <div
        className="absolute bottom-3 end-3 flex items-center gap-1 rounded-[14px] border-[3px] border-edge bg-surface p-1 shadow-sticker"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {[
          { l: "Zoom out", t: "−", f: () => zoomAt(0.8, undefined, undefined, true) },
          { l: "Reset view", t: `${Math.round(view.z * 100)}%`, f: reset },
          { l: "Zoom in", t: "+", f: () => zoomAt(1.25, undefined, undefined, true) },
        ].map((b) => (
          <button
            key={b.l}
            type="button"
            aria-label={b.l}
            onClick={b.f}
            className="grid h-8 min-w-8 place-items-center rounded-[9px] px-1.5 font-mono text-sm font-bold tabular-nums outline-none hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
          >
            {b.t}
          </button>
        ))}
      </div>
    </div>
  );
}
