"use client";

import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { ChartFrame, Readout, color, focusSvg, tint, useFmt, useWidth, type ChartBase } from "./charts";

/** Heat grid and Cohort chart: a table of numbers where darker means more. */

const shade = (part: number) => tint(color(0), 8 + Math.min(1, Math.max(0, part)) * 50);
/** Black or white, whichever reads better on the square, in every palette. */
const ink = (part: number) => `oklch(from ${shade(part)} clamp(0, (0.562 - l) * 1000, 1) 0 0)`;

interface CellsProps {
  name: string;
  rows: string[];
  columns: string[];
  /** 0 to 1, or null where there's nothing. */
  part: (row: number, column: number) => number | null;
  text?: (row: number, column: number) => string | null;
  cellWidth: number;
  onActive: (cell: { row: number; column: number; x: number; y: number } | null) => void;
}

/** The squares, with arrow keys in all four directions. */
const Cells = ({ name, rows, columns, part, text, cellWidth, onActive }: CellsProps) => {
  const { ref, w } = useWidth(560);
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<{ row: number; column: number } | null>(null);
  const labels = Math.min(w * 0.34, Math.max(0, ...rows.map((r) => r.length)) * 9.4 + 16);
  const cell = Math.max(cellWidth, (w - labels) / Math.max(1, columns.length)), tall = text ? 36 : 28;
  const wide = Math.max(0, ...columns.map((c) => c.length)) * 7.4 + 4, every = Math.max(1, Math.ceil((wide + 4) / cell));
  const pick = (next: { row: number; column: number } | null, follow = false) => {
    setOn(next);
    if (!next) return onActive(null);
    const el = box.current, x = cell * (next.column + 0.5);
    if (el && follow) el.scrollLeft = Math.min(Math.max(el.scrollLeft, x + cell - el.clientWidth), x - cell);
    onActive({ ...next, x: labels + x - (el?.scrollLeft ?? 0), y: 24 + tall * next.row });
  };
  const has = (row: number, column: number) => row >= 0 && column >= 0 && row < rows.length && column < columns.length && part(row, column) !== null;
  const move = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") return pick(null);
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    if (!on) {
      const first = rows.flatMap((_, row) => columns.map((_, column) => ({ row, column }))).find((c) => has(c.row, c.column));
      return first && pick(first, true);
    }
    // skip the empty ones
    for (let row = on.row + step[0]!, column = on.column + step[1]!; row >= 0 && column >= 0 && row < rows.length && column < columns.length; row += step[0]!, column += step[1]!)
      if (has(row, column)) return pick({ row, column }, true);
  };
  return (
    <div ref={ref} dir="ltr" className="flex">
      <div aria-hidden="true" className="shrink-0 pt-6" style={{ width: labels }}>
        {rows.map((r, row) => <span key={row} className="flex min-w-0 items-center pe-2 text-sm" style={{ height: tall }}><span className="truncate">{r}</span></span>)}
      </div>
      <div ref={box} role="img" aria-label={name} tabIndex={0} onKeyDown={move} onBlur={() => pick(null)} onPointerLeave={(e) => e.pointerType !== "touch" && pick(null)} className={cn(focusSvg, "min-w-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain")}>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${columns.length}, ${cell}px)`, width: cell * columns.length }}>
          {columns.map((c, i) => <span key={i} className={cn("h-6 whitespace-nowrap text-xs text-fg-muted tabular-nums", text && "text-center")}>{i % every || (!text && (columns.length - i) * cell < wide) ? "" : c}</span>)}
          {rows.map((_, row) =>
            columns.map((_, column) => {
              const p = part(row, column), active = on?.row === row && on.column === column;
              return (
                <span key={`${row}-${column}`} className="p-px" style={{ height: tall }} onPointerEnter={() => pick(p === null ? null : { row, column })}>
                  <span suppressHydrationWarning className={cn("grid size-full place-items-center rounded-[5px] text-xs font-semibold tabular-nums", active && "outline-2 -outline-offset-1 outline-fg")} style={p === null ? undefined : { background: shade(p), color: text ? ink(p) : undefined }}>{p === null ? null : text?.(row, column)}</span>
                </span>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
};

const Scale = ({ less, more }: { less: ReactNode; more: ReactNode }) => (
  <div aria-hidden="true" className="mt-3 flex items-center gap-2 text-xs text-fg-muted">
    <span suppressHydrationWarning>{less}</span>
    <span className="flex gap-0.5">{[0, 0.25, 0.5, 0.75, 1].map((p) => <span key={p} className="h-3 w-5 rounded-[3px]" style={{ background: shade(p) }} />)}</span>
    <span suppressHydrationWarning>{more}</span>
  </div>
);

/* ---- HeatGrid ---------------------------------------------------------------- */

export interface HeatGridProps extends ChartBase {
  rows: string[];
  columns: string[];
  /** One list per row. Use null where you have no number. */
  values: (number | null)[][];
  /** Print the numbers in the squares. */
  showValues?: boolean;
}

/** HeatGrid: two lists crossed, such as weekdays and hours, darker where there's more. */
export const HeatGrid = ({ rows, columns, values, showValues = false, title, description, valueFormat, locale, showTableToggle, ...props }: HeatGridProps) => {
  const fmt = useFmt(locale, valueFormat);
  const [act, setAct] = useState<{ row: number; column: number; x: number; y: number } | null>(null);
  const known = values.flat().filter((v) => v !== null), low = known.length ? Math.min(...known) : 0, high = known.length ? Math.max(...known) : 0;
  const get = (row: number, column: number) => values[row]?.[column] ?? null;
  const top = known.length ? rows.flatMap((_, row) => columns.map((_, column) => ({ row, column }))).find((c) => get(c.row, c.column) === high) : undefined;
  const value = act ? get(act.row, act.column) : null;
  return (
    <ChartFrame
      slot="heat-grid"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["", ...columns], rows: rows.map((r, row) => [r, ...columns.map((_, column) => (get(row, column) === null ? "–" : fmt.format(get(row, column)!)))]) }}
      readout={act && value !== null ? <Readout label={`${rows[act.row]}, ${columns[act.column]}`} value={fmt.format(value)} /> : null}
      at={act ?? undefined}
      {...props}
    >
      <Cells
        name={`${title}. ${top ? `${rows[top.row]}, ${columns[top.column]}: ${fmt.format(high)}` : ""}`}
        rows={rows}
        columns={columns}
        part={(row, column) => { const v = get(row, column); return v === null ? null : high === low ? 0.5 : (v - low) / (high - low); }}
        text={showValues ? (row, column) => fmt.format(get(row, column)!) : undefined}
        cellWidth={showValues ? 44 : 12}
        onActive={setAct}
      />
      {known.length ? <Scale less={fmt.format(low)} more={fmt.format(high)} /> : null}
    </ChartFrame>
  );
};

/* ---- CohortChart ------------------------------------------------------------- */

export interface CohortChartProps extends Omit<ChartBase, "valueFormat"> {
  /** People who started together. The first number is how many there were, then how many were still there after each period. */
  cohorts: { label: string; people: number[] }[];
  /** Name of a column: 0 is the start. */
  periodLabel?: (period: number) => string;
  averageLabel?: string;
}

/** CohortChart: of everyone who started together, how many are still around later. */
export const CohortChart = ({ cohorts, periodLabel = (n) => (n ? `Week ${n}` : "Start"), averageLabel = "Average", title, description, locale, showTableToggle, ...props }: CohortChartProps) => {
  const count = useFmt(locale);
  const [pctOptions] = useState(() => ({ style: "percent", maximumFractionDigits: 0 }) as const);
  const pct = useFmt(locale, pctOptions);
  const [act, setAct] = useState<{ row: number; column: number; x: number; y: number } | null>(null);
  const longest = Math.max(0, ...cohorts.map((c) => c.people.length));
  const columns = Array.from({ length: longest }, (_, i) => periodLabel(i));
  const share = (row: number, column: number) => {
    // the top row is everyone together, but only groups old enough to have got that far
    const group = row ? [cohorts[row - 1]!] : cohorts.filter((c) => c.people[column] !== undefined);
    const start = group.reduce((n, c) => n + (c.people[0] ?? 0), 0), now = group.reduce((n, c) => n + (c.people[column] ?? 0), 0);
    return !start || (row && group[0]!.people[column] === undefined) ? null : { part: now / start, now, start };
  };
  const rows = cohorts.length ? [averageLabel, ...cohorts.map((c) => c.label)] : [];
  const cell = act ? share(act.row, act.column) : null;
  return (
    <ChartFrame
      slot="cohort-chart"
      title={title}
      description={description}
      showTableToggle={showTableToggle}
      table={{ head: ["", ...columns], rows: rows.map((r, row) => [r, ...columns.map((_, column) => { const s = share(row, column); return s ? pct.format(s.part) : "–"; })]) }}
      readout={act && cell ? <Readout label={`${rows[act.row]}, ${columns[act.column]}`} value={pct.format(cell.part)} sub={`${count.format(cell.now)} / ${count.format(cell.start)}`} /> : null}
      at={act ?? undefined}
      {...props}
    >
      <Cells
        name={`${title}. ${averageLabel}: ${columns.map((c, i) => { const s = share(0, i); return s ? `${c} ${pct.format(s.part)}` : ""; }).filter(Boolean).join(", ")}.`}
        rows={rows}
        columns={columns}
        part={(row, column) => share(row, column)?.part ?? null}
        text={(row, column) => { const s = share(row, column); return s && pct.format(s.part); }}
        cellWidth={Math.max(50, ...columns.map((c) => c.length * 7.4 + 8))}
        onActive={setAct}
      />
    </ChartFrame>
  );
};
