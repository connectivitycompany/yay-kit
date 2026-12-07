"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export type SeatStatus = "free" | "taken" | "accessible";

export interface Seat {
  id: string;
  /** Printed on the seat, e.g. "5". */
  number: string;
  status: SeatStatus;
  /** e.g. "VIP" — shown in the name and legend colour. */
  zone?: string;
}

export interface SeatRow {
  label: string;
  /** null = a gap (an aisle). */
  seats: (Seat | null)[];
}

export interface SeatPickerProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  rows: SeatRow[];
  value: string[];
  onValueChange: (ids: string[]) => void;
  /** Most seats one person can pick. */
  max?: number;
  /** Shown along the front ("Screen", "Stage", "Front of bus"). */
  front?: string;
  label?: string;
}

/**
 * SeatPicker — pick seats on a map. It's a grid: arrow keys move between
 * seats, Space/Enter picks. Every seat says its row, number and whether it's
 * free, taken, wheelchair-friendly or picked — not only by colour.
 */
export function SeatPicker({ rows, value, onValueChange, max = 6, front = "Screen", label = "Choose seats", className, ...props }: SeatPickerProps) {
  const [focus, setFocus] = React.useState<[number, number]>(() => {
    for (let r = 0; r < rows.length; r++) {
      const c = rows[r]!.seats.findIndex((s) => s && s.status !== "taken");
      if (c >= 0) return [r, c];
    }
    return [0, 0];
  });
  const [msg, setMsg] = React.useState("");
  const refs = React.useRef(new Map<string, HTMLButtonElement>());
  const full = value.length >= max;
  const scroller = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    // on narrow screens start with the middle of the hall in view
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const toggle = (row: SeatRow, s: Seat) => {
    if (s.status === "taken") return;
    const on = value.includes(s.id);
    if (!on && full) {
      setMsg(`You can pick up to ${max} seats.`);
      return;
    }
    const next = on ? value.filter((x) => x !== s.id) : [...value, s.id];
    onValueChange(next);
    setMsg(`${on ? "Removed" : "Picked"} row ${row.label} seat ${s.number}. ${next.length} of ${max} picked.`);
  };

  const move = (dr: number, dc: number) => {
    let [r, c] = focus;
    for (let guard = 0; guard < 200; guard++) {
      r += dr;
      c += dc;
      if (r < 0 || r >= rows.length) return;
      const row = rows[r]!;
      if (dc === 0) c = Math.min(c, row.seats.length - 1);
      if (c < 0 || c >= row.seats.length) return;
      const s = row.seats[c];
      if (s) {
        setFocus([r, c]);
        refs.current.get(s.id)?.focus();
        return;
      }
      if (dr !== 0) {
        // vertical move landed on an aisle: look sideways for the nearest seat
        for (let k = 1; k < row.seats.length; k++) {
          for (const cc of [c - k, c + k]) {
            const t = row.seats[cc];
            if (t) {
              setFocus([r, cc]);
              refs.current.get(t.id)?.focus();
              return;
            }
          }
        }
      }
    }
  };

  const zones = [...new Set(rows.flatMap((r) => r.seats.map((s) => s?.zone).filter(Boolean)))] as string[];

  return (
    <div data-slot="seat-picker" className={cn("flex min-w-0 max-w-full flex-col gap-4", className)} {...props}>
      <div aria-hidden="true" className="mx-auto h-2 w-3/4 rounded-b-[50%] bg-gradient-to-b from-fg/40 to-transparent" />
      <p aria-hidden="true" className="m-0 -mt-3 text-center text-xs font-bold uppercase tracking-[0.2em] text-fg-muted">{front}</p>
      <div ref={scroller} className="overflow-x-auto pb-2">
        <div role="grid" aria-label={`${label}. ${front} is at the front.`} className="mx-auto flex w-max flex-col gap-1.5">
          {rows.map((row, r) => (
            <div role="row" key={row.label} className="flex items-center gap-1.5">
              <span role="rowheader" className="w-5 text-center text-xs font-bold text-fg-muted">{row.label}</span>
              {row.seats.map((s, c) =>
                s ? (
                  <span role="gridcell" key={s.id}>
                    <button
                      type="button"
                      ref={(el) => {
                        if (el) refs.current.set(s.id, el);
                        else refs.current.delete(s.id);
                      }}
                      tabIndex={focus[0] === r && focus[1] === c ? 0 : -1}
                      aria-pressed={value.includes(s.id)}
                      aria-disabled={s.status === "taken" || undefined}
                      aria-label={`Row ${row.label}, seat ${s.number}${s.zone ? `, ${s.zone}` : ""}, ${s.status === "taken" ? "taken" : s.status === "accessible" ? "wheelchair space" : "free"}`}
                      onClick={() => {
                        setFocus([r, c]);
                        toggle(row, s);
                      }}
                      onKeyDown={(e) => {
                        const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key as "ArrowLeft"];
                        if (!d) return;
                        e.preventDefault();
                        move(d[0]!, d[1]!);
                      }}
                      className={cn(
                        "grid size-8 place-items-center rounded-t-[10px] rounded-b-[4px] border-2 text-[11px] font-bold outline-none transition-colors",
                        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
                        s.status === "taken" && "cursor-not-allowed border-line bg-sunken text-fg-muted/50",
                        s.status !== "taken" && !value.includes(s.id) && "border-line bg-surface hover:border-fg",
                        s.zone && s.status !== "taken" && !value.includes(s.id) && "border-chart-4",
                        value.includes(s.id) && "border-primary bg-primary text-on-primary",
                      )}
                    >
                      {s.status === "taken" ? <span aria-hidden="true">✕</span> : s.status === "accessible" ? <span aria-hidden="true">♿</span> : value.includes(s.id) ? <span aria-hidden="true">✓</span> : s.number}
                    </button>
                  </span>
                ) : (
                  <span role="gridcell" key={`gap-${c}`} aria-hidden="true" className="w-4" />
                ),
              )}
              <span aria-hidden="true" className="w-5 text-center text-xs font-bold text-fg-muted">{row.label}</span>
            </div>
          ))}
        </div>
      </div>
      <ul aria-label="Legend" className="m-0 flex list-none flex-wrap justify-center gap-4 p-0 text-xs text-fg-muted">
        <li className="flex items-center gap-1.5"><span className="size-4 rounded-[4px] border-2 border-line bg-surface" />Free</li>
        <li className="flex items-center gap-1.5"><span className="grid size-4 place-items-center rounded-[4px] border-2 border-primary bg-primary text-[9px] text-on-primary">✓</span>Yours</li>
        <li className="flex items-center gap-1.5"><span className="grid size-4 place-items-center rounded-[4px] border-2 border-line bg-sunken text-[9px]">✕</span>Taken</li>
        <li className="flex items-center gap-1.5"><span className="grid size-4 place-items-center rounded-[4px] border-2 border-line text-[9px]">♿</span>Wheelchair space</li>
        {zones.map((z) => <li key={z} className="flex items-center gap-1.5"><span className="size-4 rounded-[4px] border-2 border-chart-4" />{z}</li>)}
      </ul>
      <span role="status" className="sr-only">{msg}</span>
    </div>
  );
}

/** Build simple rows from strings: "a" free, "x" taken, "w" wheelchair, "v" VIP, "_" aisle. */
export function seatRows(layout: string[], startRow = "A"): SeatRow[] {
  return layout.map((line, i) => {
    const label = String.fromCharCode(startRow.charCodeAt(0) + i);
    let n = 0;
    return {
      label,
      seats: [...line].map((ch) => {
        if (ch === "_") return null;
        n++;
        return { id: `${label}${n}`, number: String(n), status: ch === "x" ? "taken" : ch === "w" ? "accessible" : "free", zone: ch === "v" ? "VIP" : undefined } satisfies Seat;
      }),
    };
  });
}
