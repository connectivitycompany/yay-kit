import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ItemOptions, OrderTracker, missingGroups, optionsTotal, type OptionGroup } from "./commerce";

const groups: OptionGroup[] = [
  { id: "size", label: "Size", type: "one", required: true, choices: [{ id: "s", label: "Small" }, { id: "l", label: "Large", price: 1.5 }] },
  { id: "extra", label: "Extras", type: "many", max: 2, choices: [{ id: "oat", label: "Oat milk", price: 0.6 }, { id: "shot", label: "Extra shot", price: 0.9 }, { id: "syrup", label: "Vanilla", price: 0.5 }, { id: "honey", label: "Honey", soldOut: true }] },
];

describe("ItemOptions", () => {
  it("adds up the price, needs required picks and caps extras", async () => {
    expect(optionsTotal(3, groups, { size: ["l"], extra: ["oat", "shot"] }, 2)).toEqual({ unitPrice: 6, total: 12 });
    expect(missingGroups(groups, {}).map((g) => g.id)).toEqual(["size"]);

    const user = userEvent.setup();
    const onAdd = vi.fn();
    const { container } = render(<ItemOptions name="Flat white" basePrice={3} groups={groups} locale="en-US" onAdd={onAdd} />);
    await user.click(screen.getByRole("button", { name: /Add 1 · \$3\.00/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose size first.");
    expect(onAdd).not.toHaveBeenCalled();

    await user.click(screen.getByRole("radio", { name: "Large +$1.50" }));
    await user.click(screen.getByRole("checkbox", { name: "Oat milk +$0.60" }));
    await user.click(screen.getByRole("checkbox", { name: "Extra shot +$0.90" }));
    expect(screen.getByRole("checkbox", { name: "Vanilla +$0.50" })).toBeDisabled(); // max 2
    expect(screen.getByRole("checkbox", { name: "Honey Sold out" })).toBeDisabled(); // sold out
    await user.click(screen.getByRole("button", { name: "One more" }));
    await user.click(screen.getByRole("button", { name: /Add 2 · \$12\.00/ }));
    expect(onAdd).toHaveBeenCalledWith({ quantity: 2, selections: { size: ["l"], extra: ["oat", "shot"] }, note: undefined, unitPrice: 6, total: 12 });
    await expectNoA11yViolations(container);
  });
});

describe("OrderTracker", () => {
  const steps = [{ id: "r", label: "Received" }, { id: "p", label: "Preparing" }, { id: "s", label: "Served" }];
  it("marks the current step and announces it", async () => {
    const { container, rerender } = render(<OrderTracker steps={steps} current={1} headline="About 8 minutes" />);
    expect(screen.getByRole("region", { name: "Order status" })).toBeInTheDocument();
    expect(screen.getByText("Preparing").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("(done)")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Now: Preparing");
    await expectNoA11yViolations(container);
    rerender(<OrderTracker steps={steps} current={2} status="done" />);
    expect(screen.getByRole("status")).toHaveTextContent("Served");
    rerender(<OrderTracker steps={steps} current={1} status="cancelled" />);
    expect(screen.getByRole("status")).toHaveTextContent("Cancelled at: Preparing");
  });
});
