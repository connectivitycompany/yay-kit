import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BentoCard, OnboardingChecklist } from "./productivity";
import { SeatPicker, seatRows } from "./seats";
import { PostCard, StoryRing, StoryViewer, type Story } from "./social";
import { IncidentTimeline, UptimeBars, uptimePercent, type UptimeDay } from "./uptime";
import { AudioPlayer, NutritionBars, SleepChart, sleepTotals } from "./wellness";

const author = { name: "Ani Martirosyan", initials: "AM", tone: "tomato" as const, handle: "ani" };

describe("stories", () => {
  const stories: Story[] = [
    { id: "s1", author, items: [{ id: "a", content: <div />, label: "A lemon sticker on a laptop" }, { id: "b", content: <div />, label: "The print shop" }] },
    { id: "s2", author: { ...author, name: "Sam Lee", initials: "SL" }, seen: true, items: [{ id: "c", content: <div />, label: "Cats" }] },
  ];
  it("opens from the ring, steps with arrows and marks seen", async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    function H() {
      const [open, setOpen] = useState<number | null>(null);
      return (
        <>
          <StoryRing stories={stories} onOpenStory={setOpen} />
          <StoryViewer stories={stories} openIndex={open} onOpenIndexChange={setOpen} onSeen={seen} />
        </>
      );
    }
    render(<H />);
    expect(screen.getByRole("button", { name: "Sam Lee's story, 1 part, seen" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Ani Martirosyan's story/ }));
    expect(screen.getByRole("dialog", { name: "Ani Martirosyan's story, part 1 of 2" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "A lemon sticker on a laptop" })).toBeInTheDocument();
    expect(seen).toHaveBeenCalledWith("s1");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("img", { name: "The print shop" })).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog", { name: "Sam Lee's story, part 1 of 1" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("PostCard", () => {
  it("likes, saves, swipes photos and expands long text", async () => {
    const user = userEvent.setup();
    const onLike = vi.fn();
    const { container } = render(
      <PostCard
        locale="en-US"
        onLikeChange={onLike}
        post={{ id: "p", author, at: new Date(), likes: 1200, comments: 34, text: "x".repeat(200), media: [{ content: <div />, label: "Holo cats" }, { content: <div />, label: "Matte foxes" }] }}
      />,
    );
    expect(screen.getByRole("article", { name: "Ani Martirosyan's post" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Like, 1.2K likes" }));
    expect(onLike).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: /^Like, 1\.2K likes/ })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByRole("group", { name: "Photos, 2 of 2" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "more" }));
    expect(screen.getByRole("button", { name: "less" })).toHaveAttribute("aria-expanded", "true");
    await expectNoA11yViolations(container);
  });
});

describe("SeatPicker", () => {
  it("picks seats, skips taken ones and walks with arrows", async () => {
    const user = userEvent.setup();
    function H() {
      const [v, setV] = useState<string[]>([]);
      return <SeatPicker rows={seatRows(["aax_aa", "awa_av"])} value={v} onValueChange={setV} max={2} />;
    }
    const { container } = render(<H />);
    const a1 = screen.getByRole("button", { name: "Row A, seat 1, free" });
    await user.click(a1);
    expect(a1).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Row A, seat 3, taken" })).toHaveAttribute("aria-disabled", "true");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Row B, seat 1, free" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Row B, seat 2, wheelchair space" })).toHaveFocus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("button", { name: "Row B, seat 4, free" })).toHaveFocus(); // jumped the aisle
    await user.keyboard(" ");
    await user.click(screen.getByRole("button", { name: "Row B, seat 5, VIP, free" }));
    expect(screen.getByRole("status")).toHaveTextContent("You can pick up to 2 seats.");
    await expectNoA11yViolations(container);
  });
});

describe("wellness", () => {
  it("SleepChart totals and names the night", () => {
    const at = (h: number, m = 0) => new Date(2026, 10, 28, h, m);
    const segs = [
      { stage: "light" as const, start: at(23), end: at(23, 50) },
      { stage: "deep" as const, start: at(23, 50), end: new Date(2026, 10, 29, 1, 0) },
      { stage: "rem" as const, start: new Date(2026, 10, 29, 1, 0), end: new Date(2026, 10, 29, 1, 30) },
      { stage: "awake" as const, start: new Date(2026, 10, 29, 1, 30), end: new Date(2026, 10, 29, 1, 40) },
    ];
    expect(sleepTotals(segs)).toEqual({ awake: 10, rem: 30, light: 50, deep: 70 });
    render(<SleepChart title="Last night" segments={segs} locale="en-US" />);
    expect(screen.getByRole("img", { name: "Last night: 2h 30m asleep. Deep 1h 10m, light 0h 50m, REM 0h 30m, awake 0h 10m." })).toBeInTheDocument();
  });
  it("NutritionBars are meters that say when you're over", () => {
    render(<NutritionBars items={[{ label: "Protein", value: 90, goal: 120 }, { label: "Sugar", value: 60, goal: 50 }]} />);
    expect(screen.getByRole("meter", { name: "Protein" })).toHaveAttribute("aria-valuetext", "90g of 120g");
    expect(screen.getByRole("meter", { name: "Sugar" })).toHaveAttribute("aria-valuetext", "60g of 50g, over the goal");
  });
  it("AudioPlayer has a named group, play and a seek slider", () => {
    render(<AudioPlayer src="/a.mp3" title="Voice note" />);
    expect(screen.getByRole("group", { name: "Audio: Voice note" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Seek" })).toHaveAttribute("aria-valuetext", "0:00 of 0:00");
  });
});

describe("status", () => {
  const days: UptimeDay[] = Array.from({ length: 10 }, (_, i) => ({ date: new Date(2026, 10, 19 + i), status: i === 3 ? "down" : i === 6 ? "degraded" : "up", minutesDown: i === 3 ? 144 : i === 6 ? 60 : undefined, note: i === 3 ? "Database restart" : undefined }));
  it("UptimeBars works out uptime and reads days with arrows", async () => {
    expect(uptimePercent(days)).toBe(98.79); // (144 + 30) / 14400 lost
    const user = userEvent.setup();
    const { container } = render(<UptimeBars name="Website" days={days} locale="en-US" />);
    const strip = screen.getByRole("img", { name: /Website, last 10 days: 98\.79% uptime\. 1 outage, 1 slow day/ });
    strip.focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("status")).toHaveTextContent("Nov 22: Outage, 144 min — Database restart");
    await expectNoA11yViolations(container);
  });
  it("IncidentTimeline lists updates newest first", () => {
    render(
      <IncidentTimeline
        locale="en-US"
        incidents={[{ id: "i", title: "Slow checkout", impact: "major", updates: [{ at: new Date(2026, 10, 28, 9), stage: "investigating", text: "Looking into it." }, { at: new Date(2026, 10, 28, 10), stage: "resolved", text: "Fixed." }] }]}
      />,
    );
    const items = within(screen.getByRole("heading", { name: "Slow checkout" }).closest("li")!).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Resolved — Fixed.");
  });
});

describe("productivity", () => {
  it("OnboardingChecklist shows progress and opens the next step", async () => {
    const user = userEvent.setup();
    const act1 = vi.fn();
    const { container } = render(
      <OnboardingChecklist
        steps={[
          { id: "a", title: "Add your logo", done: true },
          { id: "b", title: "Add a product", done: false, description: "Start with your best seller.", action: { label: "Add product", onClick: act1 } },
          { id: "c", title: "Connect payments", done: false },
        ]}
        onDismiss={() => {}}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "Get set up" })).toHaveAttribute("aria-valuetext", "1 of 3 done");
    expect(screen.getByRole("button", { name: "Add a product" })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Add product" }));
    expect(act1).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
  it("BentoCard with href is one named link", () => {
    render(<BentoCard eyebrow="Revenue" value="$12k" caption="+18%" href="/revenue" />);
    expect(screen.getByRole("link", { name: "Revenue" })).toHaveAttribute("href", "/revenue");
  });
});

