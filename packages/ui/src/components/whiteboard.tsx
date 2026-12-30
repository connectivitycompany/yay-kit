"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "../lib/cn";
import { isTouchDevice } from "../lib/input-modality";

/* ==========================================================================
   Whiteboard — sticky notes, shapes, text, arrows and a pen on an endless board
   ========================================================================== */

export type WbShapeKind = "sticky" | "rect" | "ellipse" | "text";
export interface WbShape { id: string; kind: WbShapeKind; x: number; y: number; w: number; h: number; text: string; color: string }
export interface WbArrow { id: string; kind: "arrow"; from: string; to: string }
export interface WbPath { id: string; kind: "path"; points: [number, number][]; color: string }
export type WbItem = WbShape | WbArrow | WbPath;
export type WbTool = "select" | "sticky" | "rect" | "ellipse" | "text" | "arrow" | "pen";

export interface WbCursor { id: string; name: string; x: number; y: number; color: string }

export interface WhiteboardProps extends Omit<ComponentProps<"div">, "onChange"> {
  items: WbItem[];
  onItemsChange: (items: WbItem[]) => void;
  /** Names the board, e.g. "Sprint retro board". */
  label: string;
  /** Other people's cursors, in board coordinates. */
  cursors?: WbCursor[];
  /** Colours offered for the selected item. */
  colors?: { name: string; value: string }[];
  /** Zoom to show everything when the board first appears. Default true. */
  fitOnMount?: boolean;
}

export const WB_COLORS = [
  { name: "Lemon", value: "#fff1a8" },
  { name: "Rose", value: "#ffd3dc" },
  { name: "Mint", value: "#c9efd7" },
  { name: "Sky", value: "#cfe5ff" },
  { name: "Lilac", value: "#e3d8ff" },
  { name: "White", value: "#ffffff" },
];

const TOOLS: { tool: WbTool; name: string; key: string; icon: string }[] = [
  { tool: "select", name: "Select and move", key: "v", icon: "↖" },
  { tool: "sticky", name: "Sticky note", key: "s", icon: "🗒" },
  { tool: "rect", name: "Rectangle", key: "r", icon: "▭" },
  { tool: "ellipse", name: "Ellipse", key: "o", icon: "◯" },
  { tool: "text", name: "Text", key: "t", icon: "T" },
  { tool: "arrow", name: "Arrow between two items", key: "a", icon: "↗" },
  { tool: "pen", name: "Pen", key: "p", icon: "✎" },
];

const kindName: Record<WbShapeKind, string> = { sticky: "Sticky note", rect: "Rectangle", ellipse: "Ellipse", text: "Text" };
const defaults: Record<WbShapeKind, { w: number; h: number }> = { sticky: { w: 180, h: 160 }, rect: { w: 200, h: 120 }, ellipse: { w: 180, h: 120 }, text: { w: 220, h: 48 } };
let seq = 0;
const uid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;
const isShape = (i: WbItem): i is WbShape => i.kind !== "arrow" && i.kind !== "path";

/** Point where the line from a shape's centre towards (tx, ty) leaves its box. */
const edgePoint = (s: WbShape, tx: number, ty: number): [number, number] => {
  const cx = s.x + s.w / 2;
  const cy = s.y + s.h / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (!dx && !dy) return [cx, cy];
  const k = Math.min(Math.abs(s.w / 2 / (dx || 1e-9)), Math.abs(s.h / 2 / (dy || 1e-9)));
  return [cx + dx * k, cy + dy * k];
};

/** Describe an item in words, for the outline and screen readers. */
export const describeItem = (i: WbItem, all: WbItem[]): string => {
  if (i.kind === "arrow") {
    const a = all.find((x) => x.id === i.from) as WbShape | undefined;
    const b = all.find((x) => x.id === i.to) as WbShape | undefined;
    return `Arrow from “${a?.text || "item"}” to “${b?.text || "item"}”`;
  }
  if (i.kind === "path") return "Drawing";
  return `${kindName[i.kind]}: ${i.text || "empty"}`;
};

