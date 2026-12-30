"use client";

import { useId, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cn } from "../lib/cn";

export type GridColumnType = "text" | "number" | "select" | "checkbox" | "date";

export interface GridColumn {
  id: string;
  label: string;
  type?: GridColumnType;
  /** Choices for "select" columns. */
  options?: string[];
  /** CSS width, e.g. "12rem". */
  width?: string;
}

export type GridRow = { id: string } & Record<string, string | number | boolean | null | undefined>;

export interface DataGridProps extends Omit<ComponentProps<"div">, "onChange"> {
  columns: GridColumn[];
  rows: GridRow[];
  onRowsChange: (rows: GridRow[]) => void;
  /** Names the grid, e.g. "Orders". */
  label: string;
  readOnly?: boolean;
  /** Shows a “+ New row” button. */
  onAddRow?: () => void;
  locale?: string;
}

type Sort = { col: string; dir: "ascending" | "descending" } | null;

const show = (v: GridRow[string], type: GridColumnType, locale?: string) => {
  if (v === null || v === undefined || v === "") return "";
  if (type === "number" && typeof v === "number") return new Intl.NumberFormat(locale).format(v);
  if (type === "date" && typeof v === "string") {
    const [y, m, d] = v.split("-").map(Number);
    return y ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(y, (m ?? 1) - 1, d ?? 1)) : v;
  }
  return String(v);
};

const chipTone = ["bg-primary/15", "bg-accent/25", "bg-success/20", "bg-sky/25", "bg-berry/20"];

/**
 * DataGrid — an editable table, like a spreadsheet. One Tab stop; arrow keys
 * move between cells, Home/End jump in a row, Enter or F2 (or just typing)
 * edits, Enter saves and moves down, Tab saves and moves right, Esc cancels,
 * Delete clears. Checkboxes toggle with Space. Click a header to sort.
 */
