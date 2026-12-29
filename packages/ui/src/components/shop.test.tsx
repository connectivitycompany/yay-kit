import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { DeliveryCutoff, PriceRange, ReturnPicker, TipPicker, VariantPicker, nextDelivery } from "./shop";

describe("VariantPicker", () => {
  const options = [{ id: "size", label: "Size", values: [{ id: "s", label: "S" }, { id: "m", label: "M" }] }, { id: "color", label: "Colour", values: [{ id: "red", label: "Red", color: "#c00" }, { id: "blue", label: "Blue", color: "#00c" }] }];
  const variants = [{ id: "1", options: { size: "s", color: "red" }, stock: 2 }, { id: "2", options: { size: "m", color: "red" }, stock: 0 }, { id: "3", options: { size: "m", color: "blue" } }];
  it("starts empty, crosses off what's gone and hands back the variant", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<VariantPicker options={options} variants={variants} onValueChange={change} />);
    expect(screen.getAllByRole("radio").some((r) => (r as HTMLInputElement).checked)).toBe(false);
    await user.click(screen.getByRole("radio", { name: "S" }));
    expect(change).toHaveBeenLastCalledWith({ size: "s" }, undefined);
    expect(screen.getByRole("status")).toHaveTextContent("Choose colour");
    await user.click(screen.getByRole("radio", { name: "Red" }));
    expect(change.mock.lastCall![1]).toBe(variants[0]);
    expect(screen.getByRole("status")).toHaveTextContent("Only 2 left");
    await user.click(screen.getByRole("radio", { name: "M, sold out" }));
    expect(screen.getByRole("status")).toHaveTextContent("Sold out");
    await expectNoA11yViolations(container);
  });
});

describe("PriceRange", () => {
  it("counts, clamps and ignores nonsense", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<PriceRange prices={[5, 10, 20, 100]} onValueChange={change} />);
    expect(screen.getByRole("status")).toHaveTextContent("4 things");
    const to = () => screen.getByRole("spinbutton", { name: "To" });
    await user.clear(to());
    await user.type(to(), "20{Enter}");
    expect(change).toHaveBeenLastCalledWith([5, 20]);
    expect(screen.getByRole("status")).toHaveTextContent("3 things");
    await user.clear(to());
    await user.tab();
    expect(to()).toHaveValue(20);
    await expectNoA11yViolations(container);
  });
  it("copes with no prices", () => { render(<PriceRange prices={[]} />); expect(screen.getByRole("status")).toHaveTextContent("0 things"); });
});

describe("TipPicker", () => {
  it("chooses nothing for you and rounds to the cent", async () => {
    const user = userEvent.setup(), tip = vi.fn();
    const { container } = render(<TipPicker amount={33.33} locale="en" onTipChange={tip} />);
    expect(screen.getAllByRole("radio").some((r) => (r as HTMLInputElement).checked)).toBe(false);
    await user.click(screen.getByRole("radio", { name: /15%/ }));
    expect(tip).toHaveBeenLastCalledWith(5);
    await user.click(screen.getByRole("radio", { name: "Other" }));
    await user.type(screen.getByRole("textbox", { name: "Tip amount" }), "2,50");
    expect(tip).toHaveBeenLastCalledWith(2.5);
    expect(screen.getByRole("status")).toHaveTextContent("€35.83");
    await expectNoA11yViolations(container);
  });
});

describe("ReturnPicker", () => {
  it("wants a reason, adds up the refund and sends clean lines", async () => {
    const user = userEvent.setup(), send = vi.fn().mockResolvedValueOnce("Offline.").mockResolvedValue(undefined);
    const { container } = render(<ReturnPicker locale="en" onReturn={send} reasons={[{ id: "small", label: "Too small" }]} items={[{ id: "a", name: "Socks", price: 6, quantity: 3 }, { id: "b", name: "Hat", price: 20, blocked: "Final sale" }]} />);
    expect(screen.getByRole("checkbox", { name: /Hat/ })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Start the return" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Pick at least one thing.");
    await user.click(screen.getByRole("checkbox", { name: /Socks/ }));
    await user.selectOptions(screen.getByRole("combobox", { name: "How many of Socks" }), "2");
    expect(screen.getByRole("status")).toHaveTextContent("€12.00");
    await user.click(screen.getByRole("button", { name: "Start the return" }));
    const why = screen.getByRole("combobox", { name: "Why Socks is coming back" });
    expect(why).toHaveFocus();
    await user.selectOptions(why, "Too small");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Start the return" }));
    expect(await screen.findByText("Offline.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start the return" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("on its way"));
    expect(send).toHaveBeenLastCalledWith([{ id: "a", quantity: 2, reason: "small" }]);
  });
});

describe("DeliveryCutoff", () => {
  const rules = { cutoff: "16:00", days: 1 };
  const day = (d?: Date) => d && [d.getMonth() + 1, d.getDate()];
  it("knows cutoffs, weekends and days off", () => {
    expect(day(nextDelivery(new Date(2026, 4, 5, 15), rules)?.arrives)).toEqual([5, 6]); // a Tuesday
    expect(day(nextDelivery(new Date(2026, 4, 5, 16), rules)?.arrives)).toEqual([5, 7]);
    expect(day(nextDelivery(new Date(2026, 4, 8, 17), rules)?.arrives)).toEqual([5, 12]); // Friday evening
    expect(day(nextDelivery(new Date(2026, 4, 5, 15), { ...rules, closed: ["2026-05-06"] })?.arrives)).toEqual([5, 7]);
    expect(nextDelivery(new Date(), { ...rules, workdays: [] })).toBeNull();
  });
  it("says it in a sentence", () => {
    const { container } = render(<DeliveryCutoff {...rules} locale="en" now={new Date(2026, 4, 5, 13, 46)} />);
    expect(container).toHaveTextContent("Order within 2 hr 14 min to get it Wednesday, May 6");
  });
});

