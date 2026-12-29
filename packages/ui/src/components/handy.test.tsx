import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { contrastRatio } from "../lib/color-system";
import { AwayStatus, ContrastCheck, CouponInput, HistorySteps, PageRange, ReadingSettings, Rsvp, SlugInput, SortBuilder, ZoomControl, pagesText, parsePages, readableShade, sortRows } from "./handy";

describe("the sums", () => {
  it("contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21);
    for (const [t, b] of [["#8a8f98", "#ffffff"], ["#777777", "#808080"], ["#223344", "#111111"], ["#ffee00", "#ffffff"]] as const) expect(contrastRatio(readableShade(t, b), b)).toBeGreaterThanOrEqual(4.5);
  });
  it("pages", () => {
    expect(parsePages("1-3, 5, 9-", 10)).toEqual([1, 2, 3, 5, 9, 10]);
    expect(parsePages("", 10)).toEqual([]);
    expect(["0", "3-1", "11", "a", "-"].map((t) => parsePages(t, 10))).toEqual([null, null, null, null, null]);
    expect(pagesText([1, 2, 3, 5, 7, 8])).toBe("1-3, 5, 7-8");
  });
  it("sorting", () => {
    const rows = [{ n: "b", v: 2 }, { n: "a", v: 2 }, { n: "c", v: null }, { n: "d", v: 10 }];
    expect(sortRows(rows, [{ id: "v", down: true }, { id: "n" }]).map((r) => r.n).join("")).toBe("dabc");
    expect(rows[0]!.n).toBe("b");
  });
});

