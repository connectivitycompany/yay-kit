import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BoxPlot, BulletChart, CandlestickChart, Chart, ChordChart, ClockChart, CohortChart, DumbbellChart, ForecastChart, HeatGrid, Histogram, LineChart, LiveChart, MiniCharts, OpinionChart, RankChart, SunburstChart, WaterfallChart } from "../index";
import { axisTexts } from "./charts";

const focus = async (keys: string) => {
  const user = userEvent.setup();
  screen.getByRole("img").focus();
  await user.keyboard(keys);
  return screen.getAllByRole("status")[0]!;
};
const rowsOf = () => within(screen.getByRole("table", { hidden: true })).getAllByRole("row", { hidden: true }).map((r) => [...r.children].map((c) => c.textContent).join("|"));
const en = { locale: "en-US", title: "T" };

afterEach(() => void vi.useRealTimers());

describe("the newer charts", () => {
  const full: Record<string, ReactElement> = {
    WaterfallChart: <WaterfallChart {...en} steps={[{ label: "Start", value: 100, total: true }, { label: "Sales", value: 50 }, { label: "Rent", value: -170 }, { label: "End", total: true }]} />,
    CandlestickChart: <CandlestickChart {...en} data={[{ date: "2026-12-01", open: 10, high: 15, low: 8, close: 12, volume: 5 }, { date: "2026-12-02", open: 12, high: 13, low: 9, close: 9 }]} />,
    ForecastChart: <ForecastChart {...en} data={[{ label: "Jan", value: 10 }, { label: "Feb", value: 12 }, { label: "Mar", forecast: 15, low: 12, high: 19 }]} />,
    Histogram: <Histogram {...en} values={[1, 2, 2, 3, 9]} />,
    BoxPlot: <BoxPlot {...en} groups={[{ label: "A", values: [1, 2, 3, 4, 5, 6, 7, 40] }]} />,
    DumbbellChart: <DumbbellChart {...en} data={[{ label: "A", from: 10, to: 4 }]} />,
    RankChart: <RankChart {...en} periods={["Q1", "Q2"]} series={[{ label: "Ada", values: [5, 9] }, { label: "Tom", values: [8, 7] }, { label: "Lin", values: [null, 8] }]} />,
    BulletChart: <BulletChart {...en} rows={[{ label: "Sales", value: 80, target: 90, steps: [40, 70] }, { label: "Stars", value: 5, target: 4 }]} />,
    OpinionChart: <OpinionChart {...en} scale={["No", "Meh", "Yes"]} rows={[{ label: "Fast?", counts: [2, 2, 6] }]} />,
    MiniCharts: <MiniCharts {...en} labels={["Jan", "Feb"]} data={[{ label: "A", values: [1, 2] }, { label: "B", values: [4, 3] }]} />,
    LineChart: <LineChart {...en} labels={["Jan", "Feb", "Mar"]} series={[{ label: "Now", values: [1, null, 3] }, { label: "Before", values: [2, 2, 4], dashed: true }]} />,
    HeatGrid: <HeatGrid {...en} rows={["Mon", "Tue"]} columns={["9", "10", "11"]} values={[[1, null, 3], [4, 5, 6]]} />,
    CohortChart: <CohortChart {...en} cohorts={[{ label: "May", people: [100, 50, 20] }, { label: "June", people: [300, 90] }]} />,
    SunburstChart: <SunburstChart {...en} items={[{ label: "Rent", value: 20 }, { label: "Food", children: [{ label: "Bread", value: 10 }, { label: "Fruit", value: 30 }] }]} />,
    ChordChart: <ChordChart {...en} links={[{ from: "A", to: "B", value: 3 }, { from: "B", to: "A", value: 1 }, { from: "B", to: "C", value: 2 }]} />,
    ClockChart: <ClockChart {...en} hours={Array.from({ length: 24 }, (_, h) => (h === 18 ? 90 : h))} />,
    LiveChart: <LiveChart {...en} value={5} history={[1, 2, 3]} />,
  };
  it.each(Object.entries(full))("%s is accessible and has a name, a table and arrow keys", async (_, chart) => {
    const { container } = render(chart);
    await expectNoA11yViolations(container);
    expect(screen.getByRole("img", { name: /^T/ })).toBeInTheDocument();
    expect(rowsOf().length).toBeGreaterThan(1);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    const seen = () => container.innerHTML.replaceAll(' style=""', "");
    const before = seen();
    await focus("{ArrowRight}");
    expect(seen()).not.toBe(before);
    await focus("{Escape}");
    expect(seen()).toBe(before);
  });

  it.each<[string, ReactElement]>([
    ["WaterfallChart", <WaterfallChart {...en} steps={[]} />],
    ["CandlestickChart", <CandlestickChart {...en} data={[]} />],
    ["CandlestickChart, one flat day", <CandlestickChart {...en} data={[{ date: "2026-12-01", open: 5, high: 5, low: 5, close: 5 }]} />],
    ["ForecastChart", <ForecastChart {...en} data={[]} />],
    ["ForecastChart, nothing known", <ForecastChart {...en} data={[{ label: "Jan", forecast: 3 }]} />],
    ["Histogram", <Histogram {...en} values={[]} />],
    ["Histogram, all the same", <Histogram {...en} values={[4, 4, 4]} />],
    ["BoxPlot", <BoxPlot {...en} groups={[{ label: "A", values: [] }, { label: "B", values: [3] }]} />],
    ["DumbbellChart", <DumbbellChart {...en} data={[]} />],
    ["RankChart", <RankChart {...en} periods={[]} series={[]} />],
    ["BulletChart", <BulletChart {...en} rows={[{ label: "A", value: 0, target: 0 }]} />],
    ["OpinionChart", <OpinionChart {...en} scale={["No", "Yes"]} rows={[{ label: "Q", counts: [0, 0] }]} />],
    ["MiniCharts", <MiniCharts {...en} labels={[]} data={[{ label: "A", values: [] }]} />],
    ["LineChart", <LineChart {...en} labels={[]} series={[]} />],
    ["LineChart", <LineChart {...en} labels={["Jan"]} series={[{ label: "Now", values: [5] }, { label: "None", values: [null] }]} />],
    ["HeatGrid", <HeatGrid {...en} rows={[]} columns={[]} values={[]} />],
    ["CohortChart", <CohortChart {...en} cohorts={[]} />],
    ["SunburstChart", <SunburstChart {...en} items={[]} />],
    ["ChordChart", <ChordChart {...en} links={[]} />],
    ["ClockChart", <ClockChart {...en} hours={[]} />],
  ])("%s survives having nothing to draw", (_, chart) => {
    const { container } = render(chart);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
  });

  it("WaterfallChart adds up, below zero too", () => {
    render(full.WaterfallChart!);
    expect(rowsOf()).toEqual(["Step|Change|Result", "Start|–|100", "Sales|50|150", "Rent|-170|-20", "End|–|-20"]);
  });

  it("CandlestickChart keeps a plain day on its own date", async () => {
    render(full.CandlestickChart!);
    expect(await focus("{ArrowRight}")).toHaveTextContent("Dec 112 +20%8 – 15 · 5");
  });

  it("Histogram counts every number once, the last edge included", () => {
    render(<Histogram {...en} bars={5} values={[0, 1, 2, 2, 9, 10]} />);
    expect(rowsOf()).toEqual(["From – to|Count", "0 – 2|2", "2 – 4|2", "4 – 6|0", "6 – 8|0", "8 – 10|2"]);
  });

  it("BoxPlot finds the middle and the odd one out", () => {
    const { container } = render(full.BoxPlot!);
    expect(rowsOf()[1]).toBe("A|1|2.75 – 6.25|4.5|40");
    expect(container.querySelectorAll("svg circle")).toHaveLength(1);
  });

  it("RankChart ranks each period, with gaps", async () => {
    render(full.RankChart!);
    expect(rowsOf()).toEqual(["Name|Q1|Q2", "Ada|2 (5)|1 (9)", "Lin|–|2 (8)", "Tom|1 (8)|3 (7)"]);
    expect(await focus("{ArrowRight}")).toHaveTextContent("Ada2 → 1");
  });

  it("CohortChart averages only the groups that got that far", () => {
    render(full.CohortChart!);
    expect(rowsOf()).toEqual(["|Start|Week 1|Week 2", "Average|100%|35%|20%", "May|100%|50%|20%", "June|100%|30%|–"]);
  });

  it("HeatGrid arrows go in four directions and step over gaps", async () => {
    render(full.HeatGrid!);
    expect(await focus("{ArrowRight}{ArrowRight}")).toHaveTextContent("Mon, 113");
    expect(await focus("{ArrowRight}{ArrowDown}{ArrowRight}")).toHaveTextContent(/Tue/);
  });

  it("SunburstChart adds up what's inside", () => {
    render(full.SunburstChart!);
    expect(rowsOf()).toEqual(["Part|Value|Share", "Food|40|66.7%", "Food › Fruit|30|50%", "Food › Bread|10|16.7%", "Rent|20|33.3%"]);
  });

  it("LiveChart takes a point per tick, warns above the limit and pauses", () => {
    vi.useFakeTimers();
    const { rerender } = render(<LiveChart {...en} value={5} limit={8} every={1000} />);
    rerender(<LiveChart {...en} value={9} limit={8} every={1000} />);
    expect(screen.queryByText("Above the limit")).toBeNull();
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByText("Above the limit")).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Pause" }).click());
    const before = rowsOf().length;
    act(() => void vi.advanceTimersByTime(5000));
    expect(rowsOf()).toHaveLength(before);
    expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();
  });

  it("Chart draws bars below zero", () => {
    const { container } = render(<Chart {...en} xKey="m" data={[{ m: "Jan", v: 20 }, { m: "Feb", v: -10 }]} series={[{ key: "v", label: "Profit" }]} />);
    expect(container.querySelectorAll("svg path[d^='M']")).toHaveLength(2);
    expect(screen.getByText("-10", { selector: "text" })).toBeInTheDocument();
  });

  it("HeatGrid arrows start at the first square with a number", () => {
    const { container } = render(<HeatGrid {...en} rows={["Mon", "Tue"]} columns={["9:00", "10:00"]} values={[[null, null], [null, 7]]} />);
    act(() => container.querySelector<HTMLElement>("[role=img]")!.focus());
    act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
    expect(container.textContent).toContain("Tue, 10:00");
  });

  it("LineChart leaves a gap at a missing number, and smooth lines never overshoot", () => {
    const { container, rerender } = render(<LineChart {...en} labels={["a", "b", "c", "d", "e"]} series={[{ label: "Now", values: [1, 2, null, 4, 5] }]} />);
    expect(container.querySelectorAll("svg path[stroke]")).toHaveLength(2);
    rerender(<LineChart {...en} curve="smooth" labels={["a", "b", "c", "d"]} series={[{ label: "Now", values: [0, 10, 10, 0] }]} />);
    const numbers = container.querySelector("svg path[stroke]")!.getAttribute("d")!.match(/-?[\d.]+/g)!.map(Number), ys = numbers.filter((_, i) => i % 2);
    expect(Math.min(...ys)).toBeCloseTo(ys[3]!);
  });

  it("numbers beside the grid never look the same twice", () => {
    expect(axisTexts([1180, 1200, 1220, 1240], "en")).toEqual(["1,180", "1,200", "1,220", "1,240"]);
    expect(axisTexts([0, 12500, 25000], "en")).toEqual(["0", "12.5K", "25K"]);
    expect(axisTexts([100000, 100001, 100002], "en")).toEqual(["100,000", "100,001", "100,002"]);
    expect(axisTexts([0, 0.5, 1], "en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })).toEqual(["€0", "€0.5", "€1"]);
  });
});
