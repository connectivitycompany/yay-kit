import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../../test/axe";
import {
  AsciiWave,
  ContextMeter,
  EmojiReactions,
  EyeTracker,
  FlowCanvas,
  FoldingReceipt,
  GenerateButton,
  HeatMap,
  HoldToConfirm,
  HuddleCard,
  ImageAccordion,
  ImageCompare,
  LikeButton,
  MoodSlider,
  SignaturePad,
  SlideToConfirm,
  SwapPanel,
  SwipeActions,
  TimeScrubber,
  TodoTower,
  VoiceNote,
  type TodoItem,
} from ".";

afterEach(() => vi.useRealTimers());

describe("press", () => {
  it("LikeButton toggles and counts", async () => {
    const user = userEvent.setup();
    const { container } = render(<LikeButton count={1299} />);
    const b = screen.getByRole("button", { name: "Like, 1,299" });
    await user.click(b);
    expect(screen.getByRole("button", { name: "Like, 1,300" })).toHaveAttribute("aria-pressed", "true");
    await expectNoA11yViolations(container);
  });

  it("EmojiReactions are toggle buttons with counts", async () => {
    const user = userEvent.setup();
    const onReact = vi.fn();
    render(<EmojiReactions reactions={[{ emoji: "🎉", label: "Party", count: 3, reacted: true }, { emoji: "👀", label: "Eyes", count: 1 }]} onReact={onReact} />);
    expect(screen.getByRole("button", { name: "Party: 3" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Eyes: 1" }));
    expect(onReact).toHaveBeenCalledWith("👀");
  });

  it("HoldToConfirm only fires after a full hold, and works from the keyboard", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm} duration={500}>Delete</HoldToConfirm>);
    const b = screen.getByRole("button", { name: "Delete" });
    expect(b).toHaveAccessibleDescription("Press and hold to confirm");
    fireEvent.keyDown(b, { key: " " });
    act(() => vi.advanceTimersByTime(200));
    fireEvent.keyUp(b, { key: " " });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.keyDown(b, { key: "Enter" });
    act(() => vi.advanceTimersByTime(700));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("GenerateButton is busy while working and announces done", () => {
    const { rerender } = render(<GenerateButton status="working" />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    rerender(<GenerateButton status="done" />);
    expect(screen.getByRole("status")).toHaveTextContent("Done!");
  });
});

describe("drag / slide", () => {
  it("SlideToConfirm confirms with End", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<SlideToConfirm onConfirm={onConfirm} resetAfter={0} />);
    const s = screen.getByRole("slider", { name: "Slide to send" });
    s.focus();
    await user.keyboard("{ArrowRight}");
    expect(s).toHaveAttribute("aria-valuenow", "20");
    await user.keyboard("{End}");
    expect(onConfirm).toHaveBeenCalled();
  });

  it("SwapPanel calls onSwap", async () => {
    const user = userEvent.setup();
    const onSwap = vi.fn();
    render(<SwapPanel top={<p>BTC</p>} bottom={<p>HYPE</p>} onSwap={onSwap} />);
    await user.click(screen.getByRole("button", { name: "Swap" }));
    expect(onSwap).toHaveBeenCalled();
  });

  it("ImageCompare moves with the keyboard", async () => {
    const user = userEvent.setup();
    render(<ImageCompare before={<div>B</div>} after={<div>A</div>} />);
    const s = screen.getByRole("slider");
    s.focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(s).toHaveAttribute("aria-valuenow", "40");
    await user.keyboard("{End}");
    expect(s).toHaveAttribute("aria-valuenow", "100");
  });

  it("TimeScrubber speaks time, not numbers", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimeScrubber duration={240} defaultValue={60} onValueChange={onChange} markers={[{ time: 30, label: "Intro" }]} />);
    const s = screen.getByRole("slider", { name: "Seek" });
    expect(s).toHaveAttribute("aria-valuetext", "1:00 of 4:00");
    s.focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(65);
  });

  it("MoodSlider is a labelled native range with mood names", () => {
    render(<MoodSlider defaultValue={3} />);
    const r = screen.getByRole("slider", { name: "How was it?" });
    expect(r).toHaveAttribute("aria-valuetext", "Good");
    fireEvent.change(r, { target: { value: "4" } });
    expect(r).toHaveAttribute("aria-valuetext", "Amazing");
  });

  it("SignaturePad offers typing instead of drawing", async () => {
    const user = userEvent.setup();
    const onValue = vi.fn();
    render(<SignaturePad onValueChange={onValue} />);
    expect(screen.getByRole("img", { name: /Signature: empty/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Type it instead" }));
    await user.type(screen.getByRole("textbox", { name: "Signature (typed)" }), "Ana");
    expect(onValue).toHaveBeenLastCalledWith({ image: null, typed: "Ana" });
  });
});

describe("swipe", () => {
  it("SwipeActions are real buttons reachable by Tab", async () => {
    const user = userEvent.setup();
    const onArchive = vi.fn();
    render(<SwipeActions actions={[{ label: "Archive", onSelect: onArchive }]}><p>Mail from Ana</p></SwipeActions>);
    await user.tab();
    expect(screen.getByRole("button", { name: "Archive" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onArchive).toHaveBeenCalled();
  });

  it("TodoTower adds and completes items", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [items, setItems] = useState<TodoItem[]>([{ id: "1", text: "Print" }]);
      return <TodoTower items={items} onItemsChange={setItems} />;
    };
    render(<Demo />);
    await user.type(screen.getByRole("textbox", { name: "New to-do" }), "Ship{Enter}");
    expect(within(screen.getByRole("list", { name: "To-do" })).getAllByRole("checkbox")).toHaveLength(2);
    expect(screen.getByText(/2 to go/)).toBeInTheDocument();
  });
});

describe("type / display / loading", () => {
  it("ContextMeter is a meter with a readable value", () => {
    render(<ContextMeter value={1800} max={2000} unit="tokens" />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "1,800 of 2,000 tokens");
    expect(screen.getByText("200 left")).toBeInTheDocument();
  });

  it("VoiceNote has play, seek and speed controls", async () => {
    const user = userEvent.setup();
    render(<VoiceNote src="/a.mp3" />);
    expect(screen.getByRole("group", { name: "Voice message" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Seek" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Playback speed 1×" }));
    expect(screen.getByRole("button", { name: "Playback speed 1.5×" })).toBeInTheDocument();
  });

  it("HeatMap summarises for screen readers", () => {
    render(<HeatMap label="Activity" weeks={2} end={new Date(2026, 10, 27)} data={{ "2026-11-25": 4, "2026-11-26": 1 }} />);
    expect(screen.getByRole("img", { name: /5 contributions in the last 2 weeks. Busiest day: Nov 25, 2026 with 4/ })).toBeInTheDocument();
  });

  it("HuddleCard says who is speaking and toggles join", async () => {
    const user = userEvent.setup();
    const onJoined = vi.fn();
    render(<HuddleCard title="Huddle" people={[{ name: "Ines", speaking: true }, { name: "Tom", muted: true }]} onJoinedChange={onJoined} />);
    expect(screen.getByText("speaking")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Join huddle" }));
    expect(onJoined).toHaveBeenCalledWith(true);
  });

  it("FoldingReceipt expands", async () => {
    const user = userEvent.setup();
    render(<FoldingReceipt title="Dinner" lines={[{ label: "Pizza", amount: 12 }, { label: "Tea", amount: 3 }]} />);
    expect(screen.getAllByText("$15.00")[0]).toBeVisible();
    const b = screen.getByRole("button", { name: "See the details" });
    await user.click(b);
    expect(b).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Pizza")).toBeVisible();
  });

  it("ImageAccordion marks the active panel", async () => {
    const user = userEvent.setup();
    render(<ImageAccordion items={["One", "Two"].map((t) => ({ title: t, media: <div /> }))} />);
    await user.click(screen.getByRole("button", { name: /Two/ }));
    expect(screen.getAllByRole("button", { name: /Two/ })[0]).toHaveAttribute("aria-expanded", "true");
  });

  it("FlowCanvas reads as an ordered list with connections", () => {
    render(<FlowCanvas label="Workflow" nodes={[{ id: "a", x: 10, y: 10, title: "Trigger" }, { id: "b", x: 280, y: 10, title: "Send email", status: "done" }]} edges={[{ from: "a", to: "b" }]} />);
    expect(screen.getByRole("list", { name: "Workflow" })).toBeInTheDocument();
    expect(screen.getByText(/Then: Send email/)).toBeInTheDocument();
  });

  it("EyeTracker is decorative unless named; AsciiWave is a status", () => {
    render(<><EyeTracker /><EyeTracker label="Mascot" /><AsciiWave /></>);
    expect(screen.getByRole("img", { name: "Mascot" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });
});
