import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BeatMaker, BubbleWrap, ComboLock, EggTimer, MagicBall, PixelPad } from "./toys";

afterEach(() => vi.useRealTimers());

describe("ComboLock", () => {
  it("opens on the right numbers, typed or turned", async () => {
    const user = userEvent.setup(), open = vi.fn();
    const { container } = render(<ComboLock code="19" onOpen={open} />);
    const [a, b] = screen.getAllByRole("spinbutton");
    a!.focus();
    await user.keyboard("{ArrowUp}");
    b!.focus();
    await user.keyboard("5");
    expect(open).not.toHaveBeenCalled();
    await user.keyboard("0{ArrowDown}");
    expect(open).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("open");
    await expectNoA11yViolations(container);
  });
});

describe("EggTimer", () => {
  it("winds, runs, pauses and rings once", () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(<EggTimer defaultMinutes={1} onDone={done} />);
    const dial = screen.getByRole("slider", { name: "Kitchen timer" });
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => { vi.advanceTimersByTime(20000); });
    expect(dial).toHaveAttribute("aria-valuetext", "40 seconds");
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => { vi.advanceTimersByTime(60000); });
    expect(dial).toHaveAttribute("aria-valuetext", "40 seconds");
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => { vi.advanceTimersByTime(60000); });
    expect(done).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Ding!");
    fireEvent.keyDown(dial, { key: "ArrowUp" });
    expect(dial).toHaveAttribute("aria-valuetext", "1 minute");
  });
});

describe("BeatMaker", () => {
  it("presses squares and plays without sound support", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<BeatMaker steps={8} onValueChange={change} defaultValue={{ kick: [true] }} />);
    expect(screen.getByRole("button", { name: "Kick, step 1" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Snare, step 3" }));
    expect(change.mock.lastCall![0].snare[2]).toBe(true);
    await user.click(screen.getByRole("button", { name: "Snare, step 3" }));
    expect(change.mock.lastCall![0].snare[2]).toBe(false);
    await user.click(screen.getByRole("button", { name: "Play" }));
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("PixelPad", () => {
  it("paints with the keyboard and undoes", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<PixelPad size={4} onValueChange={change} />);
    await user.click(screen.getByRole("button", { name: "Red" }));
    screen.getByRole("application").focus();
    await user.keyboard("{ArrowRight}{ArrowDown} ");
    expect(change.mock.lastCall![0][5]).toBe("#e4572e");
    expect(screen.getByRole("status")).toHaveTextContent("Column 2, row 2, Red");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(change.mock.lastCall![0].every((x: unknown) => x === null)).toBe(true);
    await expectNoA11yViolations(container);
  });
});

describe("BubbleWrap", () => {
  it("is one tab stop, pops once and starts again", async () => {
    const user = userEvent.setup(), pop = vi.fn();
    const { container } = render(<BubbleWrap rows={2} columns={2} onPop={pop} />);
    await user.tab();
    await user.keyboard("{Enter}{Enter}{ArrowRight} {ArrowDown} {ArrowLeft} ");
    expect(pop.mock.calls.map((c) => c[0])).toEqual([3, 2, 1, 0]);
    expect(screen.getByRole("status")).toHaveTextContent("All popped");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "New sheet" }));
    expect(screen.getByRole("status")).toHaveTextContent("4 to go");
  });
});

describe("MagicBall", () => {
  it("wants a question, then answers, never the same twice running", async () => {
    vi.useFakeTimers();
    const said = vi.fn();
    render(<MagicBall answers={["Yes", "No"]} onAnswer={said} />);
    const go = async () => { fireEvent.click(screen.getByRole("button", { name: "Shake it" })); await act(async () => { await vi.advanceTimersByTimeAsync(1500); }); };
    await go();
    expect(screen.getByRole("alert")).toHaveTextContent("Ask it something first.");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Cake?" } });
    await go();
    await go();
    expect(said).toHaveBeenCalledTimes(2);
    expect(said.mock.calls[0]![0]).not.toBe(said.mock.calls[1]![0]);
    expect(said.mock.calls[0]![1]).toBe("Cake?");
  });
});
