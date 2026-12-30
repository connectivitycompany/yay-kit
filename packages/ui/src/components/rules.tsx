"use client";

import { useEffect, useId, useMemo, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Problem, useSave } from "../lib/use-save";
import { Button } from "./button";
import { CloseButton } from "./close-button";
import { DatePicker } from "./date-picker";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { NativeSelect } from "./native-select";

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";

/* "2026-05-02" is a day on the reader's own calendar, not midnight in London */
const fromIso = (t: string) => new Date(Number(t.slice(0, 4)), Number(t.slice(5, 7)) - 1, Number(t.slice(8, 10)));
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ---- ConditionBuilder ----------------------------------------------------- */

export type ConditionOp = "is" | "isNot" | "contains" | "more" | "less" | "before" | "after" | "empty";

export interface ConditionField {
  id: string;
  label: string;
  /** Decides which comparisons make sense, and which box you type in. */
  type: "text" | "number" | "date" | "choice";
  options?: { id: string; label: string }[];
}

export interface Condition {
  id: string;
  field: string;
  op: ConditionOp;
  value: string;
}

export interface ConditionSet {
  match: "all" | "any";
  rules: Condition[];
}

const opsFor: Record<ConditionField["type"], ConditionOp[]> = {
  text: ["is", "isNot", "contains", "empty"],
  number: ["is", "more", "less", "empty"],
  date: ["is", "before", "after", "empty"],
  choice: ["is", "isNot", "empty"],
};

/** Runs the conditions on one row. A rule that isn't filled in yet is skipped, so half-made filters hide nothing. */
export const matchConditions = (row: Record<string, unknown>, set: ConditionSet, fields: ConditionField[]) => {
  const ready = set.rules.filter((r) => r.op === "empty" || r.value.trim() !== "");
  if (!ready.length) return true;
  const test = (r: Condition) => {
    const type = fields.find((f) => f.id === r.field)?.type ?? "text", raw = row[r.field];
    const blank = raw === undefined || raw === null || raw === "";
    if (r.op === "empty") return blank;
    if (r.op === "isNot") return String(raw ?? "").toLowerCase() !== r.value.trim().toLowerCase();
    if (blank) return false;
    if (type === "number") {
      const a = Number(raw), b = Number(r.value);
      return r.op === "more" ? a > b : r.op === "less" ? a < b : a === b;
    }
    // ISO dates compare in the right order as text
    const a = String(raw).toLowerCase(), b = r.value.trim().toLowerCase();
    if (type === "date") return r.op === "before" ? a.slice(0, 10) < b : r.op === "after" ? a.slice(0, 10) > b : a.slice(0, 10) === b;
    return r.op === "contains" ? a.includes(b) : a === b;
  };
  return set.match === "all" ? ready.every(test) : ready.some(test);
};

export interface ConditionBuilderLabels {
  title: string;
  match: string;
  all: string;
  any: string;
  field: (n: number) => string;
  op: (n: number) => string;
  value: (n: number) => string;
  ops: Record<ConditionOp, string>;
  choose: string;
  add: string;
  remove: (n: number) => string;
  none: string;
  removed: string;
}

const conditionEnglish: ConditionBuilderLabels = {
  title: "Conditions",
  match: "Show what matches",
  all: "all of these",
  any: "any of these",
  field: (n) => `Condition ${n}, field`,
  op: (n) => `Condition ${n}, comparison`,
  value: (n) => `Condition ${n}, value`,
  ops: { is: "is", isNot: "is not", contains: "contains", more: "is more than", less: "is less than", before: "is before", after: "is after", empty: "is empty" },
  choose: "Choose…",
  add: "Add a condition",
  remove: (n) => `Remove condition ${n}`,
  none: "No conditions, so everything shows.",
  removed: "Condition removed",
};

export interface ConditionBuilderProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  fields: ConditionField[];
  value?: ConditionSet;
  defaultValue?: ConditionSet;
  onValueChange?: (value: ConditionSet) => void;
  /** The most conditions someone can add. */
  max?: number;
  labels?: Partial<ConditionBuilderLabels>;
}

