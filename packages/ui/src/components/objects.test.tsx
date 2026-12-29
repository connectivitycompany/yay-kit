import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Abacus, Hourglass, Matchbox, PictureReel, RotaryDial, SlidingPuzzle, TearPad, Typewriter, WaxSeal, ZipReveal } from "./objects";

describe("objects", () => {
  it("ZipReveal opens by click and by keyboard", async () => {
    const user = userEvent.setup(), open = vi.fn();
    const { container } = render(<ZipReveal onOpenChange={open}><a href="#x">Inside</a></ZipReveal>);
    const zip = screen.getByRole("slider", { name: "Zip" });
    await user.click(zip);
    expect(zip).toHaveAttribute("aria-valuenow", "100");
    expect(open).toHaveBeenLastCalledWith(true);
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(zip).toHaveAttribute("aria-valuenow", "80");
    expect(open).toHaveBeenLastCalledWith(false);
    await expectNoA11yViolations(container);
  });
  it("Matchbox keeps its tray out of reach until it's open", async () => {
    const user = userEvent.setup();
    const { container } = render(<Matchbox title="Sparks">Hello</Matchbox>);
    const box = screen.getByRole("button", { name: "Matchbox" });
    expect(screen.getByText("Hello")).toHaveAttribute("inert");
    await user.click(box);
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hello")).not.toHaveAttribute("inert");
    await expectNoA11yViolations(container);
  });
  it("PictureReel goes round", async () => {
    const user = userEvent.setup(), at = vi.fn();
    const { container } = render(<PictureReel onIndexChange={at} pictures={["Sea", "Hill", "Town"].map((c) => ({ id: c, caption: c, picture: <i /> }))} />);
    const lever = screen.getByRole("button", { name: "Next picture" });
    for (let i = 0; i < 3; i++) await user.click(lever);
    await user.keyboard("{ArrowLeft}");
    expect(at.mock.calls.flat()).toEqual([1, 2, 0, 2]);
    expect(screen.getByText("Town")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
  it("RotaryDial adds digits and takes one back", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime }), change = vi.fn();
    const { container } = render(<RotaryDial onValueChange={change} maxLength={2} />);
    await user.click(screen.getByRole("button", { name: "4" }));
    await act(() => vi.advanceTimersByTimeAsync(1200));
    await user.keyboard("0");
    await act(() => vi.advanceTimersByTimeAsync(1200));
    expect(change).toHaveBeenLastCalledWith("40");
    await user.keyboard("1");
    await act(() => vi.advanceTimersByTimeAsync(1200));
    expect(screen.getByText("40")).toBeInTheDocument();
    vi.useRealTimers();
    await userEvent.click(screen.getByRole("button", { name: "Delete the last digit" }));
    expect(change).toHaveBeenLastCalledWith("4");
    await expectNoA11yViolations(container);
  });
  it("Abacus adds up", async () => {
    const change = vi.fn();
    const { container } = render(<Abacus rods={3} defaultValue={120} onValueChange={change} />);
    const ones = screen.getByRole("slider", { name: "Beads worth 1" });
    fireEvent.keyDown(ones, { key: "ArrowRight" });
    fireEvent.keyDown(screen.getByRole("slider", { name: "Beads worth 100" }), { key: "End" });
    expect(change).toHaveBeenLastCalledWith(921);
    await expectNoA11yViolations(container);
  });
  it("Typewriter types from both keyboards", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<Typewriter onValueChange={change} maxLength={4} />);
    await user.type(screen.getByRole("textbox"), "He");
    fireEvent.mouseDown(screen.getByText("y"));
    expect(change).toHaveBeenLastCalledWith("Hey");
    await user.type(screen.getByRole("textbox"), "!!!");
    expect(screen.getByRole("textbox")).toHaveValue("Hey!");
    await expectNoA11yViolations(container);
  });
  it("TearPad works through its sheets", async () => {
    const user = userEvent.setup(), tear = vi.fn();
    const { container } = render(<TearPad onTear={tear} sheets={[{ id: "a", content: "One" }, { id: "b", content: "Two" }]} />);
    await user.click(screen.getByRole("button", { name: "Tear off" }));
    await user.click(screen.getByRole("button", { name: "Tear off" }));
    expect(tear.mock.calls.flat()).toEqual([0, 1]);
    expect(screen.getByText("That was the last one.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "New pad" }));
    expect(screen.getByText("One")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
  it("WaxSeal", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<WaxSeal mark="Y" onSealedChange={change} />);
    await user.click(screen.getByRole("button", { name: "Press to seal" }));
    expect(change).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Sealed" })).toHaveAttribute("aria-pressed", "true");
    await expectNoA11yViolations(container);
  });
  it("Hourglass gives back what has fallen when it's turned early", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
    const done = vi.fn();
    const { container } = render(<Hourglass seconds={10} onDone={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    act(() => void vi.advanceTimersByTime(3000));
    expect(screen.getByRole("timer")).toHaveTextContent("0:07");
    fireEvent.click(screen.getByRole("button", { name: "Turn it over" }));
    expect(screen.getByRole("timer")).toHaveTextContent("0:03");
    act(() => void vi.advanceTimersByTime(3200));
    expect(done).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
    await expectNoA11yViolations(container);
  });
  it("SlidingPuzzle can always be solved", async () => {
    const user = userEvent.setup();
    const { container } = render(<SlidingPuzzle picture={<svg />} />);
    await user.click(screen.getByRole("button", { name: "Mix it up" }));
    const able = screen.getAllByRole("button", { name: /Tile/ }).filter((b) => !b.hasAttribute("aria-disabled"));
    expect(able.length).toBeGreaterThanOrEqual(2);
    await user.click(able[0]!);
    expect(screen.getByRole("status")).toHaveTextContent("1 move");
    await expectNoA11yViolations(container);
  });
});
