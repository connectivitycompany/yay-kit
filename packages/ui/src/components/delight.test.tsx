import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Field } from "./field";
import { PowerSearch, type PowerSearchQuery } from "./practical";
import {
  AutoFitInput,
  BreakpointIndicator,
  CursorTrail,
  DynamicIsland,
  ExpandableTabs,
  FloatingHelpButton,
  HoverMembers,
  MorphIcon,
  ProgressiveBlur,
  RollLink,
  SmoothCaretInput,
  StickerPreloader,
  ThemeSwitch,
} from "./delight";
import { CoverflowCarousel, VideoPlayer } from "./media";
import { InfiniteCanvas, KnockoutBracket } from "./board";

describe("PowerSearch", () => {
  it("suggests keys then values, makes chips, and removes them", async () => {
    const user = userEvent.setup();
    let q: PowerSearchQuery | null = null;
    const { container } = render(
      <PowerSearch
        label="Search orders"
        filters={[{ key: "status", label: "Status", values: ["open", "shipped"] }, { key: "owner" }]}
        onQueryChange={(x) => (q = x)}
      />,
    );
    const box = screen.getByRole("combobox", { name: "Search orders" });
    await user.type(box, "sta");
    expect(screen.getByRole("option", { name: /status:/ })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(box).toHaveValue("status:");
    await user.type(box, "sh");
    expect(screen.getByRole("option", { name: /shipped/ })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Enter}");
    expect(within(screen.getByRole("list", { name: "Active filters" })).getByText("shipped")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Added filter status: shipped");
    // free values for keys without a list, committed with Space
    await user.type(box, "owner:amy ");
    await user.type(box, "red mug");
    expect(q).toEqual({ text: "red mug", filters: [{ key: "status", value: "shipped" }, { key: "owner", value: "amy" }] });
    await user.clear(box);
    await user.keyboard("{Backspace}");
    expect(screen.queryByText("amy")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Remove filter status: shipped" }));
    expect(screen.queryByRole("list", { name: "Active filters" })).toBeNull();
    await expectNoA11yViolations(container);
  });
});

describe("delight pieces", () => {
  it("DynamicIsland is a named region with polite updates", () => {
    render(<DynamicIsland label="Upload">Uploading 3 files</DynamicIsland>);
    const r = screen.getByRole("region", { name: "Upload" });
    expect(r.querySelector("[aria-live=polite]")).toHaveTextContent("Uploading 3 files");
  });

  it("SmoothCaretInput and AutoFitInput are ordinary labelled text boxes", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <Field label="Name"><SmoothCaretInput /></Field>
        <Field label="Title"><AutoFitInput defaultValue="Summer stickers" /></Field>
      </>,
    );
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Amy");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Amy");
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveStyle({ fontSize: "56px" });
    await expectNoA11yViolations(container);
  });

  it("ExpandableTabs is a radio group with arrow keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ExpandableTabs
        label="View"
        onValueChange={onChange}
        items={[{ value: "home", label: "Home", icon: "🏠" }, { value: "shop", label: "Shop", icon: "🛍" }, { value: "you", label: "You", icon: "☺" }]}
      />,
    );
    const home = screen.getByRole("radio", { name: "Home" });
    expect(home).toBeChecked();
    home.focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "You" })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith("you");
  });

  it("RollLink reads its words once", () => {
    render(<RollLink href="/shop">Shop now</RollLink>);
    expect(screen.getByRole("link", { name: "Shop now" })).toHaveAttribute("href", "/shop");
  });

  it("MorphIcon is decorative; ThemeSwitch toggles aria-pressed", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <MorphIcon icon="menu" active />
        <ThemeSwitch />
        <ThemeSwitch label="Night" />
      </>,
    );
    expect(container.querySelector("[data-slot=morph-icon]")).toHaveAttribute("aria-hidden", "true");
    const sw = screen.getByRole("button", { name: "Dark mode" });
    expect(sw).toHaveAttribute("aria-pressed", "false");
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-pressed", "true");
    // two theme icons on one page never share a mask id
    const masks = [...container.querySelectorAll("mask")].map((m) => m.id);
    expect(new Set(masks).size).toBe(masks.length);
  });

  it("ProgressiveBlur and CursorTrail stay out of the way", () => {
    const { container } = render(
      <CursorTrail>
        <p>Content</p>
        <ProgressiveBlur />
      </CursorTrail>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();
    expect(container.querySelector("[data-slot=progressive-blur]")).toHaveAttribute("aria-hidden", "true");
  });

  it("StickerPreloader counts then removes itself", () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const { container } = render(<StickerPreloader duration={500} onDone={done} />);
    expect(container.querySelector("[data-slot=sticker-preloader]")).toHaveAttribute("aria-hidden", "true");
    act(() => vi.advanceTimersByTime(1300));
    expect(done).toHaveBeenCalled();
    expect(container.querySelector("[data-slot=sticker-preloader]")).toBeNull();
    vi.useRealTimers();
  });

  it("HoverMembers lists every name", () => {
    render(<HoverMembers label="Team" members={[{ name: "Amy Ward" }, { name: "Sam Lee" }]} />);
    const list = screen.getByRole("list", { name: "Team" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getByText("Sam Lee")).toBeInTheDocument();
  });

  it("FloatingHelpButton clicks, and moves corners with Shift+arrows", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <div style={{ position: "relative" }}>
        <FloatingHelpButton inline onClick={onClick} />
      </div>,
    );
    const b = screen.getByRole("button", { name: /Help/ });
    await user.click(b);
    expect(onClick).toHaveBeenCalledTimes(1);
    b.focus();
    await user.keyboard("{Shift>}{ArrowUp}{ArrowLeft}{/Shift}");
    expect(b).toHaveAttribute("data-corner", "top-left");
  });

  it("BreakpointIndicator names the breakpoint", () => {
    render(<BreakpointIndicator inline showInProduction />);
    expect(screen.getByText(`${window.innerWidth}px`)).toBeInTheDocument();
  });
});

