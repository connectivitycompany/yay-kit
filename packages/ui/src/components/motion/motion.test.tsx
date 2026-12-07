import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/axe";
import {
  CardStack,
  CuttingMat,
  FlipCard,
  Halftone,
  HoloCard,
  HoloFoil,
  LabelText,
  PeelButton,
  Reveal,
  RevealGroup,
  RollingNumber,
  ScrollMarquee,
  ScrollStory,
  SlapText,
  StickerBomb,
  StickerField,
  StickerLoader,
  WordSwap,
} from ".";

afterEach(() => vi.useRealTimers());

describe("scroll pieces", () => {
  it("Reveal never hides content once in view (and jsdom has no observer, so it shows at once)", () => {
    render(
      <RevealGroup stagger={50}>
        <p>One</p>
        <p>Two</p>
      </RevealGroup>,
    );
    const items = document.querySelectorAll("[data-slot=reveal]");
    expect(items).toHaveLength(2);
    items.forEach((el) => expect(el).toHaveAttribute("data-state", "shown"));
    expect(screen.getByText("Two")).toBeVisible();
    render(<Reveal effect="stamp">Hi</Reveal>);
    expect(screen.getByText("Hi")).toHaveAttribute("data-effect", "stamp");
  });

  it("ScrollStory keeps every step in the page and marks the current one", async () => {
    const { container } = render(
      <ScrollStory label="How it works" steps={[{ title: "Upload" }, { title: "Print" }]} renderVisual={(i) => <p>Visual {i + 1}</p>} />,
    );
    expect(screen.getByRole("region", { name: "How it works" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("Visual 1")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("StickerBomb shows the headline straight away in calm mode", () => {
    render(
      <div data-motion="reduce">
        <StickerBomb stickers={[<span key="a">A</span>, <span key="b">B</span>]}>
          <h1>Hello</h1>
        </StickerBomb>
      </div>,
    );
    expect(screen.getByRole("heading", { name: "Hello" })).toBeVisible();
  });

  it("ScrollMarquee is a named region with a pause toggle", async () => {
    const user = userEvent.setup();
    render(<ScrollMarquee label="Partners"><span>Cats</span><span>Suns</span></ScrollMarquee>);
    expect(screen.getByRole("region", { name: "Partners" })).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: "Pause" });
    await user.click(btn);
    expect(screen.getByRole("button", { name: "Play" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("cards and buttons", () => {
  it("FlipCard toggles, and only the visible face can take focus", async () => {
    const user = userEvent.setup();
    render(<FlipCard className="h-40 w-60" front={<button>Front action</button>} back={<button>Back action</button>} />);
    const flip = screen.getByRole("button", { name: "Flip card" });
    expect(flip).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Back action").closest("[inert]")).not.toBeNull();
    await user.click(flip);
    expect(flip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Front action").closest("[inert]")).not.toBeNull();
  });

  it("CardStack moves with buttons and arrow keys and announces the position", async () => {
    const user = userEvent.setup();
    const { container } = render(<CardStack label="Packs" cards={["A", "B", "C"].map((c) => <div key={c}>Card {c}</div>)} />);
    const region = screen.getByRole("region", { name: "Packs" });
    expect(within(region).getByText("Card 1 of 3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous card" }));
    expect(screen.getByText("Card 3 of 3")).toBeInTheDocument();
    region.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Card 1 of 3")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("PeelButton has one accessible name, not two", () => {
    render(<PeelButton>Buy now</PeelButton>);
    expect(screen.getByRole("button", { name: "Buy now" })).toBeInTheDocument();
  });

  it("HoloCard keeps its content accessible and the foil decorative", async () => {
    const { container } = render(<HoloCard><h3>Holo cats</h3></HoloCard>);
    expect(screen.getByRole("heading", { name: "Holo cats" })).toBeInTheDocument();
    fireEvent.pointerMove(container.firstChild as Element, { clientX: 10, clientY: 10 });
    await expectNoA11yViolations(container);
  });
});

describe("text", () => {
  it("SlapText is read as the whole word", () => {
    render(<SlapText as="h2">Yay!</SlapText>);
    expect(screen.getByRole("heading", { name: "Yay!" })).toBeInTheDocument();
    expect(document.querySelectorAll(".yay-slap-letter")).toHaveLength(4);
  });

  it("WordSwap swaps, then settles on the first word after its rounds", () => {
    vi.useFakeTimers();
    render(<WordSwap words={["yay", "ship"]} interval={1000} rounds={1} />);
    const visible = () => document.querySelector("[data-slot=word-swap] > :last-child")!.textContent;
    expect(visible()).toBe("yay");
    act(() => vi.advanceTimersByTime(1000));
    expect(visible()).toBe("ship");
    act(() => vi.advanceTimersByTime(1000));
    expect(visible()).toBe("yay");
    act(() => vi.advanceTimersByTime(5000));
    expect(visible()).toBe("yay");
  });

  it("WordSwap stays still in calm mode", () => {
    vi.useFakeTimers();
    render(<div data-motion="reduce"><WordSwap words={["yay", "ship"]} interval={500} /></div>);
    act(() => vi.advanceTimersByTime(3000));
    expect(document.querySelector("[data-slot=word-swap] > :last-child")!.textContent).toBe("yay");
  });

  it("RollingNumber reads the real formatted number", () => {
    render(<RollingNumber value={12480} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />);
    expect(screen.getByText("$12,480")).toHaveClass("sr-only");
  });

  it("LabelText types itself out", () => {
    vi.useFakeTimers();
    render(<LabelText speed={10}>HELLO</LabelText>);
    for (let k = 0; k < 8; k++) act(() => vi.advanceTimersByTime(20));
    const shown = document.querySelector("[data-slot=label-text] > [aria-hidden]")!;
    expect(shown.textContent).toBe("HELLO");
  });

  it("StickerLoader is a status with a name", () => {
    render(<><StickerLoader /><StickerLoader variant="tape" label="Printing" /><StickerLoader variant="bounce" /></>);
    expect(screen.getAllByRole("status")).toHaveLength(3);
    expect(screen.getByText("Printing")).toBeInTheDocument();
  });
});

describe("backgrounds", () => {
  it("are decorative", () => {
    const { container } = render(
      <>
        <HoloFoil className="h-20" />
        <Halftone className="h-20" />
        <StickerField className="h-20" count={4} />
        <CuttingMat className="h-20" />
      </>,
    );
    container.querySelectorAll("[data-slot]").forEach((el) => expect(el).toHaveAttribute("aria-hidden", "true"));
    expect(container.querySelectorAll("[data-slot=sticker-field] > span")).toHaveLength(4);
  });
});
