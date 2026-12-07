import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { LogViewer, OrderTicket } from "./ops";

const t = (s: number) => new Date(2026, 11, 7, 10, 0, s);

describe("LogViewer", () => {
  it("filters by level, searches and opens details", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <LogViewer
        title="API logs"
        live
        locale="en-GB"
        onPausedChange={() => {}}
        lines={[
          { id: "1", at: t(1), level: "info", source: "GET /orders", message: "200 in 42ms" },
          { id: "2", at: t(2), level: "error", source: "POST /pay", message: "Card declined", meta: { code: "card_declined" } },
          { id: "3", at: t(3), level: "debug", message: "cache hit" },
        ]}
      />,
    );
    expect(screen.getByRole("log", { name: "API logs lines" })).toBeInTheDocument();
    expect(screen.queryByText("cache hit")).toBeNull(); // debug hidden by default
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3 lines · 1 errors");
    await user.click(screen.getByRole("button", { name: /Card declined/ }));
    expect(screen.getByText(/card_declined/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Info" }));
    expect(screen.queryByText("200 in 42ms")).toBeNull();
    await user.type(screen.getByRole("searchbox", { name: "Search logs" }), "nothing");
    expect(screen.getByText("No lines match.")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("OrderTicket", () => {
  it("turns late, crosses off items and bumps", async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    const bump = vi.fn();
    const { container } = render(
      <OrderTicket number="42" where="Dine in · Table 7" placed={new Date(2026, 11, 7, 10, 0)} now={new Date(2026, 11, 7, 10, 17)} items={[{ qty: 2, name: "Flat white", mods: ["Oat milk"] }, { qty: 1, name: "Croissant", done: true }]} onToggleItem={toggle} onBump={bump} />,
    );
    expect(screen.getByRole("article", { name: "Order 42, Dine in · Table 7, 17 minutes, late" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Flat white/ }));
    expect(toggle).toHaveBeenCalledWith(0);
    await user.click(screen.getByRole("button", { name: "Bump (1/2 done)" }));
    expect(bump).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});