describe("media", () => {
  it("CoverflowCarousel moves with keys and buttons; only the middle slide is reachable", async () => {
    const user = userEvent.setup();
    const items = ["Lemon", "Cherry", "Kiwi"].map((l) => ({ id: l, label: l, content: <a href={`#${l}`}>{l}</a> }));
    const { container } = render(<CoverflowCarousel label="Packs" items={items} />);
    expect(screen.getByRole("group", { name: "1 of 3: Lemon" })).not.toHaveAttribute("aria-hidden");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("group", { name: "2 of 3: Cherry" })).toBeInTheDocument();
    screen.getByLabelText(/use the left and right arrow keys/).focus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    await expectNoA11yViolations(container);
  });

  it("VideoPlayer has named controls and keyboard shortcuts", async () => {
    const user = userEvent.setup();
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    const { container } = render(<VideoPlayer title="How we cut stickers" src="/v.mp4" tracks={[{ src: "/v.vtt", label: "English", srcLang: "en", default: true }]} />);
    expect(screen.getByRole("region", { name: "Video: How we cut stickers" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Play" }));
    expect(play).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Playback speed 1×" }));
    expect(screen.getByRole("button", { name: "Playback speed 1.25×" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Captions" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "Mute" }), { key: "c" });
    expect(screen.getByRole("button", { name: "Captions" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("slider", { name: "Seek" })).toHaveAttribute("aria-valuetext", "0:00 of 0:00");
    await expectNoA11yViolations(container);
    play.mockRestore();
  });
});

describe("board", () => {
  it("KnockoutBracket reads each match and supports picking", async () => {
    const user = userEvent.setup();
    const Vote = () => {
      const [w, setW] = useState<"a" | "b" | undefined>();
      return (
        <KnockoutBracket
          label="Sticker of the year"
          onPick={(_, s) => setW(s)}
          rounds={[
            { name: "Semis", matches: [{ id: "s1", a: { name: "Lemon", score: 3 }, b: { name: "Kiwi", score: 1 }, winner: "a" }, { id: "s2", a: { name: "Cat" }, b: { name: "Dog" } }] },
            { name: "Final", matches: [{ id: "f", a: { name: "Lemon" }, b: { name: "Cat" }, winner: w }] },
          ]}
        />
      );
    };
    const { container } = render(<Vote />);
    expect(screen.getByRole("region", { name: "Sticker of the year" })).toBeInTheDocument();
    expect(screen.getByText("Lemon 3, Kiwi 1 — Lemon won")).toBeInTheDocument();
    const final = screen.getByRole("region", { name: "Final" });
    await user.click(within(final).getByRole("button", { name: "Pick Cat" }));
    expect(within(final).getByRole("button", { name: "Pick Cat" })).toHaveAttribute("aria-pressed", "true");
    await expectNoA11yViolations(container);
  });

  it("InfiniteCanvas zooms from the keyboard and lists its items", async () => {
    const user = userEvent.setup();
    render(<InfiniteCanvas label="Moodboard" items={[{ id: "a", x: 10, y: 10, label: "Lemon sticker", content: "🍋" }]} />);
    const c = screen.getByRole("application", { name: /Moodboard/ });
    expect(screen.getByText("Lemon sticker")).toBeInTheDocument(); // listed for screen readers
    c.focus();
    await user.keyboard("+");
    expect(screen.getByRole("button", { name: "Reset view" })).toHaveTextContent("125%");
    await user.keyboard("0");
    expect(screen.getByRole("button", { name: "Reset view" })).toHaveTextContent("100%");
    await user.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(screen.getByRole("button", { name: "Reset view" })).toHaveTextContent("80%");
  });
});
