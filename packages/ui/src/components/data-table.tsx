"use client";

import { useCallback, useEffect, useId, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Checkbox } from "./checkbox";
import { EmptyState } from "./empty-state";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";
import { NativeSelect } from "./native-select";
import { Pagination } from "./pagination";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, type SortDirection } from "./table";

/**
 * DataTable — Table plus search, sorting, paging and row selection.
 * Columns describe how to read and show each field; the rest is handled.
 *
 *   <DataTable
 *     caption="Sticker packs"
 *     data={packs}
 *     rowKey={(p) => p.id}
 *     columns={[
 *       { key: "name", header: "Pack", sortable: true },
 *       { key: "price", header: "Price", sortable: true, align: "end", cell: (p) => `€${p.price}` },
 *     ]}
 *     selectable
 *   />
 *
 * Changes (results count, sort) are announced politely to screen readers.
 */

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  /** How to read the value for sorting and searching. Defaults to row[key]. */
  accessor?: (row: T) => string | number | null | undefined;
  /** How to show the cell. Defaults to the accessor's value. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  searchable?: boolean;
  align?: "start" | "end" | "center";
  className?: string;
}

export interface DataTableProps<T> extends Omit<ComponentProps<"div">, "children"> {
  data: T[];
  columns: DataTableColumn<T>[];
  rowKey: (row: T) => string;
  caption: string;
  /** Show the search box. */
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSizes?: number[];
  defaultPageSize?: number;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (keys: string[]) => void;
  /** Rendered above the table on the end side, e.g. an export button or an ActionBar trigger. */
  toolbar?: ReactNode;
  emptyTitle?: ReactNode;
  locale?: string;
}

const alignClass = { start: "text-start", end: "text-end", center: "text-center" } as const;

export const DataTable = <T,>({
  data,
  columns,
  rowKey,
  caption,
  searchable = true,
  searchPlaceholder = "Search…",
  pageSizes = [5, 10, 25],
  defaultPageSize,
  selectable = false,
  selected: selectedProp,
  onSelectedChange,
  toolbar,
  emptyTitle = "Nothing matches",
  locale,
  className,
  ...props
}: DataTableProps<T>) => {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: "ascending" | "descending" } | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize ?? pageSizes[0] ?? 10);
  const [innerSel, setInnerSel] = useState<string[]>([]);
  const selected = selectedProp ?? innerSel;
  const [announce, setAnnounce] = useState("");
  const searchId = useId();
  const collator = useMemo(() => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }), [locale]);

  const read = useCallback(
    (row: T, col: DataTableColumn<T>) => (col.accessor ? col.accessor(row) : (row as Record<string, unknown>)[col.key]) as string | number | null | undefined,
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    const cols = columns.filter((c) => c.searchable !== false);
    return data.filter((row) => cols.some((c) => String(read(row, c) ?? "").toLowerCase().includes(q)));
  }, [data, columns, query, read]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return filtered;
    const out = [...filtered].sort((a, b) => {
      const va = read(a, col), vb = read(b, col);
      if (typeof va === "number" && typeof vb === "number") return va - vb;
      return collator.compare(String(va ?? ""), String(vb ?? ""));
    });
    return sort.dir === "descending" ? out.reverse() : out;
  }, [filtered, sort, columns, read, collator]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pageCount);
  const rows = sorted.slice((current - 1) * pageSize, current * pageSize);

  useEffect(() => {
    setAnnounce(`${sorted.length} ${sorted.length === 1 ? "row" : "rows"}${query ? ` match “${query}”` : ""}`);
  }, [sorted.length, query]);

  const setSel = (next: string[]) => {
    if (selectedProp === undefined) setInnerSel(next);
    onSelectedChange?.(next);
  };

  const toggleSort = (key: string) => {
    setSort((s) => (!s || s.key !== key ? { key, dir: "ascending" } : s.dir === "ascending" ? { key, dir: "descending" } : null));
  };

  const pageKeys = rows.map(rowKey);
  const allOnPage = pageKeys.length > 0 && pageKeys.every((k) => selected.includes(k));
  const someOnPage = pageKeys.some((k) => selected.includes(k));

  return (
    <div data-slot="data-table" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      {searchable || toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {searchable ? (
            <InputGroup className="w-full sm:w-72">
              <InputGroupAddon data-variant="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 20 20" /></svg>
              </InputGroupAddon>
              <InputGroupInput
                id={searchId}
                type="search"
                aria-label={`Search ${caption}`}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </InputGroup>
          ) : <span />}
          {toolbar}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">{announce}</p>

      <Table>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow>
            {selectable ? (
              <TableHead>
                <Checkbox
                  aria-label="Select all rows on this page"
                  checked={allOnPage ? true : someOnPage ? "indeterminate" : false}
                  onCheckedChange={(v) => setSel(v ? [...new Set([...selected, ...pageKeys])] : selected.filter((k) => !pageKeys.includes(k)))}
                />
              </TableHead>
            ) : null}
            {columns.map((c) => (
              <TableHead
                key={c.key}
                className={cn(alignClass[c.align ?? "start"], c.className)}
                sort={c.sortable ? ((sort?.key === c.key ? sort.dir : "none") as SortDirection) : undefined}
                onSort={c.sortable ? () => toggleSort(c.key) : undefined}
              >
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length + (selectable ? 1 : 0)}>
                <EmptyState title={emptyTitle} description={query ? `Nothing found for “${query}”.` : undefined} headingLevel={4} className="border-0 py-8" />
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const k = rowKey(row);
              const isSel = selected.includes(k);
              return (
                <TableRow key={k} data-state={isSel ? "selected" : undefined} aria-selected={selectable ? isSel : undefined}>
                  {selectable ? (
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${String(read(row, columns[0]!) ?? k)}`}
                        checked={isSel}
                        onCheckedChange={(v) => setSel(v ? [...selected, k] : selected.filter((x) => x !== k))}
                      />
                    </TableCell>
                  ) : null}
                  {columns.map((c, ci) => (
                    <TableCell key={c.key} className={cn(alignClass[c.align ?? "start"], ci === 0 && "font-display font-bold", c.className)}>
                      {c.cell ? c.cell(row) : String(read(row, c) ?? "")}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-fg-muted">
        <div className="flex items-center gap-2 wrap-anywhere">
          <label htmlFor={`${searchId}-size`}>Rows per page</label>
          <NativeSelect
            id={`${searchId}-size`}
            value={String(pageSize)}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="w-24"
          >
            {pageSizes.map((s) => <option key={s} value={s}>{s}</option>)}
          </NativeSelect>
          <span className="tabular-nums min-w-0 wrap-anywhere">
            {sorted.length ? `${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, sorted.length)} of ${sorted.length}` : "0 of 0"}
            {selectable && selected.length ? ` · ${selected.length} selected` : ""}
          </span>
        </div>
        {pageCount > 1 ? <Pagination count={pageCount} page={current} onPageChange={setPage} aria-label={`${caption} pages`} /> : null}
      </div>
    </div>
  );
};