export const DataGrid = ({ columns, rows, onRowsChange, label, readOnly, onAddRow, locale, className, ...props }: DataGridProps) => {
  const [active, setActive] = useState<[number, number]>([0, 0]);
  const [editing, setEditingState] = useState<{ draft: string } | null>(null);
  // a ref too, so a save that moves focus (and blurs the editor) only saves once
  const editingRef = useRef<{ draft: string } | null>(null);
  const setEditing = (v: { draft: string } | null) => {
    editingRef.current = v;
    setEditingState(v);
  };
  const [sort, setSort] = useState<Sort>(null);
  const [said, setSaid] = useState("");
  const cellRefs = useRef(new Map<string, HTMLElement>());
  const gridId = useId();

  const view = useMemo(() => {
    if (!sort) return rows;
    const c = columns.find((x) => x.id === sort.col)!;
    const k = sort.dir === "ascending" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = a[c.id];
      const y = b[c.id];
      if (x === y) return 0;
      if (x === undefined || x === null || x === "") return 1;
      if (y === undefined || y === null || y === "") return -1;
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), locale, { numeric: true })) * k;
    });
  }, [rows, sort, columns, locale]);

  const key = (r: number, c: number) => `${r}:${c}`;
  const focusCell = (r: number, c: number) => {
    const rr = Math.max(0, Math.min(view.length - 1, r));
    const cc = Math.max(0, Math.min(columns.length - 1, c));
    setActive([rr, cc]);
    const el = cellRefs.current.get(key(rr, cc));
    if (el) el.focus();
    else requestAnimationFrame(() => cellRefs.current.get(key(rr, cc))?.focus()); // a row that's about to appear
  };

  const setValue = (row: GridRow, col: GridColumn, raw: string | boolean) => {
    let v: GridRow[string] = raw;
    if (col.type === "number") v = raw === "" ? null : Number(String(raw).replace(/[^\d.-]/g, ""));
    if (col.type === "number" && Number.isNaN(v as number)) {
      setSaid(`${col.label} needs a number`);
      return;
    }
    onRowsChange(rows.map((r) => (r.id === row.id ? { ...r, [col.id]: v } : r)));
    setSaid(`${col.label} set to ${show(v, col.type ?? "text", locale) || "empty"}`);
  };

  const commit = (move?: [number, number]) => {
    const cur = editingRef.current;
    if (!cur) return;
    const [r, c] = active;
    setEditing(null);
    setValue(view[r]!, columns[c]!, cur.draft);
    if (move) focusCell(r + move[0], c + move[1]);
    else focusCell(r, c);
  };

  const onCellKey = (e: ReactKeyboardEvent, r: number, c: number) => {
    const col = columns[c]!;
    const row = view[r]!;
    if (editing) return;
    const go: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (go[e.key]) {
      e.preventDefault();
      const [dr, dc] = go[e.key]!;
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      focusCell(r + dr, c + (rtl ? -dc : dc));
      return;
    }
    if (e.key === "Home") { e.preventDefault(); focusCell(e.ctrlKey ? 0 : r, 0); return; }
    if (e.key === "End") { e.preventDefault(); focusCell(e.ctrlKey ? view.length - 1 : r, columns.length - 1); return; }
    if (readOnly) return;
    if (col.type === "checkbox") {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); setValue(row, col, !row[col.id]); }
      return;
    }
    if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      setEditing({ draft: row[col.id] === null || row[col.id] === undefined ? "" : String(row[col.id]) });
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); setValue(row, col, ""); return; }
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && col.type !== "select" && col.type !== "date") {
      e.preventDefault();
      setEditing({ draft: e.key });
    }
  };

  const editor = (col: GridColumn, r: number, c: number) => {
    const common = {
      autoFocus: true,
      "aria-label": `${col.label}, row ${r + 1}`,
      className: "absolute inset-0 w-full bg-surface px-2 text-sm text-fg outline-2 -outline-offset-2 outline-focus",
      onBlur: () => commit(),
      onKeyDown: (e: ReactKeyboardEvent) => {
        if (e.key === "Escape") { e.preventDefault(); setEditing(null); focusCell(r, c); }
        if (e.key === "Enter") { e.preventDefault(); commit([1, 0]); }
        if (e.key === "Tab") { e.preventDefault(); commit([0, e.shiftKey ? -1 : 1]); }
      },
    };
    if (col.type === "select")
      return (
        <select {...common} value={editing!.draft} onChange={(e) => setEditing({ draft: e.target.value })}>
          <option value="">—</option>
          {col.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    // dates are typed: the browser's own calendar doesn't follow the theme
    return <input {...common} className={cn(common.className, "[&::-webkit-calendar-picker-indicator]:hidden")} type={col.type === "date" ? "date" : "text"} inputMode={col.type === "number" ? "decimal" : undefined} value={editing!.draft} onChange={(e) => setEditing({ draft: e.target.value })} />;
  };

  return (
    <div data-slot="data-grid" className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="relative overflow-auto rounded-card border-2 border-line bg-surface">
        <div role="grid" id={gridId} aria-label={label} aria-rowcount={view.length + 1} aria-colcount={columns.length} className="grid w-max min-w-full text-sm text-fg" style={{ gridTemplateColumns: `3rem ${columns.map((c) => c.width ?? "minmax(9rem, 1fr)").join(" ")}` }}>
          <div role="row" className="contents">
            <span role="columnheader" className="sticky start-0 top-0 z-20 border-b-2 border-e border-line bg-sunken px-2 py-2 text-center text-xs text-fg-muted">#</span>
            {columns.map((c) => {
              const s = sort?.col === c.id ? sort.dir : undefined;
              return (
                <span key={c.id} role="columnheader" aria-sort={s ?? "none"} className="sticky top-0 z-10 border-b-2 border-e border-line bg-sunken last:border-e-0">
                  <button
                    type="button"
                    onClick={() => setSort(s === "ascending" ? { col: c.id, dir: "descending" } : s === "descending" ? null : { col: c.id, dir: "ascending" })}
                    className="flex w-full items-center gap-1 px-2 py-2 text-start text-xs font-bold uppercase tracking-[0.06em] text-fg-muted outline-none hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                  >
                    {c.label}
                    <span aria-hidden="true">{s === "ascending" ? "↑" : s === "descending" ? "↓" : ""}</span>
                  </button>
                </span>
              );
            })}
          </div>
          {view.map((row, r) => (
            <div key={row.id} role="row" aria-rowindex={r + 2} className="contents">
              <span role="rowheader" className="sticky start-0 z-[1] border-b border-e border-line bg-surface px-2 py-2 text-center text-xs tabular-nums text-fg-muted">{r + 1}</span>
              {columns.map((col, c) => {
                const isActive = active[0] === r && active[1] === c;
                const isEditing = isActive && editing;
                const v = row[col.id];
                return (
                  <span
                    key={col.id}
                    role="gridcell"
                    aria-colindex={c + 1}
                    aria-readonly={readOnly || undefined}
                    tabIndex={isActive && !isEditing ? 0 : -1}
                    ref={(el) => { if (el) cellRefs.current.set(key(r, c), el); else cellRefs.current.delete(key(r, c)); }}
                    onFocus={() => setActive([r, c])}
                    onClick={() => focusCell(r, c)}
                    onDoubleClick={() => !readOnly && col.type !== "checkbox" && setEditing({ draft: v === null || v === undefined ? "" : String(v) })}
                    onKeyDown={(e) => onCellKey(e, r, c)}
                    className={cn(
                      "relative min-h-9 truncate border-b border-e border-line px-2 py-2 outline-none last:border-e-0",
                      col.type === "number" && "text-end tabular-nums",
                      isActive && "outline-2 -outline-offset-2 outline-focus",
                    )}
                  >
                    {isEditing ? (
                      editor(col, r, c)
                    ) : col.type === "checkbox" ? (
                      <span role="img" aria-label={v ? "Yes" : "No"} className={cn("inline-grid size-4 place-items-center rounded-[4px] border-2 text-[10px] font-bold", v ? "border-success bg-success text-on-success" : "border-line")}>{v ? "✓" : ""}</span>
                    ) : col.type === "select" && v ? (
                      <span className={cn("rounded-[min(var(--yay-radius-pill),0.875rem)] px-2 py-0.5 text-xs font-semibold", chipTone[(col.options?.indexOf(String(v)) ?? 0) % chipTone.length])}>{String(v)}</span>
                    ) : (
                      show(v, col.type ?? "text", locale)
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {onAddRow && !readOnly ? (
        <button type="button" onClick={() => { onAddRow(); setTimeout(() => focusCell(rows.length, 0), 30); }} className="self-start rounded-[min(var(--yay-radius-pill),1.375rem)] px-3 py-1.5 text-sm font-semibold text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">
          + New row
        </button>
      ) : null}
      <p className="sr-only" id={`${gridId}-help`}>Arrow keys move between cells. Enter edits, Enter again saves, Escape cancels.</p>
      <span role="status" className="sr-only">{said}</span>
    </div>
  );
};