/** ConditionBuilder — "show orders where total is more than 50 and country is Finland", without writing code. */
export const ConditionBuilder = ({ fields, value, defaultValue = { match: "all", rules: [] }, onValueChange, max = 10, labels, className, ...props }: ConditionBuilderProps) => {
  const l = { ...conditionEnglish, ...labels };
  const uid = useId();
  const locale = useLocale();
  const [own, setOwn] = useState(defaultValue);
  const [said, setSaid] = useState("");
  const count = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const goTo = useRef<string | null>(null);
  const v = value ?? own;
  const set = (next: ConditionSet) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const edit = (id: string, part: Partial<Condition>) => set({ ...v, rules: v.rules.map((r) => (r.id === id ? { ...r, ...part } : r)) });

  useEffect(() => {
    if (!goTo.current) return;
    root.current?.querySelector<HTMLElement>(goTo.current)?.focus();
    goTo.current = null;
  });

  return (
    <div ref={root} role="group" aria-label={l.title} data-slot="condition-builder" className={cn(panel, "@container flex w-full max-w-3xl flex-col gap-4 p-5", className)} {...props}>
      <div className="flex flex-wrap items-center gap-3">
        <span id={`${uid}-m`} className="font-display font-bold min-w-0 wrap-anywhere">{l.match}</span>
        <NativeSelect aria-labelledby={`${uid}-m`} className="w-44" value={v.match} onChange={(e) => set({ ...v, match: e.target.value as ConditionSet["match"] })}>
          <option value="all">{l.all}</option>
          <option value="any">{l.any}</option>
        </NativeSelect>
      </div>
      {v.rules.length ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {v.rules.map((r, i) => {
            const field = fields.find((f) => f.id === r.field) ?? fields[0]!;
            return (
              <li key={r.id} data-rule={r.id} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-[14px] bg-sunken p-2 @xl:grid-cols-[1fr_1fr_1.2fr_auto]">
                <NativeSelect
                  aria-label={l.field(i + 1)}
                  className="col-start-1"
                  value={field.id}
                  onChange={(e) => {
                    const next = fields.find((f) => f.id === e.target.value)!;
                    edit(r.id, { field: next.id, op: opsFor[next.type].includes(r.op) ? r.op : opsFor[next.type][0]!, value: next.type === field.type && next.type !== "choice" ? r.value : "" });
                  }}
                >
                  {fields.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                </NativeSelect>
                <NativeSelect aria-label={l.op(i + 1)} className="col-span-2 @xl:col-span-1" value={r.op} onChange={(e) => edit(r.id, { op: e.target.value as ConditionOp })}>
                  {opsFor[field.type].map((o) => <option key={o} value={o}>{l.ops[o]}</option>)}
                </NativeSelect>
                {r.op === "empty" ? null : field.type === "choice" ? (
                  <NativeSelect aria-label={l.value(i + 1)} className="col-span-2 @xl:col-span-1" value={r.value} onChange={(e) => edit(r.id, { value: e.target.value })}>
                    <option value="">{l.choose}</option>
                    {field.options?.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </NativeSelect>
                ) : field.type === "date" ? (
                  <DatePicker aria-label={r.value ? `${l.value(i + 1)}, ${new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(fromIso(r.value))}` : l.value(i + 1)} className="col-span-2 @xl:col-span-1" placeholder={l.choose} locale={locale} value={r.value ? fromIso(r.value) : null} onValueChange={(d) => edit(r.id, { value: d ? toIso(d) : "" })} />
                ) : (
                  <Input aria-label={l.value(i + 1)} className="col-span-2 min-w-0 @xl:col-span-1" type={field.type === "number" ? "number" : "text"} step={field.type === "number" ? "any" : undefined} value={r.value} onChange={(e) => edit(r.id, { value: e.target.value })} />
                )}
                <CloseButton
                  aria-label={l.remove(i + 1)}
                  className="col-start-2 row-start-1 @xl:col-start-4"
                  onClick={() => {
                    const near = v.rules[i + 1] ?? v.rules[i - 1];
                    goTo.current = near ? `[data-rule="${CSS.escape(near.id)}"] select` : "[data-add]";
                    setSaid(l.removed);
                    set({ ...v, rules: v.rules.filter((x) => x.id !== r.id) });
                  }}
                />
              </li>
            );
          })}
        </ul>
      ) : <p className="m-0 text-fg-muted">{l.none}</p>}
      <Button
        data-add
        variant="paper"
        className="self-start"
        disabled={v.rules.length >= max}
        onClick={() => {
          const id = `${uid}${++count.current}`, first = fields[0]!;
          goTo.current = `[data-rule="${CSS.escape(id)}"] select`;
          setSaid("");
          set({ ...v, rules: [...v.rules, { id, field: first.id, op: opsFor[first.type][0]!, value: "" }] });
        }}
      >
        {l.add}
      </Button>
      <span role="status" className="sr-only">{said}</span>
    </div>
  );
};

/* ---- ColumnMapper --------------------------------------------------------- */

export interface ImportField {
  id: string;
  label: string;
  required?: boolean;
  /** Other names people give this column, like "e-mail" or "mail address". */
  also?: string[];
}

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");

/** Guesses which column holds which field, by name. Each column is used once. */
export const guessColumns = (columns: string[], fields: ImportField[]): Record<string, number | null> => {
  const free = new Set(columns.map((_, i) => i)), out: Record<string, number | null> = Object.fromEntries(fields.map((f) => [f.id, null]));
  const names = (f: ImportField) => [f.label, f.id, ...(f.also ?? [])].map(plain).filter(Boolean);
  // exact names first, so "Name" isn't lost to "Company name"
  for (const close of [false, true]) {
    for (const f of fields) {
      if (out[f.id] !== null) continue;
      const hit = [...free].find((i) => names(f).some((n) => { const c = plain(columns[i]!); return c === n || (close && c.length > 2 && n.length > 2 && (c.includes(n) || n.includes(c))); }));
      if (hit === undefined) continue;
      out[f.id] = hit;
      free.delete(hit);
    }
  }
  return out;
};

export interface ColumnMapperLabels {
  field: string;
  column: string;
  sample: string;
  skip: string;
  required: string;
  columnFor: (field: string) => string;
  noName: (n: number) => string;
  blank: string;
  left: (names: string) => string;
  missing: (names: string) => string;
  twice: (column: string) => string;
  submit: (rows: number) => string;
  busy: string;
  failed: string;
}

const mapperEnglish: ColumnMapperLabels = {
  field: "We need",
  column: "Your column",
  sample: "First rows",
  skip: "Leave out",
  required: "needed",
  columnFor: (f) => `Column for ${f}`,
  noName: (n) => `Column ${n}`,
  blank: "blank",
  left: (names) => `Not used: ${names}`,
  missing: (names) => `Choose a column for ${names}.`,
  twice: (c) => `“${c}” is used twice.`,
  submit: (n) => (n === 1 ? "Import 1 row" : `Import ${n} rows`),
  busy: "Importing…",
  failed: "The import didn't work. Try again.",
};

export interface ColumnMapperProps extends ComponentProps<"form"> {
  /** The headings from the file. */
  columns: string[];
  /** The rows under them. The first few are shown as examples. */
  rows: string[][];
  fields: ImportField[];
  /** Gets clean rows, keyed by your field ids. Return a message if it didn't work. */
  onImport: (rows: Record<string, string>[], mapping: Record<string, number | null>) => Promise<string | void> | string | void;
  /** How many example rows to show. */
  samples?: number;
  labels?: Partial<ColumnMapperLabels>;
}

/** ColumnMapper — "which column is the email?" after someone drops in a spreadsheet. It guesses, they check. */
export const ColumnMapper = ({ columns, rows, fields, onImport, samples = 3, labels, className, ...props }: ColumnMapperProps) => {
  const l = { ...mapperEnglish, ...labels };
  const uid = useId();
  const [picked, setPicked] = useState<Record<string, number | null>>({});
  const guess = useMemo(() => guessColumns(columns, fields), [columns, fields]);
  const map = useMemo(() => Object.fromEntries(fields.map((f) => [f.id, f.id in picked ? picked[f.id]! : guess[f.id]!])), [fields, picked, guess]);
  const { busy, error, setError, save } = useSave(l.failed);
  const form = useRef<HTMLFormElement>(null);
  const name = (i: number) => columns[i]?.trim() || l.noName(i + 1);
  const used = Object.values(map).filter((x) => x !== null);
  const spare = columns.map((_, i) => i).filter((i) => !used.includes(i));

  return (
    <form
      ref={form}
      noValidate
      data-slot="column-mapper"
      className={cn(panel, "@container flex w-full max-w-3xl flex-col gap-4 p-5", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const missing = fields.filter((f) => f.required && map[f.id] === null);
        const twice = fields.find((f) => map[f.id] !== null && used.filter((x) => x === map[f.id]).length > 1);
        const wrong = missing[0] ?? twice;
        if (wrong) {
          setError(missing.length ? l.missing(missing.map((f) => f.label).join(", ")) : l.twice(name(map[wrong.id]!)));
          form.current?.querySelector<HTMLElement>(`[data-field="${CSS.escape(wrong.id)}"] select`)?.focus();
          return;
        }
        void save(() => onImport(rows.map((r) => Object.fromEntries(fields.flatMap((f) => (map[f.id] === null ? [] : [[f.id, (r[map[f.id]!] ?? "").trim()]])))), map));
      }}
      {...props}
    >
      <ul className="m-0 flex list-none flex-col p-0">
        <li aria-hidden="true" className="hidden grid-cols-[1fr_1.2fr_1.5fr] gap-4 border-b-2 border-line pb-2 text-sm font-semibold text-fg-muted @xl:grid"><span>{l.field}</span><span>{l.column}</span><span>{l.sample}</span></li>
        {fields.map((f) => {
          const at = map[f.id]!, seen = at === null ? [] : rows.slice(0, samples).map((r) => r[at]?.trim() ?? "");
          return (
            <li key={f.id} data-field={f.id} className="grid items-center gap-x-4 gap-y-2 border-b-2 border-dashed border-line py-4 last:border-0 @xl:grid-cols-[1fr_1.2fr_1.5fr]">
              <label htmlFor={`${uid}-${f.id}`} className="font-display font-bold min-w-0 wrap-anywhere">{f.label}{f.required ? <span className="ms-2 font-body text-sm font-normal text-fg-muted min-w-0 wrap-anywhere">{l.required}</span> : null}</label>
              <NativeSelect id={`${uid}-${f.id}`} aria-label={l.columnFor(f.label)} aria-describedby={`${uid}-${f.id}-s`} value={at ?? ""} onChange={(e) => { setError(""); setPicked({ ...picked, [f.id]: e.target.value === "" ? null : Number(e.target.value) }); }}>
                <option value="">{l.skip}</option>
                {columns.map((_, i) => <option key={i} value={i}>{name(i)}</option>)}
              </NativeSelect>
              <span id={`${uid}-${f.id}-s`} className="flex min-w-0 flex-col text-sm text-fg-muted">
                {seen.map((s, i) => <span key={i} className={cn("truncate", !s && "italic")}>{s || l.blank}</span>)}
              </span>
            </li>
          );
        })}
      </ul>
      {spare.length ? <p className="m-0 text-sm text-fg-muted">{l.left(spare.map(name).join(", "))}</p> : null}
      <Problem>{error}</Problem>
      <Button type="submit" className="self-start" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.busy : l.submit(rows.length)}</Button>
    </form>
  );
};
