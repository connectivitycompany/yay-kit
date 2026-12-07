import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { DonutChart, FunnelChart, Gauge, RadialRings, SankeyChart, Sparkline } from "./charts";

describe("more charts", () => {
  it("DonutChart: named image, legend with shares, data table, Other folding", async () => {
    const { container } = render(
      <DonutChart
        title="Spending"
        locale="en-US"
        data={[{ label: "Rent", value: 50 }, { label: "Food", value: 20 }, { label: "Fun", value: 10 }, { label: "Travel", value: 10 }, { label: "Books", value: 6 }, { label: "Gifts", value: 4 }]}
      />,
    );
    expect(screen.getByRole("img", { name: /Spending\. Rent 50%/ })).toBeInTheDocument();
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(within(legend).getByText("Other")).toBeInTheDocument(); // 6 slices → 4 + Other
    expect(within(legend).getAllByText("10%")).toHaveLength(3); // Fun, Travel, Other (6 + 4)
    expect(screen.getByRole("table", { name: "Spending — data", hidden: true })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("arrow keys read each item aloud", async () => {
    const user = userEvent.setup();
    render(<RadialRings title="Goals" locale="en-US" rings={[{ label: "Move", value: 300, max: 400 }, { label: "Sleep", value: 6, max: 8 }]} />);
    screen.getByRole("img", { name: /Goals/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Move300 / 40075%");
    await user.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("Sleep");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("Gauge is a meter that says its zone in words", async () => {
    const { container } = render(<Gauge title="Health score" value={72} zones={[50, 80]} locale="en-US" />);
    const m = screen.getByRole("meter", { name: "Health score" });
    expect(m).toHaveAttribute("aria-valuenow", "72");
    expect(m).toHaveAttribute("aria-valuetext", "72 — Okay");
    await expectNoA11yViolations(container);
  });

  it("FunnelChart shows step-to-step drop-off", () => {
    render(<FunnelChart title="Sign-ups" locale="en-US" steps={[{ label: "Visits", value: 1000 }, { label: "Sign-ups", value: 250 }, { label: "Paid", value: 50 }]} />);
    expect(screen.getByText("↓ 25% continue")).toBeInTheDocument();
    expect(screen.getByText("↓ 20% continue")).toBeInTheDocument();
    const table = screen.getByRole("table", { hidden: true });
    expect(within(table).getAllByRole("row", { hidden: true })).toHaveLength(4);
  });

  it("SankeyChart lays out nodes and steps through flows", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SankeyChart
        title="Cash flow"
        locale="en-US"
        links={[{ source: "Salary", target: "Budget", value: 4000 }, { source: "Shop", target: "Budget", value: 1000 }, { source: "Budget", target: "Rent", value: 2000 }, { source: "Budget", target: "Savings", value: 3000 }]}
      />,
    );
    expect(container.querySelectorAll("svg rect")).toHaveLength(5); // 5 nodes
    expect([...container.querySelectorAll("svg text")].map((t) => t.textContent)).toContain("Budget 5,000");
    screen.getByRole("img", { name: /Cash flow/ }).focus();
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Budget → Rent2,000");
  });

  it("Sparkline speaks a one-line summary", () => {
    render(<Sparkline label="Orders" values={[12, 18, 15, 30]} locale="en-US" />);
    expect(screen.getByRole("img", { name: "Orders: from 12 to 30, up 150%." })).toBeInTheDocument();
  });
});
