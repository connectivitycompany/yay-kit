import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { DurationInput, OpeningHours, durationText, isOpenAt, parseDuration, type WeekHours } from "./hours";
import { parseTime } from "./time-box";
import { ColumnMapper, ConditionBuilder, guessColumns, matchConditions, type ConditionField } from "./rules";
import { SessionTimeout, ShortcutRecorder, SignedInDevices, UnsavedBar } from "./safety";

const fields: ConditionField[] = [
  { id: "total", label: "Total", type: "number" },
  { id: "country", label: "Country", type: "choice", options: [{ id: "fi", label: "Finland" }, { id: "pt", label: "Portugal" }] },
  { id: "date", label: "Date", type: "date" },
  { id: "note", label: "Note", type: "text" },
];

describe("ConditionBuilder", () => {
  it("matches rows, skipping rules that aren't finished", () => {
    const row = { total: 60, country: "fi", date: "2026-05-02T10:00:00Z", note: "" };
    const rule = (field: string, op: never, value = "") => ({ id: field + op, field, op, value });
    const run = (match: "all" | "any", ...rules: ReturnType<typeof rule>[]) => matchConditions(row, { match, rules }, fields);
    expect(run("all", rule("total", "more" as never, "50"), rule("country", "is" as never, "fi"))).toBe(true);
    expect(run("all", rule("total", "less" as never, "50"), rule("country", "is" as never, "fi"))).toBe(false);
    expect(run("any", rule("total", "less" as never, "50"), rule("country", "is" as never, "fi"))).toBe(true);
    expect(run("all", rule("date", "is" as never, "2026-05-02"), rule("note", "empty" as never))).toBe(true);
    expect(run("all", rule("total", "more" as never))).toBe(true);
    expect(run("all", rule("note", "contains" as never, "x"))).toBe(false);
  });

  it("adds, changes and removes rules, and keeps focus somewhere useful", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<ConditionBuilder fields={fields} onValueChange={change} />);
    await user.click(screen.getByRole("button", { name: "Add a condition" }));
    expect(screen.getByRole("combobox", { name: "Condition 1, field" })).toHaveFocus();
    await user.selectOptions(screen.getByRole("combobox", { name: "Condition 1, comparison" }), "is more than");
    await user.type(screen.getByRole("spinbutton", { name: "Condition 1, value" }), "50");
    expect(change.mock.lastCall![0].rules[0]).toMatchObject({ field: "total", op: "more", value: "50" });
    await user.selectOptions(screen.getByRole("combobox", { name: "Condition 1, field" }), "Country");
    expect(change.mock.lastCall![0].rules[0]).toMatchObject({ field: "country", op: "is", value: "" });
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Remove condition 1" }));
    expect(screen.getByRole("button", { name: "Add a condition" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Condition removed");
  });
});

describe("ColumnMapper", () => {
  const want = [{ id: "name", label: "Name", required: true }, { id: "email", label: "Email", required: true, also: ["e-mail address"] }, { id: "city", label: "City" }];
  it("guesses exact names before close ones", () => {
    expect(guessColumns(["Company name", "Name", "E-Mail Address"], want)).toEqual({ name: 1, email: 2, city: null });
  });
  it("stops on a missing column, then imports clean rows", async () => {
    const user = userEvent.setup(), onImport = vi.fn();
    const { container } = render(<ColumnMapper columns={["Name", "Post", "Town"]} rows={[["Mika ", "mika@example.com", "Turku"]]} fields={want} onImport={onImport} />);
    await user.click(screen.getByRole("button", { name: "Import 1 row" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a column for Email.");
    expect(screen.getByRole("combobox", { name: "Column for Email" })).toHaveFocus();
    await user.selectOptions(screen.getByRole("combobox", { name: "Column for Email" }), "Post");
    expect(screen.getByText("Not used: Town")).toBeInTheDocument();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Import 1 row" }));
    expect(onImport.mock.calls[0]![0]).toEqual([{ name: "Mika", email: "mika@example.com" }]);
  });
});

describe("ConditionBuilder dates", () => {
  it("picks from the kit's calendar and keeps the plain date", async () => {
    const user = userEvent.setup(), change = vi.fn();
    render(<ConditionBuilder fields={fields} onValueChange={change} defaultValue={{ match: "all", rules: [{ id: "a", field: "date", op: "after", value: "2026-05-02" }] }} />);
    await user.click(screen.getByRole("button", { name: /Condition 1, value, May 2, 2026/ }));
    await user.click(screen.getByRole("button", { name: /May 14/ }));
    expect(change.mock.lastCall![0].rules[0].value).toBe("2026-05-14");
  });
});

describe("OpeningHours", () => {
  it("knows late nights", () => {
    const bar: WeekHours = { 5: [{ from: "18:00", to: "02:00" }], 6: [] };
    expect(isOpenAt(bar, new Date(2026, 4, 1, 23))).toBe(true); // a Friday
    expect(isOpenAt(bar, new Date(2026, 4, 2, 1, 59))).toBe(true);
    expect(isOpenAt(bar, new Date(2026, 4, 2, 2))).toBe(false);
    expect(isOpenAt(bar, new Date(2026, 4, 1, 1))).toBe(false);
  });
  it("adds a break, copies a day, brings hours back and warns about overlap", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<OpeningHours locale="en" onValueChange={change} defaultValue={{ 1: [{ from: "08:00", to: "12:00" }], 2: [{ from: "10:00", to: "16:00" }] }} />);
    await user.click(screen.getByRole("button", { name: "Add a break on Monday" }));
    expect(change.mock.lastCall![0][1]).toEqual([{ from: "08:00", to: "12:00" }, { from: "13:00", to: "16:00" }]);
    const again = screen.getByRole("combobox", { name: "Monday, opens again at" });
    expect(again).toHaveValue("1:00 PM");
    await user.clear(again);
    await user.type(again, "11{Enter}");
    expect(change.mock.lastCall![0][1][1].from).toBe("11:00");
    expect(screen.getByRole("alert")).toHaveTextContent("overlap");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Copy Tuesday to every open day" }));
    expect(change.mock.lastCall![0]).toMatchObject({ 0: [], 1: [{ from: "10:00", to: "16:00" }], 2: [{ from: "10:00", to: "16:00" }] });
    await user.click(screen.getByRole("switch", { name: "Open on Tuesday" }));
    expect(change.mock.lastCall![0][2]).toEqual([]);
    await user.click(screen.getByRole("switch", { name: "Open on Tuesday" }));
    expect(change.mock.lastCall![0][2]).toEqual([{ from: "10:00", to: "16:00" }]);
  });
});

describe("the time list", () => {
  it("reads times the way people type them", () => {
    expect(["9", "930", "9:30", "9.30 pm", "12am", "21", "1:05 p.m.", "2130"].map((t) => parseTime(t))).toEqual(["09:00", "09:30", "09:30", "21:30", "00:00", "21:00", "13:05", "21:30"]);
    expect(["", "soon", "25", "9:75", "13pm"].map((t) => parseTime(t))).toEqual([null, null, null, null, null]);
    expect(parseTime("3:00 م", "م")).toBe("15:00");
  });
  it("opens on click, picks with mouse or arrows, and Escape changes nothing", async () => {
    const user = userEvent.setup(), change = vi.fn();
    render(<OpeningHours locale="en" onValueChange={change} defaultValue={{ 1: [{ from: "10:02", to: "17:00" }] }} />);
    const box = screen.getByRole("combobox", { name: "Monday, opens at" });
    await user.click(box);
    expect(screen.getByRole("option", { selected: true })).toHaveTextContent("10:02 AM");
    await user.click(screen.getByRole("option", { name: "8:30 AM" }));
    expect(change.mock.lastCall![0][1][0].from).toBe("08:30");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(box).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(change.mock.lastCall![0][1][0].from).toBe("09:00");
    const n = change.mock.calls.length;
    await user.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    await user.tab();
    expect(change.mock.calls).toHaveLength(n);
    expect(box).toHaveValue("9:00 AM");
  });
});

describe("DurationInput", () => {
  it("reads what people write", () => {
    expect(["1h 30m", "1:30", "90", "1.5h", "1,5 h", "1 hour and 30 minutes", "1h 30", "2 days", "0"].map(parseDuration)).toEqual([90, 90, 90, 90, 90, 90, 90, 2880, 0]);
    expect(["", "soon", "1h soon", "1:75", "h"].map(parseDuration)).toEqual([null, null, null, null, null]);
    expect([90, 0, 1500, 60].map((n) => durationText(n))).toEqual(["1h 30m", "0m", "1d 1h", "1h"]);
  });
  it("tidies on leaving, steps with arrows and explains what it can't read", async () => {
    const user = userEvent.setup(), change = vi.fn();
    render(<DurationInput aria-label="Length" max={120} onValueChange={change} />);
    const box = screen.getByRole("textbox");
    await user.type(box, "100");
    await user.keyboard("{ArrowUp}");
    expect(box).toHaveValue("1h 45m");
    await user.clear(box);
    await user.type(box, "3h");
    await user.tab();
    expect(change).toHaveBeenLastCalledWith(120);
    await user.clear(box);
    await user.type(box, "a while");
    await user.tab();
    expect(box).toBeInvalid();
    expect(box).toHaveValue("a while");
  });
});

describe("ShortcutRecorder", () => {
  it("records, refuses plain letters and taken keys, and clears", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<ShortcutRecorder action="Open search" taken={{ "mod+k": "Link" }} onValueChange={change} />);
    await user.click(screen.getByRole("button", { name: /Shortcut for Open search/ }));
    await user.keyboard("j");
    expect(screen.getByRole("alert")).toHaveTextContent("Add Ctrl");
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("alert")).toHaveTextContent("already does “Link”");
    await user.keyboard("{Control>}{Shift>}J{/Shift}{/Control}");
    expect(change).toHaveBeenLastCalledWith("mod+shift+j");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Clear the shortcut for Open search" }));
    expect(change).toHaveBeenLastCalledWith("");
  });
});

