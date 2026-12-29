import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/axe";
import {
  AnimatedIcon,
  AutoHeight,
  ClickSpark,
  CursorLabel,
  DotMatrix,
  FillButton,
  Fireworks,
  FlipButton,
  GlideHighlight,
  GlideItem,
  GlyphField,
  GradientText,
  HexGrid,
  HighlighterText,
  HoverZoom,
  MorphText,
  PaintBlobs,
  GradientWash,
  PinnedList,
  RepoStars,
  RippleButton,
  ScrollFade,
  Shine,
  ShimmerText,
  SpringToy,
  Starfield,
  ThemeWipeButton,
  Topography,
  Rainfall,
  Meadow,
  PaperPlanes,
  KoiPond,
  Dominoes,
  Kaleidoscope,
  Spirograph,
  Jellyfish,
  WashingLine,
  Dandelions,
  HotAirBalloons,
  ToyTrain,
  PaperSea,
  TippyText,
  RollerText,
  PinArt,
  Pinwheels,
  IronFilings,
  Marbles,
  SandGarden,
  Fireflies,
  NightWindows,
  HarpStrings,
  Skyline,
  Circuit,
  Blueprint,
  Tunnel,
  TypingText,
  animatedIconNames,
  type PinnedItem,
} from ".";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// jsdom has no AnimationEvent, so React listens for the prefixed name there
const animationEnd = (el: Element) => fireEvent(el, new Event("webkitAnimationEnd", { bubbles: true }));
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const ticks = (n: number, ms: number) => {
  for (let i = 0; i < n; i++) tick(ms);
};

describe("text", () => {
  it("TypingText types, erases, moves on and settles on the first line", () => {
    vi.useFakeTimers();
    const { container } = render(<TypingText text={["Hi", "Yo"]} speed={10} hold={50} rounds={1} />);
    const shown = () => container.querySelector("[data-slot=typing-text]")!.lastElementChild!.textContent;
    expect(shown()).toBe("");
    ticks(2, 10);
    expect(shown()).toBe("Hi");
    tick(50);
    ticks(3, 5);
    ticks(2, 10);
    expect(shown()).toBe("Yo");
    ticks(40, 50);
    expect(shown()).toBe("Hi");
    ticks(40, 50);
    expect(shown()).toBe("Hi");
    expect(container.querySelector(".sr-only")).toHaveTextContent("Hi");
  });

  it("TypingText shows everything at once in calm mode", () => {
    const { container } = render(<div data-motion="reduce"><TypingText text="Hello there" /></div>);
    expect(container.querySelector("[data-slot=typing-text]")!.lastElementChild).toHaveTextContent("Hello there");
  });

  it("MorphText keeps shared letters as the same element", () => {
    vi.useFakeTimers();
    const { container } = render(<MorphText words={["star", "tars"]} interval={100} rounds={1} />);
    const t = container.querySelector("[data-letter=t1]");
    tick(100);
    const letters = [...container.querySelectorAll("[data-letter]")].map((e) => e.textContent).join("");
    expect(letters).toBe("tars");
    expect(container.querySelector("[data-letter=t1]")).toBe(t);
  });

  it("the styled ones stay real, selectable text", async () => {
    const { container } = render(<p><ShimmerText>One</ShimmerText> <GradientText>Two</GradientText> <HighlighterText>Three</HighlighterText></p>);
    expect(container).toHaveTextContent("One Two Three");
    expect(container.querySelector("mark")).toHaveAttribute("data-state", "on");
    await expectNoA11yViolations(container);
  });
});

describe("toppling and painted text", () => {
  it("keeps the whole line readable for screen readers", async () => {
    const { container } = render(<><TippyText>Mind the gap</TippyText><RollerText>Wet paint</RollerText></>);
    expect(container.querySelector("[data-slot=tippy-text]")).toHaveTextContent("Mind the gap");
    expect(container.querySelector("[data-slot=roller-text]")).toHaveTextContent("Wet paint");
    await expectNoA11yViolations(container);
  });
});

