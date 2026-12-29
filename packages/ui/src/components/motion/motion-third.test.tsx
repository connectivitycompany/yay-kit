import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/axe";
import { BottomNavigation, Carousel, ParticleBurst, Tooltip, ClickSpark, CodeBlock, CountUp, LinkPreview, NumberWheel, PageTransition, Pagination, Reveal, RollLink, ShimmerText, SlideTabs, SplitText, SwapText, TiltCard, TooltipGroup, TooltipGroupItem } from "../../index";

afterEach(() => vi.useRealTimers());

const tabs = [
  { value: "a", label: "One", content: <button>In one</button> },
  { value: "b", label: "Two", content: <button>In two</button> },
];

describe("motion, third set", () => {
  it("CountUp reads out the final number and shows it straight away in calm mode", () => {
    const { container, rerender } = render(<div data-motion="reduce"><CountUp value={1280} /></div>);
    const face = () => container.querySelector("[data-slot=count-up]")!.lastElementChild!;
    expect(container.querySelector(".sr-only")).toHaveTextContent("1,280");
    expect(face()).toHaveTextContent("1,280");
    rerender(<div data-motion="reduce"><CountUp value={0.5} format={{ style: "percent" }} /></div>);
    expect(face()).toHaveTextContent("50%");
  });

  it("NumberWheel reads as one number and keeps an out-of-range value on the drum", () => {
    const { container } = render(<NumberWheel value={900} max={10} />);
    expect(container.querySelector(".sr-only")).toHaveTextContent("900");
    expect(container.querySelectorAll(".yay-wheel > div")).toHaveLength(11);
  });

  it("SwapText swaps only the letters that changed, then drops the old ones", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<SwapText>Packed</SwapText>);
    rerender(<SwapText>Picked</SwapText>);
    expect(container.querySelector(".sr-only")).toHaveTextContent("Picked");
    expect(container.querySelectorAll(".yay-swap-out")).toHaveLength(1);
    act(() => void vi.advanceTimersByTime(1000));
    expect(container.querySelectorAll(".yay-swap-out")).toHaveLength(0);
    // letters that go away take no room, and an emoji is one letter
    rerender(<SwapText>Pick 👩‍🚀</SwapText>);
    expect(container.querySelectorAll("[data-swap]")).toHaveLength(2);
    rerender(<SwapText>Pi</SwapText>);
    expect(container.querySelectorAll("[data-swap].w-0")).toHaveLength(4);
  });

  it("SplitText is one phrase, split by letter, word or line", () => {
    const { container, rerender } = render(<SplitText as="h2">Peel it off</SplitText>);
    const pieces = () => container.querySelectorAll(".yay-split-piece").length;
    expect(screen.getByRole("heading", { name: "Peel it off" })).toBeInTheDocument();
    expect(pieces()).toBe(3);
    rerender(<SplitText by="letter">Hé 👩‍🚀</SplitText>);
    expect(pieces()).toBe(3);
    rerender(<SplitText by="line">{"One two\nthree"}</SplitText>);
    expect(pieces()).toBe(2);
  });

  it("SlideTabs moves with the keyboard and keeps hidden panels out of reach", async () => {
    const { container } = render(<SlideTabs label="Demo" tabs={tabs} />);
    await userEvent.click(screen.getByRole("tab", { name: "One" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "true");
    const panels = container.querySelectorAll("[role=tabpanel]");
    expect(panels[0]).toHaveAttribute("inert");
    expect(panels[1]).not.toHaveAttribute("inert");
    await expectNoA11yViolations(container);
  });

  it("TooltipGroup shares one tooltip, describes each item and closes on Escape", () => {
    render(<TooltipGroup><TooltipGroupItem tip="First tip"><button>A</button></TooltipGroupItem><TooltipGroupItem tip="Second tip"><button>B</button></TooltipGroupItem></TooltipGroup>);
    const [a, b] = screen.getAllByRole("button");
    const bubbles = () => document.querySelectorAll(".yay-tip-pop");
    expect(a).toHaveAccessibleDescription("First tip");
    fireEvent.pointerEnter(a!, { pointerType: "mouse" });
    expect(bubbles()).toHaveLength(1);
    fireEvent.pointerLeave(a!);
    fireEvent.pointerEnter(b!, { pointerType: "mouse" });
    expect(bubbles()).toHaveLength(1);
    expect(bubbles()[0]).toHaveTextContent("Second tip");
    expect(b).toHaveAttribute("data-tip-open");
    expect(a).not.toHaveAttribute("data-tip-open");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(bubbles()).toHaveLength(0);
  });

  it("ShimmerText wave is read as one line, and falls back when it isn't plain text", () => {
    const { container, rerender } = render(<ShimmerText wave>Hé go</ShimmerText>);
    expect(container.querySelector(".sr-only")).toHaveTextContent("Hé go");
    expect(container.querySelectorAll(".yay-wave-letter")).toHaveLength(5);
    rerender(<ShimmerText wave><b>Bold</b></ShimmerText>);
    expect(container.querySelector(".yay-shimmer-text")).toHaveTextContent("Bold");
  });

  it("ClickSpark cross leaves four strokes", () => {
    const { container } = render(<ClickSpark variant="cross">Here</ClickSpark>);
    fireEvent.pointerDown(screen.getByText("Here"));
    expect(container.querySelectorAll(".yay-spark")).toHaveLength(4);
  });

  it("LinkPreview is a plain link first", () => {
    render(<LinkPreview href="/packs" title="Packs">packs</LinkPreview>);
    expect(screen.getByRole("link", { name: "packs" })).toHaveAttribute("href", "/packs");
  });

  it("TiltCard stays flat in calm mode", () => {
    const { container } = render(<div data-motion="reduce"><TiltCard>Flat</TiltCard></div>);
    fireEvent.pointerMove(screen.getByText("Flat"), { clientX: 5, clientY: 5 });
    expect(container.querySelector<HTMLElement>(".yay-tilt")!.style.getPropertyValue("--tx")).toBe("");
  });

  it("CodeBlock types without hiding code from readers, and is complete in calm mode", () => {
    const { container, rerender } = render(<CodeBlock typing code={"let a = 1;\nlet b = 2;"} />);
    expect(container.querySelector("code")).toHaveTextContent("let a = 1;let b = 2;");
    rerender(<div data-motion="reduce"><CodeBlock typing code="let a = 1;" /></div>);
    expect(container.querySelector("code .opacity-0")).toBeNull();
  });

  it("Pagination keeps one sticker, on the current page", () => {
    const { container, rerender } = render(<Pagination count={5} page={1} />);
    rerender(<Pagination count={5} page={4} />);
    const spots = container.querySelectorAll("[data-page-sticker]");
    expect(spots).toHaveLength(1);
    expect(spots[0]!.closest("button")).toHaveAccessibleName("Page 4");
  });

  it("new options land on the element", () => {
    const { container } = render(<><Reveal effect="slide-left">R</Reveal><PageTransition id="x" effect="slide" back>P</PageTransition><RollLink by="line" href="/">Go</RollLink></>);
    expect(container.querySelector("[data-slot=reveal]")).toHaveAttribute("data-effect", "slide-left");
    expect(container.querySelector("[data-slot=page-transition]")).toHaveAttribute("data-back");
    expect(container.querySelector<HTMLElement>("[data-slot=roll-link] .inline-block")!.style.transitionDelay).toBe("");
  });
});