describe("handy pieces", () => {
  it("AwayStatus clears itself", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const change = vi.fn(), user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { container } = render(<AwayStatus onValueChange={change} locale="en" />);
    await user.click(screen.getByRole("button", { name: "Here" }));
    await user.click(screen.getByRole("button", { name: "In a meeting" }));
    await user.click(screen.getByRole("button", { name: "30 minutes" }));
    expect(change.mock.lastCall![0]).toMatchObject({ id: "meeting", until: expect.any(Date) });
    await expectNoA11yViolations(container);
    act(() => void vi.advanceTimersByTime(31 * 60000));
    expect(change.mock.lastCall![0]).toEqual({ id: "here" });
    vi.useRealTimers();
  });
  it("ContrastCheck offers a shade that works", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<ContrastCheck onColorsChange={change} sample="Hi" />);
    await expectNoA11yViolations(container.querySelector("ul")!.parentElement!);
    await user.click(screen.getByRole("button", { name: /^Use #/ }));
    expect(contrastRatio(change.mock.lastCall![0].text, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    const box = screen.getByRole("textbox", { name: "Background" });
    await user.clear(box);
    await user.type(box, "012");
    expect(change.mock.lastCall![0].back).toBe("#001122");
  });
  it("ReadingSettings changes the text inside", async () => {
    const user = userEvent.setup();
    const { container } = render(<ReadingSettings><p>Once upon a time</p></ReadingSettings>);
    await user.click(screen.getByRole("button", { name: "Text size, more" }));
    expect(screen.getByText("Once upon a time").parentElement).toHaveStyle({ fontSize: "20px" });
    await expectNoA11yViolations(container);
  });
  it("ZoomControl steps, reads what's typed and fits", async () => {
    const user = userEvent.setup(), change = vi.fn();
    render(<ZoomControl onValueChange={change} onFit={() => 0.62} />);
    await user.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(change).toHaveBeenLastCalledWith(1.5);
    await user.click(screen.getByRole("textbox"));
    await user.clear(screen.getByRole("textbox"));
    await user.type(screen.getByRole("textbox"), "130{Enter}");
    expect(change).toHaveBeenLastCalledWith(1.3);
    await user.click(screen.getByRole("button", { name: "Fit" }));
    expect(screen.getByRole("textbox")).toHaveValue("62%");
  });
  it("PageRange types and presses", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<PageRange total={8} defaultValue={[1]} onValueChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Page 6" }), { shiftKey: true });
    expect(change).toHaveBeenLastCalledWith([1, 3, 4, 5, 6]);
    const box = screen.getByRole("textbox");
    expect(box).toHaveValue("1, 3-6");
    await user.clear(box);
    await user.type(box, "9");
    await user.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("1 to 8");
    await expectNoA11yViolations(container);
  });
  it("SortBuilder adds, turns and moves rules", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<SortBuilder fields={[{ id: "name", label: "Name" }, { id: "total", label: "Total", type: "number" }]} onValueChange={change} />);
    await user.click(screen.getByRole("button", { name: "Add another" }));
    await user.click(screen.getByRole("button", { name: "Add another" }));
    await user.click(screen.getByRole("button", { name: /Total, order/ }));
    await user.click(screen.getByRole("button", { name: "Move Total up" }));
    expect(change).toHaveBeenLastCalledWith([{ id: "total", down: true }, { id: "name" }]);
    await expectNoA11yViolations(container);
  });
  it("SlugInput checks and suggests", async () => {
    const user = userEvent.setup(), check = vi.fn(async (s: string) => (s === "bakery" ? "bakery-2" : (true as const)));
    const { container } = render(<SlugInput prefix="shop.example/" onCheck={check} />);
    await user.type(screen.getByRole("textbox"), "It's Crème");
    expect(screen.getByRole("textbox")).toHaveValue("its-creme");
    await user.clear(screen.getByRole("textbox"));
    await user.type(screen.getByRole("textbox"), "Bakery");
    await user.click(await screen.findByRole("button", { name: "Use bakery-2" }));
    expect(await screen.findByText("It's yours if you want it.")).toBeInTheDocument();
    expect(check).toHaveBeenLastCalledWith("bakery-2");
    await expectNoA11yViolations(container);
  });
  it("CouponInput explains a wrong code and sticks a good one on", async () => {
    const user = userEvent.setup(), off = vi.fn();
    const { container } = render(<CouponInput onApply={async (c) => (c === "YAY10" ? "10% off" : { error: "No such code." })} onRemove={off} />);
    await user.click(screen.getByRole("button", { name: "Got a discount code?" }));
    await user.type(screen.getByRole("textbox"), "nope{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("No such code.");
    await user.clear(screen.getByRole("textbox"));
    await user.type(screen.getByRole("textbox"), "yay10{Enter}");
    await user.click(await screen.findByRole("button", { name: "Remove YAY10" }));
    expect(off).toHaveBeenCalledWith("YAY10");
    await expectNoA11yViolations(container);
  });
  it("HistorySteps jumps, and listens for the shortcut", async () => {
    const user = userEvent.setup(), go = vi.fn();
    const { container } = render(<HistorySteps shortcuts at={1} onAtChange={go} steps={[{ id: "a", label: "Opened" }, { id: "b", label: "Moved" }, { id: "c", label: "Coloured" }]} />);
    await user.click(screen.getByRole("button", { name: /Opened/ }));
    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true, shiftKey: true });
    expect(go.mock.calls).toEqual([[0], [2]]);
    await expectNoA11yViolations(container);
  });
  it("Rsvp asks, sends and lets you change your mind", async () => {
    const user = userEvent.setup(), reply = vi.fn().mockResolvedValue(undefined);
    const { container } = render(<Rsvp title="Soup night" maxGuests={2} onReply={reply} />);
    await user.click(screen.getByRole("button", { name: "Send reply" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Pick an answer");
    await user.click(screen.getByRole("radio", { name: "I'm in" }));
    await user.click(screen.getByRole("button", { name: "One more" }));
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Send reply" }));
    expect(reply).toHaveBeenCalledWith({ answer: "yes", guests: 1, note: "" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Change my reply" })).toHaveFocus());
  });
});