describe("UnsavedBar", () => {
  it("shows a failed save and goes away after a good one", async () => {
    const user = userEvent.setup(), save = vi.fn().mockResolvedValueOnce("Offline.").mockResolvedValue(undefined);
    const Demo = () => { const [d, setD] = useState(true); return <UnsavedBar inline dirty={d} onDiscard={() => setD(false)} onSave={async () => { const p = await save(); if (!p) setD(false); return p; }} />; };
    render(<Demo />);
    const leave = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(leave);
    expect(leave.defaultPrevented).toBe(true);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Offline.");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("region")).toBeNull());
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });
});

describe("SessionTimeout", () => {
  afterEach(() => vi.useRealTimers());
  it("asks after a quiet spell, stays on request, and signs out once when time runs out", () => {
    vi.useFakeTimers();
    const stay = vi.fn(), out = vi.fn();
    render(<SessionTimeout after={1} seconds={30} onStay={stay} onSignOut={out} />);
    act(() => { vi.advanceTimersByTime(40000); });
    fireEvent.keyDown(window, { key: "a" });
    act(() => { vi.advanceTimersByTime(40000); });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    act(() => { vi.advanceTimersByTime(21000); });
    expect(screen.getByRole("alertdialog", { name: "Are you still there?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Stay signed in" }));
    expect(stay).toHaveBeenCalledTimes(1);
    act(() => { vi.advanceTimersByTime(62000); });
    act(() => { vi.advanceTimersByTime(31000); });
    expect(out).toHaveBeenCalledTimes(1);
    expect(stay).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});

describe("SignedInDevices", () => {
  it("puts this device first and asks before closing the rest", async () => {
    const user = userEvent.setup(), one = vi.fn(), all = vi.fn();
    const now = new Date("2026-12-20T12:00:00Z");
    const { container } = render(<SignedInDevices now={now} locale="en" onSignOut={one} onSignOutOthers={all} devices={[{ id: "a", name: "Old phone", kind: "phone", lastActive: "2026-12-17T12:00:00Z" }, { id: "b", name: "Laptop", kind: "computer", lastActive: now, current: true }]} />);
    const items = screen.getAllByRole("listitem");
    expect(within(items[0]!).getByText("This device")).toBeInTheDocument();
    expect(within(items[1]!).getByText("Active 3 days ago")).toBeInTheDocument();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Sign out Old phone" }));
    expect(one).toHaveBeenCalledWith("a");
    await user.click(screen.getByRole("button", { name: "Sign out everywhere else" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Sign out" }));
    expect(all).toHaveBeenCalled();
  });
});