describe("bursts, bars and stages", () => {
  it("ParticleBurst pops on click and on play, never in calm mode", () => {
    const specks = (el: HTMLElement) => el.querySelectorAll(".yay-particle").length;
    const { container, rerender } = render(<ParticleBurst count={5}><button type="button">Like</button></ParticleBurst>);
    expect(specks(container)).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Like" }));
    expect(specks(container)).toBe(5);
    rerender(<div data-motion="reduce"><ParticleBurst><button type="button">Quiet</button></ParticleBurst></div>);
    fireEvent.click(screen.getByRole("button", { name: "Quiet" }));
    expect(specks(container)).toBe(0);
    const later = render(<ParticleBurst on="none" play={0}>Saved</ParticleBurst>);
    expect(specks(later.container)).toBe(0);
    later.rerender(<ParticleBurst on="none" play={1}>Saved</ParticleBurst>);
    expect(specks(later.container)).toBe(8);
  });

  it("BottomNavigation hides on the way down and returns on the way up; hidden labels stay readable", () => {
    const box = document.createElement("div");
    const ref = { current: box };
    const items = [{ value: "a", label: "Home", icon: "h" }, { value: "b", label: "Inbox", icon: "i" }];
    render(<BottomNavigation items={items} value="a" labels="active" whileScrolling="hide" scrollRef={ref} />);
    const nav = screen.getByRole("navigation");
    const to = (y: number) => act(() => { box.scrollTop = y; box.dispatchEvent(new Event("scroll")); });
    to(100);
    expect(nav.hasAttribute("data-hidden")).toBe(true);
    to(97);
    expect(nav.hasAttribute("data-hidden")).toBe(true);
    to(60);
    expect(nav.hasAttribute("data-hidden")).toBe(false);
    expect(screen.getByRole("button", { name: /Inbox/ })).toBeTruthy();
  });

  it("Carousel counts slides and steps with up and down when vertical", () => {
    const { container } = render(<Carousel label="Packs" orientation="vertical" counter scale={0.8}>{[<p key="1">One</p>, <p key="2">Two</p>, <p key="3">Three</p>]}</Carousel>);
    fireEvent.keyDown(container.querySelector('[tabindex="0"]')!, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Go to slide 2" }).getAttribute("aria-current")).toBe("true");
    expect(container.textContent).toContain("/ 3");
  });

  it("the second Tooltip opens without waiting", async () => {
    vi.useFakeTimers();
    render(<><Tooltip content="First tip"><button type="button">A</button></Tooltip><Tooltip content="Second tip"><button type="button">B</button></Tooltip></>);
    const over = (name: string) => { const b = screen.getByRole("button", { name }); fireEvent.pointerEnter(b); fireEvent.pointerMove(b); };
    over("A");
    act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("tooltip").textContent).toBe("First tip");
    fireEvent.pointerLeave(screen.getByRole("button", { name: "A" }));
    over("B");
    act(() => vi.advanceTimersByTime(5));
    expect(screen.getByRole("tooltip").textContent).toBe("Second tip");
    vi.useRealTimers();
  });
});
