import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BrokenPane, Candle, ContactSheet, LightTable, Loupe, PhotoCube, PhotoMobile, SnakeGame } from "./darkroom";
import { JellyText, SundialText } from "./motion/lettering-play";

const pictures = ["Sea", "Hill", "Town", "Pear"].map((label) => ({ id: label.toLowerCase(), label, picture: <svg viewBox="0 0 3 2" /> }));

describe("darkroom", () => {
  it("Loupe moves with the arrow keys and stays on the picture", async () => {
    const user = userEvent.setup();
    const { container } = render(<Loupe picture={<svg viewBox="0 0 3 2" />} />);
    const glass = screen.getByRole("button", { name: /Magnifying glass/ });
    const before = glass.style.left;
    glass.focus();
    await user.keyboard("{ArrowLeft}");
    expect(parseFloat(glass.style.left)).toBeLessThan(parseFloat(before));
    for (let i = 0; i < 40; i++) fireEvent.keyDown(glass, { key: "ArrowLeft", shiftKey: true });
    expect(glass.style.left).toBe("0%");
    await expectNoA11yViolations(container);
  });

  it("ContactSheet picks up to the limit and lets go again", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<ContactSheet label="Pick two" pictures={pictures} max={2} onValueChange={change} />);
    await user.click(screen.getByRole("checkbox", { name: "Sea" }));
    await user.click(screen.getByRole("checkbox", { name: "Town" }));
    expect(change).toHaveBeenLastCalledWith(["sea", "town"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 of 2 picked");
    expect(screen.getByRole("checkbox", { name: "Hill" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Sea" }));
    expect(change).toHaveBeenLastCalledWith(["town"]);
    expect(screen.getByRole("group", { name: "Pick two" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("LightTable moves a slide, tidies up and switches off", async () => {
    const user = userEvent.setup();
    const { container } = render(<LightTable pictures={pictures} />);
    const sea = screen.getByRole("button", { name: /Sea/ }), was = parseFloat(sea.style.left);
    fireEvent.keyDown(sea, { key: "ArrowRight" });
    expect(parseFloat(sea.style.left)).toBeGreaterThan(was);
    await user.click(screen.getByRole("button", { name: "Tidy up" }));
    expect(sea.style.rotate).toBe("0deg");
    const light = screen.getByRole("switch", { name: "Light" });
    await user.click(light);
    expect(light).not.toBeChecked();
    await expectNoA11yViolations(container);
  });

  it("PhotoMobile brings a pressed picture to the front", async () => {
    const front = vi.fn();
    const { container } = render(<div data-motion="reduce"><PhotoMobile pictures={pictures} onFront={front} /></div>);
    await userEvent.click(screen.getByRole("button", { name: "Hill" }));
    expect(front).toHaveBeenCalledWith("hill");
    const z = (n: string) => Number(screen.getByRole("button", { name: n }).parentElement!.style.zIndex);
    expect(z("Hill")).toBeGreaterThan(z("Sea"));
    await expectNoA11yViolations(container);
  });

  it("PhotoCube turns both ways and names the front", async () => {
    const user = userEvent.setup(), side = vi.fn();
    const { container } = render(<PhotoCube pictures={pictures} onSideChange={side} />);
    expect(screen.getByRole("status")).toHaveTextContent("Sea");
    await user.click(screen.getByRole("button", { name: "Turn back" }));
    expect(screen.getByRole("status")).toHaveTextContent("Pear");
    expect(side).toHaveBeenCalledWith(3);
    await expectNoA11yViolations(container);
  });

  it("BrokenPane keeps what's inside out of reach until it breaks", async () => {
    const user = userEvent.setup(), done = vi.fn();
    const { container } = render(<div data-motion="reduce"><BrokenPane knocks={2} onBreak={done}><a href="#cake">Cake</a></BrokenPane></div>);
    const inside = screen.getByText("Cake").parentElement!;
    expect(inside).toHaveAttribute("inert");
    screen.getByRole("button", { name: "Knock on the glass" }).focus();
    await user.keyboard("{Enter}");
    expect(done).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(done).toHaveBeenCalledOnce();
    expect(inside).not.toHaveAttribute("inert");
    expect(inside).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it("Candle goes out and lights again", async () => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<Candle onLitChange={change} />);
    const candle = screen.getByRole("button", { name: "Candle", pressed: true });
    await user.click(candle);
    expect(candle).toHaveAttribute("aria-pressed", "false");
    await user.click(candle);
    expect(change.mock.calls).toEqual([[false], [true]]);
    await expectNoA11yViolations(container);
  });

  it("SnakeGame waits for Play, eats, grows and ends at the wall", async () => {
    vi.useFakeTimers();
    try {
      const end = vi.fn();
      render(<SnakeGame size={[15, 11]} speed={100} onEnd={end} />);
      act(() => vi.advanceTimersByTime(3000));
      expect(end).not.toHaveBeenCalled();
      expect(screen.getByRole("status")).toHaveTextContent("Score 0");
      fireEvent.click(screen.getByRole("button", { name: "Play" }));
      for (let i = 0; i < 7; i++) act(() => vi.advanceTimersByTime(100));
      expect(screen.getByRole("status")).toHaveTextContent("Score 1");
      fireEvent.click(screen.getByRole("button", { name: "Up" }));
      for (let i = 0; i < 9; i++) act(() => vi.advanceTimersByTime(100));
      expect(end).toHaveBeenCalledOnce();
      expect(screen.getByRole("button", { name: "Again" })).toBeInTheDocument();
    } finally { vi.useRealTimers(); }
  });

  it("the lettering is read as whole words", async () => {
    const { container } = render(<><JellyText>Rasp berry</JellyText><SundialText>Half past ten</SundialText></>);
    expect(screen.getByText("Rasp berry")).toHaveClass("sr-only");
    expect(screen.getByText("Half past ten")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