/**
 * Whiteboard — an endless board with sticky notes, shapes, text, arrows and a
 * pen. Drag the empty board to pan; scroll or pinch to zoom.
 * Keyboard: Tab between items, arrows move the selected item (Shift = faster),
 * Enter edits, Delete removes, tool keys V S R O T A P, ⌘Z / ⇧⌘Z undo and redo.
 * An "Outline" lists every item in words.
 */
export const Whiteboard = ({ items, onItemsChange, label, cursors = [], colors = WB_COLORS, fitOnMount = true, className, ...props }: WhiteboardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 40, y: 40, z: 1 });
  const [tool, setTool] = useState<WbTool>("select");
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [arrowFrom, setArrowFrom] = useState<string | null>(null);
  const [outline, setOutline] = useState(false);
  const [said, setSaid] = useState("");
  const past = useRef<WbItem[][]>([]);
  const future = useRef<WbItem[][]>([]);
  const drag = useRef<
    | { kind: "pan"; sx: number; sy: number; ox: number; oy: number }
    | { kind: "move"; id: string; sx: number; sy: number; ox: number; oy: number; moved: boolean }
    | { kind: "resize"; id: string; sx: number; sy: number; ow: number; oh: number }
    | { kind: "pen"; id: string }
    | null
  >(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  const helpId = useId();

  const commit = (next: WbItem[]) => {
    past.current = [...past.current.slice(-49), items];
    future.current = [];
    onItemsChange(next);
  };
  const undo = () => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(items);
    onItemsChange(prev);
    setSaid("Undone");
  };
  const redo = () => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(items);
    onItemsChange(next);
    setSaid("Redone");
  };

  const toWorld = (cx: number, cy: number) => {
    const r = ref.current!.getBoundingClientRect();
    return [(cx - r.left - view.x) / view.z, (cy - r.top - view.y) / view.z] as [number, number];
  };
  const shapes = items.filter(isShape);
  const sel = items.find((i) => i.id === selected);

  const pickTool = (t: WbTool) => {
    setTool(t);
    setArrowFrom(null);
    setSaid(`${TOOLS.find((x) => x.tool === t)!.name} tool`);
  };

  const create = (kind: WbShapeKind, x: number, y: number) => {
    const d = defaults[kind];
    const s: WbShape = { id: uid("s"), kind, x: Math.round(x - d.w / 2), y: Math.round(y - d.h / 2), ...d, text: "", color: kind === "text" ? "transparent" : kind === "sticky" ? colors[0]!.value : "#ffffff" };
    commit([...items, s]);
    setSelected(s.id);
    setEditing(s.id);
    setTool("select");
    setSaid(`${kindName[kind]} added. Type to write.`);
  };

  const remove = (id: string) => {
    commit(items.filter((i) => i.id !== id && !(i.kind === "arrow" && (i.from === id || i.to === id))));
    setSelected(null);
    setSaid("Deleted");
    ref.current?.focus();
  };

  const zoomBy = (f: number, cx?: number, cy?: number) =>
    setView((v) => {
      const z = Math.min(3, Math.max(0.25, v.z * f));
      const r = ref.current!.getBoundingClientRect();
      const px = cx ?? r.left + r.width / 2;
      const py = cy ?? r.top + r.height / 2;
      const wx = (px - r.left - v.x) / v.z;
      const wy = (py - r.top - v.y) / v.z;
      return { z, x: px - r.left - wx * z, y: py - r.top - wy * z };
    });
  const fit = () => {
    if (!shapes.length || !ref.current) return setView({ x: 40, y: 40, z: 1 });
    const minX = Math.min(...shapes.map((s) => s.x));
    const minY = Math.min(...shapes.map((s) => s.y));
    const maxX = Math.max(...shapes.map((s) => s.x + s.w));
    const maxY = Math.max(...shapes.map((s) => s.y + s.h));
    const r = ref.current.getBoundingClientRect();
    const narrow = r.width < 640;
    const padL = narrow ? 16 : 80; // the tool rail sits on the left on wide screens
    const padT = 70; // the zoom bar
    const padB = narrow ? 76 : 24; // and along the bottom on phones
    const z = Math.min(1.2, Math.max(0.25, Math.min((r.width - padL - 24) / (maxX - minX), (r.height - padT - padB) / (maxY - minY))));
    setView({ z, x: padL + (r.width - padL - 24 - (maxX - minX) * z) / 2 - minX * z, y: padT + (r.height - padT - padB - (maxY - minY) * z) / 2 - minY * z });
  };

  // put the cursor in the text box whenever an item starts editing
  useEffect(() => {
    if (!editing) return;
    const t = itemRefs.current.get(editing)?.querySelector("textarea");
    if (t && document.activeElement !== t) {
      t.focus();
      t.setSelectionRange(t.value.length, t.value.length);
    }
  }, [editing]);

  // show everything on first paint (leaving room for the tool rail on the left)
  const fitted = useRef(false);
  useEffect(() => {
    if (!fitOnMount || fitted.current || !ref.current || !ref.current.clientWidth) return;
    fitted.current = true;
    fit();
  });

  // wheel: ctrl/pinch zooms, otherwise pans (non-passive so we can stop page scroll)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) zoomBy(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const onBoardDown = (e: ReactPointerEvent) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    if (tool === "sticky" || tool === "rect" || tool === "ellipse" || tool === "text") {
      e.preventDefault(); // keep focus for the new item's text box
      return create(tool, wx, wy);
    }
    if (tool === "pen") {
      const p: WbPath = { id: uid("p"), kind: "path", points: [[wx, wy]], color: "currentColor" };
      past.current = [...past.current.slice(-49), items];
      future.current = [];
      onItemsChange([...items, p]);
      drag.current = { kind: "pen", id: p.id };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    setSelected(null);
    setEditing(null);
    setArrowFrom(null);
    drag.current = { kind: "pan", sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const arrowPick = (s: WbShape) => {
    if (!arrowFrom) {
      setArrowFrom(s.id);
      setSaid(`Arrow from “${s.text || kindName[s.kind]}”. Now pick where it points.`);
    } else if (arrowFrom !== s.id) {
      commit([...items, { id: uid("a"), kind: "arrow", from: arrowFrom, to: s.id }]);
      setArrowFrom(null);
      setTool("select");
      setSaid("Arrow added");
    }
  };

  const onItemDown = (e: ReactPointerEvent, s: WbShape) => {
    if (e.button !== 0 || editing === s.id) return;
    e.stopPropagation();
    if (tool === "arrow") return arrowPick(s);
    if (tool !== "select") return;
    setSelected(s.id);
    past.current = [...past.current.slice(-49), items];
    drag.current = { kind: "move", id: s.id, sx: e.clientX, sy: e.clientY, ox: s.x, oy: s.y, moved: false };
    ref.current!.setPointerCapture(e.pointerId);
  };

  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === "pan") setView((v) => ({ ...v, x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy }));
    else if (d.kind === "move") {
      d.moved = true;
      const nx = Math.round(d.ox + (e.clientX - d.sx) / view.z);
      const ny = Math.round(d.oy + (e.clientY - d.sy) / view.z);
      onItemsChange(items.map((i) => (i.id === d.id && isShape(i) ? { ...i, x: nx, y: ny } : i)));
    } else if (d.kind === "resize") {
      const w = Math.max(60, Math.round(d.ow + (e.clientX - d.sx) / view.z));
      const h = Math.max(36, Math.round(d.oh + (e.clientY - d.sy) / view.z));
      onItemsChange(items.map((i) => (i.id === d.id && isShape(i) ? { ...i, w, h } : i)));
    } else if (d.kind === "pen") {
      const [wx, wy] = toWorld(e.clientX, e.clientY);
      onItemsChange(items.map((i) => (i.id === d.id && i.kind === "path" ? { ...i, points: [...i.points, [Math.round(wx), Math.round(wy)]] } : i)));
    }
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.kind === "move" && !d.moved) past.current.pop(); // a click, not a move
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (editing) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod) return;
    const t = TOOLS.find((x) => x.key === e.key.toLowerCase());
    if (t && !e.altKey) { e.preventDefault(); pickTool(t.tool); return; }
    if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.2); return; }
    if (e.key === "-") { e.preventDefault(); zoomBy(1 / 1.2); return; }
    if (e.key === "0") { e.preventDefault(); fit(); return; }
    if (e.key === "Escape") { setSelected(null); setArrowFrom(null); pickTool("select"); ref.current?.focus(); return; }
    const s = sel && isShape(sel) ? sel : null;
    if (!s) return;
    const step = e.shiftKey ? 50 : 10;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key as "ArrowLeft"];
    if (mv) {
      e.preventDefault();
      commit(items.map((i) => (i.id === s.id && isShape(i) ? { ...i, x: i.x + mv[0]!, y: i.y + mv[1]! } : i)));
      return;
    }
    if (e.key === "Enter") { e.preventDefault(); setEditing(s.id); return; }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(s.id); }
  };

  const toolBtn = "grid size-10 place-items-center rounded-[10px] text-base font-bold outline-none hover:bg-sunken aria-pressed:bg-fg aria-pressed:text-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

  return (
    <div data-slot="whiteboard" className={cn("relative flex min-h-[420px] flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-fg", className)} {...props}>
      {/* tools */}
      <div role="toolbar" aria-label="Tools" className="absolute bottom-3 start-1/2 z-20 flex -translate-x-1/2 flex-row gap-1 rounded-[14px] border-2 border-line bg-surface p-1 shadow-sticker rtl:translate-x-1/2 sm:bottom-auto sm:start-3 sm:top-3 sm:translate-x-0 sm:flex-col rtl:sm:translate-x-0">
        {TOOLS.map((t) => (
          <button key={t.tool} type="button" aria-pressed={tool === t.tool} aria-keyshortcuts={t.key.toUpperCase()} title={`${t.name} (${t.key.toUpperCase()})`} aria-label={t.name} onClick={() => pickTool(t.tool)} className={toolBtn}>
            <span aria-hidden="true">{t.icon}</span>
          </button>
        ))}
      </div>

      {/* top right: undo, zoom, outline */}
      <div className="absolute end-3 top-3 z-20 flex items-center gap-1 rounded-[14px] border-2 border-line bg-surface p-1 shadow-sticker">
        <button type="button" aria-label="Undo" title="Undo (⌘Z)" onClick={undo} className={toolBtn}>↶</button>
        <button type="button" aria-label="Redo" title="Redo (⇧⌘Z)" onClick={redo} className={toolBtn}>↷</button>
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-line" />
        <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.2)} className={toolBtn}>−</button>
        <button type="button" aria-label={`Fit to screen, zoom ${Math.round(view.z * 100)}%`} onClick={fit} className="h-10 min-w-14 rounded-[10px] px-1 text-xs font-bold tabular-nums outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">{Math.round(view.z * 100)}%</button>
        <button type="button" aria-label="Zoom in" onClick={() => zoomBy(1.2)} className={toolBtn}>+</button>
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-line" />
        <button type="button" aria-pressed={outline} onClick={() => setOutline((o) => !o)} className="h-10 shrink-0 rounded-[10px] px-3 text-sm font-semibold outline-none hover:bg-sunken aria-pressed:bg-fg aria-pressed:text-surface focus-visible:outline-2 focus-visible:outline-focus">Outline</button>
      </div>

      {/* colours for the selected shape */}
      {sel && isShape(sel) && sel.kind !== "text" ? (
        <div role="group" aria-label="Colour" className="absolute bottom-[4.5rem] start-1/2 z-20 flex -translate-x-1/2 gap-1 sm:bottom-3 rounded-pill border-2 border-line bg-surface p-1 shadow-sticker rtl:translate-x-1/2">
          {colors.map((c) => (
            <button key={c.value} type="button" aria-label={c.name} aria-pressed={sel.color === c.value} onClick={() => commit(items.map((i) => (i.id === sel.id && isShape(i) ? { ...i, color: c.value } : i)))} className="size-8 rounded-full border-2 border-line outline-none aria-pressed:border-fg aria-pressed:ring-2 aria-pressed:ring-fg aria-pressed:ring-offset-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" style={{ background: c.value }} />
          ))}
          <button type="button" aria-label={`Delete ${describeItem(sel, items)}`} onClick={() => remove(sel.id)} className="grid size-8 place-items-center rounded-full text-sm outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus">🗑</button>
        </div>
      ) : null}

      {/* the board */}
      <div
        ref={ref}
        role="application"
        aria-roledescription="whiteboard"
        aria-label={label}
        aria-describedby={helpId}
        tabIndex={0}
        onPointerDown={onBoardDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className={cn(
          "relative min-h-0 flex-1 touch-none select-none overflow-hidden outline-none focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-dashed focus-visible:outline-focus",
          tool === "select" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair",
        )}
        style={{ backgroundImage: "radial-gradient(circle, color-mix(in oklab, var(--yay-color-fg) 16%, transparent) 1px, transparent 1px)", backgroundSize: `${24 * view.z}px ${24 * view.z}px`, backgroundPosition: `${view.x}px ${view.y}px` }}
      >
        <div className="pointer-events-none absolute start-0 top-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}>
          <svg aria-hidden="true" className="absolute start-0 top-0 overflow-visible" width="1" height="1">
            <defs>
              <marker id={`${helpId}-head`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
              </marker>
            </defs>
            {items.map((i) => {
              if (i.kind === "path" && i.points.length > 1) return <polyline key={i.id} points={i.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />;
              if (i.kind === "arrow") {
                const a = shapes.find((s) => s.id === i.from);
                const b = shapes.find((s) => s.id === i.to);
                if (!a || !b) return null;
                const [x1, y1] = edgePoint(a, b.x + b.w / 2, b.y + b.h / 2);
                const [x2, y2] = edgePoint(b, a.x + a.w / 2, a.y + a.h / 2);
                return <line key={i.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={2.5} markerEnd={`url(#${helpId}-head)`} />;
              }
              return null;
            })}
          </svg>
          {shapes.map((s) => {
            const isSel = selected === s.id;
            const isEdit = editing === s.id;
            return (
              <div
                key={s.id}
                ref={(el) => { if (el) itemRefs.current.set(s.id, el); else itemRefs.current.delete(s.id); }}
                role={isEdit ? "group" : "button"}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (tool === "arrow" && (e.key === "Enter" || e.key === " ") && !isEdit) {
                    e.preventDefault();
                    e.stopPropagation();
                    arrowPick(s);
                  }
                }}
                aria-label={`${describeItem(s, items)}${isSel ? ", selected" : ""}${arrowFrom === s.id ? ", arrow starts here" : ""}`}
                onFocus={() => tool === "select" && setSelected(s.id)}
                onPointerDown={(e) => onItemDown(e, s)}
                onDoubleClick={() => setEditing(s.id)}
                className={cn(
                  "pointer-events-auto absolute flex items-center justify-center p-3 text-center outline-none",
                  s.kind === "sticky" && "rounded-[6px] shadow-[0_8px_18px_-8px_rgb(0_0_0/0.35)] text-[#1d1a1a]",
                  s.kind === "rect" && "rounded-[10px] border-[3px] border-current text-[#1d1a1a]",
                  s.kind === "ellipse" && "rounded-[50%] border-[3px] border-current text-[#1d1a1a]",
                  s.kind === "text" && "justify-start text-start font-display text-2xl font-extrabold text-fg",
                  isSel && "outline-3 outline-offset-4 outline-focus",
                  arrowFrom === s.id && "outline-3 outline-dashed outline-offset-4 outline-primary",
                  tool === "select" ? "cursor-move" : tool === "arrow" ? "cursor-pointer" : "",
                )}
                style={{ left: s.x, top: s.y, width: s.w, height: s.h, background: s.kind === "text" ? "transparent" : s.color, color: s.kind === "rect" || s.kind === "ellipse" ? "#1d1a1a" : undefined }}
              >
                {isEdit ? (
                  <textarea
                    autoFocus={!isTouchDevice()}
                    aria-label={`${kindName[s.kind]} text`}
                    defaultValue={s.text}
                    onPointerDown={(e) => e.stopPropagation()}
                    onBlur={(e) => {
                      const text = e.target.value;
                      setEditing(null);
                      if (!text.trim() && s.kind === "text") commit(items.filter((i) => i.id !== s.id));
                      else if (text !== s.text) commit(items.map((i) => (i.id === s.id && isShape(i) ? { ...i, text } : i)));
                    }}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) {
                        e.preventDefault();
                        (e.target as HTMLTextAreaElement).blur();
                        itemRefs.current.get(s.id)?.focus();
                      }
                    }}
                    className={cn("size-full resize-none bg-transparent text-center leading-snug outline-none", s.kind === "text" && "text-start font-display text-2xl font-extrabold")}
                  />
                ) : (
                  <span className="pointer-events-none line-clamp-6 whitespace-pre-wrap break-words leading-snug">{s.text || <span className="opacity-40">{s.kind === "text" ? "Text" : "Double-click to write"}</span>}</span>
                )}
                {isSel && !isEdit && tool === "select" ? (
                  <span
                    aria-hidden="true"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      past.current = [...past.current.slice(-49), items];
                      drag.current = { kind: "resize", id: s.id, sx: e.clientX, sy: e.clientY, ow: s.w, oh: s.h };
                      ref.current!.setPointerCapture(e.pointerId);
                    }}
                    className="pointer-events-auto absolute -bottom-2 -end-2 size-4 cursor-nwse-resize rounded-[4px] border-2 border-surface bg-focus"
                  />
                ) : null}
              </div>
            );
          })}
          {cursors.map((c) => (
            <div key={c.id} aria-hidden="true" className="absolute transition-[left,top] duration-700 ease-out motion-reduce:transition-none" style={{ left: c.x, top: c.y }}>
              <svg width="18" height="18" viewBox="0 0 18 18" style={{ color: c.color }}><path d="M1 1l6 15 2.5-6.5L16 7z" fill="currentColor" stroke="white" strokeWidth="1.5" /></svg>
              <span className="ms-3 rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: c.color }}>{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      {outline ? (
        <aside aria-label="Outline" className="absolute bottom-3 end-3 top-16 z-20 flex w-64 flex-col overflow-hidden rounded-[14px] border-2 border-line bg-surface shadow-sticker-lift">
          <p className="m-0 border-b border-line px-3 py-2 text-sm font-bold">Outline · {items.length} items</p>
          <ul className="m-0 flex-1 list-none overflow-y-auto p-1">
            {items.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (!isShape(i)) return;
                    setSelected(i.id);
                    const r = ref.current!.getBoundingClientRect();
                    setView((v) => ({ ...v, x: r.width / 2 - (i.x + i.w / 2) * v.z, y: r.height / 2 - (i.y + i.h / 2) * v.z }));
                    requestAnimationFrame(() => itemRefs.current.get(i.id)?.focus());
                  }}
                  className="w-full rounded-[8px] px-2 py-1.5 text-start text-sm outline-none hover:bg-sunken aria-[current=true]:bg-sunken focus-visible:outline-2 focus-visible:outline-focus"
                  aria-current={selected === i.id || undefined}
                >
                  {describeItem(i, items)}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}

      <p id={helpId} className="sr-only">
        Tab moves between items. Arrow keys move the selected item, Shift for bigger steps. Enter edits its text, Delete removes it. Tools: V select, S sticky note, R rectangle, O ellipse, T text, A arrow, P pen. Plus and minus zoom, 0 fits everything. The Outline button lists every item.
      </p>
      <span role="status" className="sr-only">{said}</span>
    </div>
  );
};
