import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Dice, Knob, MagnetWords, Polaroid, PrizeWheel, PullCord, PunchCard, SplitFlap } from "./playful";

afterEach(() => vi.useRealTimers());

describe("Knob", () => {
  it("is a slider with keys, clean steps and words", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<Knob label="Volume" min={0} max={1} step={0.1} defaultValue={0.2} format={(v) => `${Math.round(v * 100)}%`} onValueChange={change} />);
    const knob = screen.getByRole("slider", { name: "Volume" });
    knob.focus();
    await user.keyboard("{ArrowUp}");
    expect(change).toHaveBeenLastCalledWith(0.3);
    expect(knob).toHaveAttribute("aria-valuetext", "30%");
    await user.keyboard("{End}{ArrowUp}");
    expect(change).toHaveBeenLastCalledWith(1);
    await expectNoA11yViolations(container);
  });
});

describe("SplitFlap", () => {
  it("says the text once and pads the cards", () => {
    const { container } = render(<SplitFlap text="Oslo" length={6} />);
    expect(container.querySelector(".sr-only")).toHaveTextContent("Oslo");
    expect(container.querySelector("[aria-hidden]")!.children).toHaveLength(6);
  });
  it("lands on the new text", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<SplitFlap text="AB" />);
    rerender(<SplitFlap text="Z1" />);
    act(() => { vi.advanceTimersByTime(3000); });
    const tops = [...container.querySelectorAll("[aria-hidden] > span")].map((c) => c.children[0]!.textContent);
    expect(tops.join("")).toBe("Z1");
  });
});

describe("PullCord", () => {
  it("flips with a click, a key and a long pull, but not a short one", async () => {
    const user = userEvent.setup(), change = vi.fn();
    render(<PullCord label="Lamp" onCheckedChange={change} />);
    const cord = screen.getByRole("switch", { name: "Lamp" });
    await user.click(cord);
    expect(cord).toBeChecked();
    await user.keyboard(" ");
    expect(cord).not.toBeChecked();
    const pull = (by: number) => { fireEvent.pointerDown(cord, { clientY: 0, button: 0 }); fireEvent.pointerMove(cord, { clientY: by }); fireEvent.pointerUp(cord, { clientY: by }); fireEvent.click(cord); };
    pull(20);
    expect(cord).not.toBeChecked();
    pull(90);
    expect(cord).toBeChecked();
    expect(change).toHaveBeenCalledTimes(3);
  });
});

describe("PrizeWheel", () => {
  const prizes = [{ id: "a", label: "Tea" }, { id: "b", label: "Coffee" }, { id: "c", label: "Cake" }];
  it("shows what the server picked, and stops when the spins are used", async () => {
    vi.useFakeTimers();
    const result = vi.fn();
    render(<PrizeWheel prizes={prizes} pick={() => "b"} spins={1} onResult={result} />);
    fireEvent.click(screen.getByRole("button", { name: "Spin" }));
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(screen.getByRole("status")).toHaveTextContent("It's Coffee");
    expect(result).toHaveBeenCalledWith(prizes[1]);
    expect(screen.getByRole("button", { name: "Spin" })).toBeDisabled();
  });
  it("says so when the server fails, and doesn't use up the spin", async () => {
    const user = userEvent.setup();
    const { container } = render(<PrizeWheel prizes={prizes} spins={1} pick={() => Promise.reject(new Error("no"))} />);
    await user.click(screen.getByRole("button", { name: "Spin" }));
    expect(await screen.findByText(/stuck/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Spin" })).toBeEnabled();
    await expectNoA11yViolations(container);
  });
});

describe("PunchCard", () => {
  it("counts, then offers the reward", async () => {
    const claim = vi.fn();
    const { container, rerender } = render(<PunchCard title="Corner Coffee" total={8} punched={7} reward="The eighth is free" onClaim={claim} />);
    expect(screen.getByRole("status")).toHaveTextContent("7 of 8 punched. 1 more to go");
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<PunchCard title="Corner Coffee" total={8} punched={9} reward="The eighth is free" onClaim={claim} />);
    await userEvent.click(screen.getByRole("button", { name: "Claim it" }));
    expect(claim).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});

describe("Polaroid", () => {
  it("tells you once when it's developed", () => {
    const done = vi.fn();
    const { container } = render(<Polaroid caption="The harbour" onDeveloped={done}><img alt="Boats" src="a.jpg" /></Polaroid>);
    const film = screen.getByRole("img").parentElement!;
    const end = () => { for (const name of ["animationend", "webkitAnimationEnd"]) { const e = Object.assign(new Event(name, { bubbles: true }), { animationName: "yay-develop" }); act(() => { film.dispatchEvent(e); }); } };
    end();
    end();
    expect(done).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Shake it" })).toBeDisabled();
    expect(container.querySelector("figcaption")).toHaveTextContent("The harbour");
  });
});

describe("Dice", () => {
  it("rolls 1 to 6 and reads the sum", () => {
    vi.useFakeTimers();
    const roll = vi.fn();
    render(<Dice count={3} onRoll={roll} />);
    fireEvent.click(screen.getByRole("button", { name: "Roll" }));
    fireEvent.click(screen.getByRole("button", { name: "Roll" }));
    act(() => { vi.advanceTimersByTime(2000); });
    expect(roll).toHaveBeenCalledTimes(1);
    const v = roll.mock.calls[0]![0] as number[];
    expect(v).toHaveLength(3);
    expect(v.every((n) => n >= 1 && n <= 6)).toBe(true);
    expect(screen.getByRole("status")).toHaveTextContent(`makes ${v.reduce((a, b) => a + b, 0)}`);
  });
});

describe("MagnetWords", () => {
  it("builds a line with the keyboard and keeps focus", async () => {
    const user = userEvent.setup(), poem = vi.fn();
    const { container } = render(<MagnetWords words={["moon", "soup", "slow"]} onPoemChange={poem} />);
    screen.getByRole("button", { name: "slow" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "slow" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "moon" }));
    expect(poem).toHaveBeenLastCalledWith(["slow moon"]);
    expect(screen.getByRole("status")).toHaveTextContent("slow moon");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Take them all down" }));
    expect(poem).toHaveBeenLastCalledWith([]);
  });
});
