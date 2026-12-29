import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { project, worldDots } from "../lib/world";
import { RadarChart, ScatterChart, Treemap, WorldMap } from "./charts-more";

describe("scatter, radar, treemap and world map", () => {
  it("ScatterChart reads points from left to right and survives one point or none", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<ScatterChart title="Price and rating" locale="en-US" trend xLabel="Price" yLabel="Rating" sizeLabel="Sold" series={[{ label: "Mugs", points: [{ label: "Tall", x: 30, y: 4, size: 10 }, { label: "Small", x: 12, y: 4.6, size: 40 }] }, { label: "Bowls", points: [{ label: "Wide", x: 20, y: 3.9 }] }]} />);
    await expectNoA11yViolations(container);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Small12 · 4.6Sold: 40");
    for (const points of [[], [{ label: "One", x: 5, y: 5 }]]) {
      rerender(<ScatterChart title="Few" xLabel="x" yLabel="y" trend series={[{ label: "A", points }]} />);
      expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
    }
  });

  it("RadarChart names every score", async () => {
    const user = userEvent.setup();
    const { container } = render(<RadarChart title="Skills" max={10} axes={["Speed", "Care", "Taste"]} series={[{ label: "Ada", values: [8, 6, 9] }, { label: "Tom", values: [5, 9, 7] }]} />);
    await expectNoA11yViolations(container);
    expect(screen.getByRole("img", { name: /Ada: Speed 8, Care 6, Taste 9\. Tom: Speed 5/ })).toBeInTheDocument();
    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("TasteAda 9Tom 7");
  });

  it("Treemap fills the box and leaves out empty parts", async () => {
    const { container } = render(<Treemap title="Budget" locale="en-US" height={300} items={[{ label: "Rent", value: 50, group: "Home" }, { label: "Food", value: 30, group: "Life" }, { label: "Power", value: 20, group: "Home" }, { label: "Nothing", value: 0, group: "Life" }]} />);
    await expectNoA11yViolations(container);
    const tiles = [...container.querySelectorAll("g[transform] > rect:first-of-type")];
    expect(tiles).toHaveLength(3);
    const area = tiles.reduce((n, t) => n + (Number(t.getAttribute("width")) + 3) * (Number(t.getAttribute("height")) + 3), 0);
    expect(area).toBeCloseTo(560 * 300, 0);
  });

  it("WorldMap knows the countries and puts places where they are", async () => {
    const user = userEvent.setup();
    const { container } = render(<WorldMap title="Orders" locale="en-US" values={{ US: 900, NL: 120, JP: 60 }} markers={[{ lat: 51.9, lng: 4.5, label: "Rotterdam" }]} />);
    await expectNoA11yViolations(container);
    expect(screen.getByRole("img", { name: "Orders. United States 900, Netherlands 120, Japan 60. Marked: Rotterdam." })).toBeInTheDocument();
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Netherlands120");
    expect(worldDots().size).toBeGreaterThan(220);
    // Sydney is next to Australian dots, and Reykjavik next to Icelandic ones
    for (const [code, lat, lng] of [["AU", -33.9, 151.2], ["IS", 64.1, -21.9]] as const) {
      const [x, y] = project(lat, lng);
      expect(Math.min(...worldDots().get(code)!.map(([dx, dy]) => Math.hypot(dx - x, dy - y)))).toBeLessThan(10);
    }
  });
});
