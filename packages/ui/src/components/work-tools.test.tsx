import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { DataGrid, type GridRow } from "./data-grid";
import { DiffViewer, UploadQueue, UpvoteButton, diffLines } from "./work-tools";

describe("DataGrid", () => {
  const columns = [
    { id: "name", label: "Name" },
    { id: "qty", label: "Qty", type: "number" as const },
    { id: "status", label: "Status", type: "select" as const, options: ["Todo", "Done"] },
    { id: "paid", label: "Paid", type: "checkbox" as const },
  ];
  const H = ({ spy }: { spy: (r: GridRow[]) => void }) => {
    const [rows, setRows] = useState<GridRow[]>([{ id: "a", name: "Holo fox", qty: 12, status: "Todo", paid: false }, { id: "b", name: "Moon cat", qty: 3, status: "Done", paid: true }]);
    return <DataGrid label="Orders" columns={columns} rows={rows} onRowsChange={(r) => { setRows(r); spy(r); }} locale="en-US" onAddRow={() => setRows((x) => [...x, { id: "c", name: "" }])} />;
  };
  it("moves with arrows, edits by typing, saves with Enter and toggles checkboxes", async () => {
    const user = userEvent.setup();
    let last: GridRow[] = [];
    const { container } = render(<H spy={(r) => (last = r)} />);
    expect(screen.getByRole("grid", { name: "Orders" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
    const first = screen.getAllByRole("gridcell")[0]!;
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getAllByRole("gridcell")[1]).toHaveFocus();
    await user.keyboard("40{Enter}");
    expect(last[0]!.qty).toBe(40);
    expect(screen.getByRole("status")).toHaveTextContent("Qty set to 40");
    // Enter moved down to row 2, same column; go right twice to "Paid" and toggle
    await user.keyboard("{ArrowRight}{ArrowRight} ");
    expect(last[1]!.paid).toBe(false);
  });
  it("sorts by a column", async () => {
    const user = userEvent.setup();
    render(<H spy={() => {}} />);
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getAllByRole("columnheader")[1]).toHaveAttribute("aria-sort", "ascending");
    await user.click(screen.getByRole("button", { name: /Name/ }));
    const rows = screen.getAllByRole("row");
    expect(within(rows[1]!).getAllByRole("gridcell")[0]).toHaveTextContent("Moon cat");
  });
});

describe("UploadQueue", () => {
  it("says progress in words and offers retry", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    const { container } = render(
      <UploadQueue locale="en-US" onRetry={retry} onCancel={() => {}} uploads={[
        { id: "1", name: "logo.png", size: 2_097_152, progress: 50, status: "uploading" },
        { id: "2", name: "brief.pdf", size: 1000, progress: 0, status: "error", error: "The file is larger than 25 MB." },
        { id: "3", name: "notes.txt", size: 400, progress: 100, status: "done" },
      ]} />,
    );
    expect(screen.getByRole("progressbar", { name: "logo.png" })).toHaveAttribute("aria-valuetext", "50%, 1 MB of 2 MB");
    expect(screen.getByText("The file is larger than 25 MB.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 uploading · 1 of 3 done · 1 failed");
    await user.click(screen.getByRole("button", { name: "Try brief.pdf again" }));
    expect(retry).toHaveBeenCalledWith("2");
    await expectNoA11yViolations(container);
  });
});

describe("UpvoteButton", () => {
  it("is a toggle with the count in its name", async () => {
    const user = userEvent.setup();
    const H = () => {
      const [v, setV] = useState(false);
      return <UpvoteButton label="Dark mode" count={41 + (v ? 1 : 0)} voted={v} onVotedChange={setV} />;
    };
    render(<H />);
    await user.click(screen.getByRole("button", { name: "Vote for Dark mode, 41 votes" }));
    expect(screen.getByRole("button", { name: "Vote for Dark mode, 42 votes" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("DiffViewer", () => {
  it("marks added and removed lines in words", async () => {
    expect(diffLines("a\nb\nc", "a\nB\nc").map((l) => l.kind)).toEqual(["same", "del", "add", "same"]);
    const add = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<DiffViewer filename="button.tsx" oldText={"const a = 1;\nconst b = 2;"} newText={"const a = 1;\nconst b = 3;"} onAddComment={add} annotations={{ "new:2": <p>Why 3?</p> }} />);
    expect(screen.getByRole("table", { name: "Changes in button.tsx" })).toBeInTheDocument();
    expect(screen.getByText("(1 lines added, 1 removed)", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Why 3?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Comment on line 2" }));
    await expectNoA11yViolations(container);
  });
});