describe("buttons", () => {
  it("RippleButton makes a wave, clears it, and still clicks", () => {
    const onClick = vi.fn();
    const { container } = render(<RippleButton onClick={onClick}>Go</RippleButton>);
    const b = screen.getByRole("button", { name: "Go" });
    fireEvent.pointerDown(b);
    fireEvent.click(b, { detail: 1 });
    expect(onClick).toHaveBeenCalledOnce();
    expect(container.querySelectorAll(".yay-ripple")).toHaveLength(1);
    animationEnd(container.querySelector(".yay-ripple")!);
    expect(container.querySelectorAll(".yay-ripple")).toHaveLength(0);
  });

  it("no wave in calm mode", () => {
    const { container } = render(<div data-motion="reduce"><RippleButton>Go</RippleButton></div>);
    fireEvent.pointerDown(screen.getByRole("button"));
    expect(container.querySelector(".yay-ripple")).toBeNull();
  });

  it("FlipButton is named by its front only", async () => {
    const { container } = render(<><FlipButton back="It's free">Get it</FlipButton><FillButton>Fill</FillButton></>);
    expect(screen.getByRole("button", { name: "Get it" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("RepoStars uses a given count without asking GitHub, and survives a failed request", async () => {
    const fetch = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetch);
    render(<RepoStars repo="a/b" stars={1200} />);
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Star a/b on GitHub, 1,200 stars (opens in a new tab)" })).toHaveAttribute("href", "https://github.com/a/b");
    render(<RepoStars repo="c/d" />);
    await act(async () => {});
    expect(fetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Star c/d on GitHub (opens in a new tab)" })).toBeInTheDocument();
  });

  it("ThemeWipeButton switches at once where there are no View Transitions", async () => {
    const onDarkChange = vi.fn();
    render(<ThemeWipeButton onDarkChange={onDarkChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Dark mode" }));
    expect(onDarkChange).toHaveBeenCalledWith(true);
    expect(document.documentElement).not.toHaveClass("yay-wiping");
  });
});

describe("effects", () => {
  it("GlideHighlight visits the hovered item and goes home, leaving nothing behind", () => {
    const { container, rerender } = render(<GlideHighlight value="a"><GlideItem value="a">A</GlideItem><GlideItem value="b">B</GlideItem></GlideHighlight>);
    const a = screen.getByText("A"), b = screen.getByText("B");
    expect(a).toHaveAttribute("data-active");
    fireEvent.pointerOver(b);
    expect(b).toHaveAttribute("data-active");
    expect(a).not.toHaveAttribute("data-active");
    fireEvent.pointerLeave(container.firstElementChild!);
    expect(a).toHaveAttribute("data-active");
    rerender(<GlideHighlight><GlideItem value="a">A</GlideItem></GlideHighlight>);
    expect(container.querySelector(".yay-glide")).toBeNull();
  });

  it("HoverZoom toggles with a click, looks around with arrows and closes with Escape", async () => {
    const { container } = render(<HoverZoom src="/x.png" alt="A cat" />);
    const b = screen.getByRole("button", { name: "Zoom in: A cat" });
    b.focus();
    await userEvent.keyboard("{Enter}");
    expect(b).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(container.querySelector("img")!.style.transformOrigin).toBe("65% 50%");
    await userEvent.keyboard("{Escape}");
    expect(b).toHaveAttribute("aria-pressed", "false");
    await expectNoA11yViolations(container);
  });

  it("PinnedList moves the row and keeps focus on its pin", async () => {
    const Demo = () => {
      const [items, setItems] = useState<PinnedItem[]>([{ id: "a", label: "Inbox", pinned: true }, { id: "b", label: "Orders" }]);
      return <PinnedList items={items} onPinnedChange={(id, pinned) => setItems((all) => all.map((i) => (i.id === id ? { ...i, pinned } : i)))} />;
    };
    const { container } = render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Pin Orders" }));
    expect(screen.getByRole("region", { name: "Pinned" })).toHaveTextContent("InboxOrders");
    expect(screen.queryByRole("region", { name: "All" })).toBeNull();
    expect(screen.getByRole("button", { name: "Pin Orders" })).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it("ClickSpark drops a spark and clears it; none in calm mode", () => {
    const { container } = render(<ClickSpark>Click</ClickSpark>);
    fireEvent.pointerDown(screen.getByText("Click"));
    expect(container.querySelectorAll(".yay-spark")).toHaveLength(8);
    animationEnd(container.querySelector(".yay-spark")!);
    expect(container.querySelectorAll(".yay-spark")).toHaveLength(0);
    const calm = render(<div data-motion="reduce"><ClickSpark>Quiet</ClickSpark></div>);
    fireEvent.pointerDown(screen.getByText("Quiet"));
    expect(calm.container.querySelector(".yay-spark")).toBeNull();
  });

  it("ScrollFade is a named region and only tabbable when it scrolls", () => {
    render(<ScrollFade label="Releases"><p>One</p></ScrollFade>);
    const area = screen.getByRole("region", { name: "Releases" });
    expect(area).not.toHaveAttribute("tabindex");
    Object.defineProperty(area, "scrollHeight", { value: 500 });
    Object.defineProperty(area, "clientHeight", { value: 100 });
    fireEvent.scroll(area);
    expect(area).toHaveAttribute("tabindex", "0");
  });

  it("DotMatrix announces itself and holds still in calm mode", () => {
    vi.useFakeTimers();
    const { container } = render(<div data-motion="reduce"><DotMatrix label="Syncing" /></div>);
    const before = container.innerHTML;
    tick(2000);
    expect(container.innerHTML).toBe(before);
    expect(screen.getByRole("status")).toHaveTextContent("Syncing");
  });

  it("AnimatedIcon draws every icon, decorative unless labelled", () => {
    const { container } = render(<>{animatedIconNames.map((n) => <AnimatedIcon key={n} name={n} />)}<AnimatedIcon name="bell" label="Alerts" /></>);
    expect(container.querySelectorAll("svg[aria-hidden]")).toHaveLength(animatedIconNames.length);
    expect(screen.getByRole("img", { name: "Alerts" })).toBeInTheDocument();
    container.querySelectorAll("path").forEach((p) => expect(p.getAttribute("d")).toMatch(/^M[\d.\sa-zA-Z-]+$/));
  });

  it("AnimatedIcon tints shapes only when filled, and leaves line icons alone", () => {
    const tints = (el: ReactElement) => render(el).container.querySelectorAll('[data-slot="animated-icon-fill"]').length;
    expect(tints(<AnimatedIcon name="heart" />)).toBe(0);
    expect(tints(<AnimatedIcon name="heart" filled />)).toBe(1);
    expect(tints(<AnimatedIcon name="plus" filled />)).toBe(0);
  });

  it("wrappers keep their content", () => {
    render(<><AutoHeight>Tall</AutoHeight><Shine>Shiny</Shine><CursorLabel label="Gor">Area</CursorLabel><SpringToy>Toy</SpringToy></>);
    for (const t of ["Tall", "Shiny", "Area", "Toy"]) expect(screen.getByText(t)).toBeInTheDocument();
  });
});

describe("backdrops", () => {
  it("are hidden from screen readers, ignore the pointer, and mount without a canvas", () => {
    const { container, unmount } = render(<><Kaleidoscope /><Spirograph /><Jellyfish /><WashingLine /><Dandelions /><HotAirBalloons /><ToyTrain /><PaperSea /><Topography /><Starfield /><GlyphField /><HexGrid /><Fireworks /><Tunnel /><PaintBlobs /><GradientWash /><Rainfall /><Meadow /><PaperPlanes /><KoiPond /><HarpStrings /><Skyline /><Circuit /><Blueprint /><Dominoes /><PinArt /><Pinwheels /><IronFilings /><Marbles /><SandGarden /><Fireflies /><NightWindows /></>);
    expect(container.children).toHaveLength(32);
    [...container.children].forEach((el) => {
      expect(el).toHaveAttribute("aria-hidden", "true");
      expect(el).toHaveClass("pointer-events-none");
    });
    unmount();
  });
});
