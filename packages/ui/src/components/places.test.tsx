import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { AmountInput, PinMap, TrackList, TransactionList } from "./places";

describe("PinMap", () => {
  it("names pins and selects them", async () => {
    const onSelect = vi.fn();
    const { container } = render(
      <PinMap label="Stays" selected="a" onSelect={onSelect} route={[{ x: 10, y: 10 }, { x: 50, y: 50 }]} routeProgress={0.5} pins={[{ id: "a", x: 20, y: 30, label: "€120", name: "Loft, €120 a night" }, { id: "b", x: 60, y: 40, label: "€90", name: "Studio, €90 a night" }]} />,
    );
    expect(screen.getByRole("group", { name: "Stays" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Loft, €120 a night" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Studio, €90 a night" }));
    expect(onSelect).toHaveBeenCalledWith("b");
    await expectNoA11yViolations(container);
  });
});

describe("TrackList", () => {
  it("plays and marks the current track", async () => {
    const onPlay = vi.fn();
    const { container } = render(<TrackList label="Mix" current="1" playing onPlay={onPlay} tracks={[{ id: "1", title: "Golden Hour", artist: "Sofia", duration: 201 }, { id: "2", title: "Ararat", artist: "Leo", duration: 3725, explicit: true }]} />);
    expect(screen.getByRole("button", { name: "Pause Golden Hour by Sofia, 3 minutes 21 seconds" })).toBeInTheDocument();
    expect(screen.getByText("1:02:05")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Play Ararat by Leo, 1 hours 2 minutes, explicit/ }));
    expect(onPlay).toHaveBeenCalledWith("2");
    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "true");
    await expectNoA11yViolations(container);
  });
});

describe("TransactionList", () => {
  it("groups by day and says spent / received", async () => {
    const now = new Date(2026, 11, 7, 18);
    const { container } = render(
      <TransactionList locale="en-GB" now={now} dayTotals onSelect={() => {}} transactions={[
        { id: "1", at: new Date(2026, 11, 7, 9), merchant: "Lemon Café", amount: -4.2, category: "Coffee" },
        { id: "2", at: new Date(2026, 11, 6, 9), merchant: "Salary", amount: 2400 },
        { id: "3", at: new Date(2026, 11, 7, 10), merchant: "Taxi", amount: -12, pending: true },
      ]} />,
    );
    expect(screen.getByRole("heading", { name: /Today/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Yesterday/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lemon Café, spent €4.20, Coffee" }).textContent).toContain("−€4.20");
    expect(screen.getByRole("button", { name: "Salary, received €2,400.00" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Taxi, spent €12.00, pending/ })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("AmountInput", () => {
  it("cleans input, fills quick amounts and checks the balance", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [v, setV] = useState<number | null>(null);
      return <><AmountInput label="Send" locale="de-DE" currency="EUR" max={50} quick={[20]} value={v} onValueChange={setV} /><output>{String(v)}</output></>;
    };
    const { container } = render(<Demo />);
    const input = screen.getByLabelText("Send");
    await user.type(input, "12.345");
    expect(input).toHaveValue("12,34");
    expect(container.querySelector("output")).toHaveTextContent("12.34");
    await user.clear(input);
    await user.type(input, "80");
    expect(screen.getByRole("alert")).toHaveTextContent(/more than your 50,00/);
    await user.click(screen.getByRole("button", { name: /^20,00/ }));
    expect(input).toHaveValue("20");
    await expectNoA11yViolations(container);
  });
});

import { Dialog, DialogContent, DialogTitle } from "./dialog";
describe("Dialog without a trigger", () => {
  it("returns focus to whatever opened it", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Row 3</button>
          <Dialog open={open} onOpenChange={setOpen}><DialogContent aria-describedby={undefined}><DialogTitle>Details</DialogTitle></DialogContent></Dialog>
        </>
      );
    };
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: "Row 3" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByRole("button", { name: "Row 3" })).toHaveFocus();
  });
});
