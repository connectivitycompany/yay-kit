"use client";

import { useState } from "react";
import { DataGrid, DiffViewer, UploadQueue, UpvoteButton, type GridRow, type Upload } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const GridDemo = () => {
  const [rows, setRows] = useState<GridRow[]>([
    { id: "1", item: "Holo fox", qty: 120, finish: "Holo", due: "2026-12-12", paid: true },
    { id: "2", item: "Moon cat", qty: 40, finish: "Matte", due: "2026-12-15", paid: false },
    { id: "3", item: "Lemon logo", qty: 500, finish: "Glossy", due: "2026-12-09", paid: true },
  ]);
  return (
    <DataGrid
      className="w-full"
      label="Print jobs"
      locale="en-US"
      columns={[
        { id: "item", label: "Item" },
        { id: "qty", label: "Qty", type: "number", width: "7rem" },
        { id: "finish", label: "Finish", type: "select", options: ["Matte", "Glossy", "Holo"], width: "9rem" },
        { id: "due", label: "Due", type: "date", width: "9rem" },
        { id: "paid", label: "Paid", type: "checkbox", width: "5rem" },
      ]}
      rows={rows}
      onRowsChange={setRows}
      onAddRow={() => setRows((r) => [...r, { id: String(r.length + 1), item: "" }])}
    />
  );
};

const UploadDemo = () => {
  const [u, setU] = useState<Upload[]>([
    { id: "1", name: "Launch banner.png", size: 2_400_000, progress: 64, status: "uploading" },
    { id: "2", name: "Brand guide.pdf", size: 8_900_000, progress: 30, status: "paused" },
    { id: "3", name: "Unboxing.mov", size: 148_000_000, progress: 0, status: "error", error: "Unboxing.mov is 148 MB — the limit is 25 MB." },
    { id: "4", name: "Logo.svg", size: 12_400, progress: 100, status: "done" },
  ]);
  return (
    <UploadQueue
      className="w-full max-w-md"
      locale="en-US"
      uploads={u}
      onCancel={(id) => setU((x) => x.filter((y) => y.id !== id))}
      onPauseToggle={(id) => setU((x) => x.map((y) => (y.id === id ? { ...y, status: y.status === "paused" ? "uploading" : "paused" } : y)))}
      onRetry={() => {}}
      onClearDone={() => setU((x) => x.filter((y) => y.status !== "done"))}
    />
  );
};

const VoteDemo = () => {
  const [v, setV] = useState(false);
  return (
    <div className="flex items-center gap-3 rounded-card border-2 border-line bg-surface p-4">
      <UpvoteButton label="Dark mode for the editor" count={141 + (v ? 1 : 0)} voted={v} onVotedChange={setV} />
      <span className="min-w-0 wrap-anywhere font-semibold">Dark mode for the editor</span>
    </div>
  );
};

export const workDocs: Record<string, ComponentDoc> = {
  "data-grid": {
    importLine: `import { DataGrid, type GridColumn, type GridRow } from "@yaykit/ui";`,
    sections: [{ id: "grid", title: "An editable grid", description: "Click a cell and start typing, or press Enter. Enter saves and moves down, Tab moves right, Esc cancels, Space ticks checkboxes. Click a header to sort.", code: `<DataGrid label="Print jobs" columns={columns} rows={rows} onRowsChange={setRows} onAddRow={addRow} />`, render: () => <GridDemo />, align: "start" }],
    a11y: ["A real ARIA grid: one Tab stop, arrow keys between cells, Home/End along a row, Ctrl+Home/End to the corners.", "Headers are sort buttons with aria-sort. Saved changes are announced (“Qty set to 40”).", "Checkbox cells say Yes or No; numbers line up on the right; arrows follow right-to-left layouts."],
    props: [
      { name: "columns", type: "{ id; label; type?; options?; width? }[]", description: "type: text, number, select, checkbox or date." },
      { name: "rows / onRowsChange", type: "{ id, …values }[]", description: "Controlled rows." },
      { name: "label", type: "string", description: "Names the grid." },
      { name: "onAddRow / readOnly / locale", type: "…", description: "“+ New row”, view only, number and date formats." },
    ],
  },
  "upload-queue": {
    importLine: `import { UploadQueue, type Upload } from "@yaykit/ui";`,
    sections: [{ id: "queue", title: "Uploads", code: `<UploadQueue uploads={uploads} onPauseToggle={pause} onCancel={cancel} onRetry={retry} onClearDone={clear} />`, render: () => <UploadDemo /> }],
    a11y: ["Each upload is a progressbar that says “64%, 1.5 MB of 2.4 MB”.", "Failures say why in words; every button names its file (“Try Unboxing.mov again”).", "The summary (“1 uploading · 1 of 4 done · 1 failed”) is a status, so changes are announced."],
    props: [
      { name: "uploads", type: "{ id; name; size; progress; status; error? }[]", description: "status: queued, uploading, paused, done, error." },
      { name: "onCancel / onRetry / onPauseToggle / onClearDone", type: "(id) => void", description: "Show the matching buttons." },
    ],
  },
  "upvote-button": {
    importLine: `import { UpvoteButton } from "@yaykit/ui";`,
    sections: [{ id: "vote", title: "Vote for an idea", code: `<UpvoteButton label="Dark mode" count={votes} voted={voted} onVotedChange={setVoted} />`, render: () => <VoteDemo /> }],
    a11y: ["A toggle button with aria-pressed, named by what it votes for and the count."],
    props: [
      { name: "label", type: "string", description: "What's being voted for." },
      { name: "count / voted / onVotedChange", type: "number / boolean", description: "Controlled." },
    ],
  },
  "diff-viewer": {
    importLine: `import { DiffViewer, diffLines } from "@yaykit/ui";`,
    sections: [{ id: "diff", title: "What changed", code: `<DiffViewer filename="themes.css" oldText={before} newText={after} annotations={{ "new:3": <Thread /> }} onAddComment={(lineKey) => …} />`, render: () => <DiffViewer className="w-full" filename="themes.css" oldText={`--primary: #111111;\n--accent: #e2e2dc;`} newText={`--primary: #111111;\n--accent: #ffd84d;\n--warning: #e0a41f;`} onAddComment={() => {}} annotations={{ "new:3": <p className="m-0"><strong>Sam</strong> Nice, a real warning colour.</p> }} />, align: "start" }],
    a11y: ["A table with a caption; added and removed lines say so in words as well as + / − and colour.", "Old and new line numbers in their own columns; each line's comment button names the line.", "diffLines() gives you the same diff as data."],
    props: [
      { name: "filename / oldText / newText", type: "string", description: "The file before and after." },
      { name: "annotations", type: "Record<\"new:12\" | \"old:7\", ReactNode>", description: "Threads under lines." },
      { name: "onAddComment", type: "(lineKey, line) => void", description: "Shows a + on each line." },
    ],
  },
};
