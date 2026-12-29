import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { InvoiceView, LineItemsEditor, invoiceTotals, type InvoiceLine } from "./invoice";

const lines: InvoiceLine[] = [
  { id: "a", description: "Sticker design", quantity: 3, unitPrice: 40, taxRate: 20 },
  { id: "b", description: "Holo print run", quantity: 1, unitPrice: 85.5, taxRate: 10 },
  { id: "c", description: "Delivery", quantity: 1, unitPrice: 6 },
];

describe("invoiceTotals", () => {
  it("sums, discounts before tax and groups tax by rate", () => {
    expect(invoiceTotals(lines)).toEqual({ subtotal: 211.5, discount: 0, tax: 32.55, total: 244.05, taxByRate: [{ rate: 10, amount: 8.55 }, { rate: 20, amount: 24 }] });
    const d = invoiceTotals(lines, 10);
    expect(d.discount).toBe(21.15);
    expect(d.tax).toBe(29.3); // 0.9 × (24 + 8.55)
    expect(d.total).toBe(219.65);
  });
});

describe("InvoiceView", () => {
  it("is a named document with a captioned table and totals", async () => {
    const { container } = render(
      <InvoiceView number="INV-0042" status="overdue" issued={new Date(2026, 10, 1)} due={new Date(2026, 10, 15)} from={{ name: "Lemon Stickers", lines: ["Yerevan"] }} to={{ name: "Café Lavash" }} lines={lines} locale="en-US" />,
    );
    const doc = screen.getByRole("article", { name: "Invoice INV-0042" });
    expect(within(doc).getByRole("table", { name: "Items on invoice INV-0042" })).toBeInTheDocument();
    expect(within(doc).getByText("Overdue")).toBeInTheDocument();
    expect(within(doc).getByText("$244.05")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("LineItemsEditor", () => {
  it("edits, adds (focusing the new line) and removes with announcements", async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const [ls, setLs] = useState<InvoiceLine[]>(lines.slice(0, 1));
      return (
        <>
          <LineItemsEditor lines={ls} onLinesChange={setLs} locale="en-US" presets={[{ description: "Rush fee", quantity: 1, unitPrice: 15, taxRate: 20 }]} />
          <div data-testid="total">{invoiceTotals(ls).total}</div>
        </>
      );
    };
    const { container } = render(<Harness />);
    const qty = screen.getByRole("textbox", { name: "Line 1 quantity" });
    await user.clear(qty);
    await user.type(qty, "2");
    expect(screen.getByTestId("total")).toHaveTextContent("96"); // 2 × 40 × 1.2
    await user.click(screen.getByRole("button", { name: "+ Add a line" }));
    expect(screen.getByRole("textbox", { name: "Line 2 description" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "+ Rush fee" }));
    expect(screen.getByRole("status")).toHaveTextContent("Added Rush fee");
    await user.click(screen.getByRole("button", { name: "Remove Rush fee" }));
    expect(screen.getByRole("status")).toHaveTextContent("Removed Rush fee");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    await expectNoA11yViolations(container);
  });
});
