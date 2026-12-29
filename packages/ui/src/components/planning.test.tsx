import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BudgetSplit, FindReplace, MeetingPlanner, PhotoPins, UnitInput, bestMeetingHour, findMatches, hourComfort, midnightIn, rebalance } from "./planning";

describe("MeetingPlanner", () => {
  const people = [{ id: "a", name: "Aino", zone: "Europe/Helsinki" }, { id: "k", name: "Ken", zone: "Asia/Tokyo" }];
  it("finds midnight, also on the days the clocks change", () => {
    expect(midnightIn("2026-05-12", "Asia/Tokyo").toISOString()).toBe("2026-05-11T15:00:00.000Z");
    expect(midnightIn("2026-03-29", "Europe/Helsinki").toISOString()).toBe("2026-03-28T22:00:00.000Z");
    expect(midnightIn("2026-03-30", "Europe/Helsinki").toISOString()).toBe("2026-03-29T21:00:00.000Z");
    expect(midnightIn("2026-05-12", "Asia/Kolkata").toISOString()).toBe("2026-05-11T18:30:00.000Z");
  });
  it("picks a time when nobody sleeps", () => {
    const best = bestMeetingHour("2026-05-12", people);
    expect(people.every((p) => hourComfort(best, p.zone) > 0)).toBe(true);
  });
  it("moves with the keys and says everyone's time", async () => {
    const change = vi.fn();
    const { container } = render(<MeetingPlanner people={people} day="2026-05-12" locale="en" onValueChange={change} />);
    const s = screen.getByRole("slider", { name: "Meeting time" });
    fireEvent.keyDown(s, { key: "Home" });
    expect(change.mock.lastCall![0].toISOString()).toBe("2026-05-11T21:00:00.000Z");
    expect(s.getAttribute("aria-valuetext")).toMatch(/Aino Tue.*12:00.AM, asleep\. Ken Tue.*6:00.AM, asleep/);
    await expectNoA11yViolations(container);
  });
});

describe("BudgetSplit", () => {
  it("always adds up", () => {
    const sum = (v: Record<string, number>) => Object.values(v).reduce((a, b) => a + b, 0);
    let v: Record<string, number> = { a: 34, b: 33, c: 33 };
    for (const [id, n] of [["a", 100], ["b", 7], ["c", 51], ["a", 0]] as const) { v = rebalance(v, id, n); expect(sum(v)).toBe(100); expect(v[id]).toBe(n); }
    expect(rebalance({ a: 50, b: 30, c: 20 }, "a", 90, ["b"])).toEqual({ a: 70, b: 30, c: 0 });
    expect(rebalance({ a: 50, b: 50 }, "a", 10, ["b"])).toEqual({ a: 50, b: 50 });
  });
  it("locks a share", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<BudgetSplit parts={[{ id: "a", label: "Rent" }, { id: "b", label: "Food" }, { id: "c", label: "Fun" }]} onValueChange={change} />);
    await user.click(screen.getByRole("button", { name: "Lock Food" }));
    screen.getByRole("slider", { name: "Rent" }).focus();
    await user.keyboard("{Home}");
    expect(change).toHaveBeenLastCalledWith({ a: 0, b: 34, c: 66 });
    await expectNoA11yViolations(container);
  });
});

describe("PhotoPins", () => {
  it("adds a note without a mouse and keeps it when saving fails", async () => {
    const user = userEvent.setup(), add = vi.fn().mockResolvedValueOnce("Offline.").mockResolvedValue(undefined), done = vi.fn();
    const { container } = render(<PhotoPins pins={[{ id: "1", x: 10, y: 10, text: "Too dark" }]} onAdd={add} onDoneChange={done}><img alt="A room" src="a.jpg" /></PhotoPins>);
    await user.click(screen.getByRole("checkbox", { name: "Mark note 1 as done" }));
    expect(done).toHaveBeenCalledWith("1", true);
    await user.click(screen.getByRole("button", { name: "Add a note" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Your note" })).toHaveFocus());
    screen.getByRole("button", { name: /New note/ }).focus();
    await user.keyboard("{ArrowRight}{ArrowUp}");
    await user.click(screen.getByRole("button", { name: "Pin it" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Write a few words");
    await user.type(screen.getByRole("textbox", { name: "Your note" }), "Move this");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Pin it" }));
    expect(await screen.findByText("Offline.")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("Move this");
    await user.click(screen.getByRole("button", { name: "Pin it" }));
    expect(add).toHaveBeenLastCalledWith({ x: 52, y: 48, text: "Move this" });
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("FindReplace", () => {
  it("finds as asked", () => {
    expect(findMatches("Cat cat concat", "cat")).toHaveLength(3);
    expect(findMatches("Cat cat concat", "cat", { matchCase: true })).toHaveLength(2);
    expect(findMatches("Cat cat concat", "cat", { wholeWord: true })).toHaveLength(2);
    expect(findMatches("a.b a.b axb", "a.b")).toHaveLength(2);
    expect(findMatches("éa a", "a", { wholeWord: true })).toEqual([[3, 4]]);
    expect(findMatches("abc", "")).toEqual([]);
  });
  it("replaces one without looping over itself, then the rest", async () => {
    const user = userEvent.setup();
    const Demo = () => { const [t, setT] = useState("tea and tea and tea"); return <><FindReplace value={t} onValueChange={setT} defaultQuery="tea" /><output>{t}</output></>; };
    const { container } = render(<Demo />);
    await user.type(screen.getByRole("textbox", { name: "Replace with" }), "green tea");
    await user.click(screen.getByRole("button", { name: "Replace" }));
    await user.click(screen.getByRole("button", { name: "Replace" }));
    expect(container.querySelector("output")).toHaveTextContent("green tea and green tea and tea");
    await user.clear(screen.getByRole("textbox", { name: "Replace with" }));
    await user.click(screen.getByRole("button", { name: "Replace all" }));
    expect(container.querySelector("output")).toHaveTextContent("green and green and");
    expect(screen.getAllByRole("status")[0]).toHaveTextContent("3 replaced. No matches");
    await expectNoA11yViolations(container);
  });
});

describe("UnitInput", () => {
  it("converts what you see and never what you saved", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<UnitInput label="Weight" defaultValue={2} onValueChange={change} units={[{ id: "kg", label: "kg", size: 1 }, { id: "lb", label: "lb", size: 0.45359237 }]} />);
    const box = screen.getByRole("textbox", { name: "Weight" }), unit = screen.getByRole("combobox", { name: "Unit for Weight" });
    await user.selectOptions(unit, "lb");
    expect(box).toHaveValue("4.41");
    await user.selectOptions(unit, "kg");
    expect(box).toHaveValue("2");
    expect(change).not.toHaveBeenCalled();
    await user.clear(box);
    expect(change).toHaveBeenLastCalledWith(null);
    await user.type(box, "1,5");
    expect(change).toHaveBeenLastCalledWith(1.5);
    await expectNoA11yViolations(container);
  });
});
