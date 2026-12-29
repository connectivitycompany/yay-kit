import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CutLetters, FlipBook, NeonSign, NewtonsCradle, Shredder, SnowGlobe } from "../index";

afterEach(() => vi.useRealTimers());

describe("desk things", () => {
  it("NeonSign and CutLetters are read as whole words", () => {
    const { container } = render(<><NeonSign faulty={2}>Open late</NeonSign><CutLetters>Find me</CutLetters></>);
    expect(screen.getByText("Open late")).toHaveClass("sr-only");
    expect(screen.getByText("Find me")).toHaveClass("sr-only");
    expect(container.querySelectorAll("[data-faulty]")).toHaveLength(1);
    expect(container.querySelector("[data-faulty]")).toHaveTextContent("p");
  });
  it("CutLetters swaps only the letter you touch", () => {
    const { container } = render(<CutLetters>abc</CutLetters>);
    const tiles = () => [...container.querySelectorAll("[aria-hidden] > span > span")].map((x) => x.outerHTML);
    const was = tiles();
    fireEvent.pointerEnter(container.querySelectorAll("[aria-hidden] > span > span")[1]!);
    expect(tiles().map((x, i) => x === was[i])).toEqual([true, false, true]);
  });
  it("SnowGlobe shows what's inside and shakes without a canvas", () => {
    render(<SnowGlobe><svg role="img" aria-label="A tiny house" /></SnowGlobe>);
    fireEvent.click(screen.getByRole("button", { name: "Shake it" }));
    expect(screen.getByRole("img", { name: "A tiny house" })).toBeInTheDocument();
  });
  it("NewtonsCradle lifts as many balls as you ask", () => {
    const { container } = render(<NewtonsCradle />);
    fireEvent.click(screen.getByRole("button", { name: "Let go of 2 balls" }));
    const tilted = [...container.querySelectorAll("svg g")].map((g) => !g.getAttribute("transform")!.startsWith("rotate(0 "));
    expect(tilted).toEqual([true, true, false, false, false]);
  });
  it("FlipBook plays to the end, stops, and starts over", () => {
    vi.useFakeTimers();
    render(<FlipBook label="A ball" pages={["one", "two", "three"].map((x) => <p key={x}>{x}</p>)} />);
    const slider = screen.getByRole("slider", { name: "A ball" });
    expect(slider).toHaveAttribute("aria-valuetext", "Page 1 of 3");
    fireEvent.click(screen.getByRole("button", { name: "Flick through" }));
    for (let i = 0; i < 4; i++) act(() => { vi.advanceTimersByTime(110); });
    expect(slider).toHaveAttribute("aria-valuetext", "Page 3 of 3");
    fireEvent.click(screen.getByRole("button", { name: "Flick through" }));
    expect(slider).toHaveAttribute("aria-valuetext", "Page 1 of 3");
  });
  it("Shredder says it's gone, once", async () => {
    vi.useFakeTimers();
    const shred = vi.fn();
    render(<Shredder onShred={shred}><p>Old plan</p></Shredder>);
    const b = screen.getByRole("button", { name: "Shred it" });
    fireEvent.click(b); fireEvent.click(b);
    await act(async () => { await vi.advanceTimersByTimeAsync(2100); });
    expect(shred).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("It's gone.");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("Shredder gives the paper back when deleting fails", async () => {
    vi.useFakeTimers();
    render(<Shredder onShred={() => "Somebody else is using it."}><p>Old plan</p></Shredder>);
    fireEvent.click(screen.getByRole("button", { name: "Shred it" }));
    await act(async () => { await vi.advanceTimersByTimeAsync(2100); });
    expect(screen.getByRole("alert")).toHaveTextContent("Somebody else is using it.");
    expect(screen.getByRole("button", { name: "Shred it" })).toBeInTheDocument();
  });
});
