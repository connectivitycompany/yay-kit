import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CommentThread, CookieConsent, Leaderboard, NotificationCenter, Poll, addReply, type Comment } from "./community";
import { BoardingPass, HabitGrid, IngredientList, formatAmount, habitStreak, type Habit } from "./lifestyle";

const a = { name: "Gor M.", initials: "GM", tone: "tomato" as const };
const b = { name: "Sam Lee", initials: "SL", tone: "sky" as const };

describe("CommentThread", () => {
  it("replies inline, likes and collapses", async () => {
    const user = userEvent.setup();
    const H = () => {
      const [cs, setCs] = useState<Comment[]>([{ id: "c1", author: a, at: new Date(2026, 10, 1), text: "Love it", likes: 2, replies: [{ id: "c2", author: b, at: new Date(2026, 10, 2), text: "Same!" }] }]);
      return <CommentThread locale="en-US" comments={cs} onReply={(p, t) => setCs((x) => addReply(x, p, { id: `n${t}`, author: b, at: new Date(2026, 10, 3), text: t }))} />;
    };
    const { container } = render(<H />);
    expect(screen.getByRole("heading", { name: "Comments (2)" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Like Gor M.'s comment, 2 likes" }));
    expect(screen.getByRole("button", { name: "Like Gor M.'s comment, 3 likes" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Reply to Gor M." }));
    await user.keyboard("Thanks!");
    await user.click(screen.getAllByRole("button", { name: "Post" })[1]!);
    expect(screen.getByText("Thanks!")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Comments (3)" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hide replies" }));
    expect(screen.queryByText("Same!")).toBeNull();
    expect(screen.getByRole("button", { name: "Show 2 replies" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

describe("NotificationCenter", () => {
  it("says the unread count and marks read", async () => {
    const user = userEvent.setup();
    const read = vi.fn();
    render(<NotificationCenter locale="en-US" onRead={read} notifications={[{ id: "1", title: "New order", at: new Date() }, { id: "2", title: "Paid", at: new Date(), read: true }]} />);
    await user.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    await user.click(screen.getByRole("button", { name: /Unread: New order/ }));
    expect(read).toHaveBeenCalledWith("1");
    await user.click(screen.getByRole("tab", { name: "Unread (1)" }));
    expect(screen.queryByText("Paid")).toBeNull();
  });
});

describe("Poll", () => {
  it("votes and shows results in words", async () => {
    const user = userEvent.setup();
    const { container } = render(<Poll question="Best sticker?" locale="en-US" options={[{ id: "fox", label: "Fox", votes: 3 }, { id: "cat", label: "Cat", votes: 0 }]} />);
    expect(screen.getByRole("button", { name: "Vote" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Cat" }));
    await user.click(screen.getByRole("button", { name: "Vote" }));
    expect(screen.getByText(/Cat/).closest("li")).toHaveTextContent("Cat (your vote)25%, 1 vote");
    expect(screen.getByRole("status")).toHaveTextContent("4 votes · thanks for voting");
    await expectNoA11yViolations(container);
  });
});

describe("Leaderboard", () => {
  it("ranks, and always shows you", () => {
    const es = Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, name: `P${i}`, initials: "P", score: 100 - i * 10, me: i === 5, change: i === 5 ? -2 : undefined }));
    render(<Leaderboard entries={es} limit={3} unit="XP" locale="en-US" />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveAccessibleName("1. P0, 100 XP");
    expect(items[3]).toHaveAccessibleName("6. P5 (you), 50 XP, down 2");
  });
});

describe("CookieConsent", () => {
  it("says no as easily as yes, and lets you choose", async () => {
    const user = userEvent.setup();
    const decide = vi.fn();
    const { container } = render(<CookieConsent position="inline" onDecide={decide} />);
    await user.click(screen.getByRole("button", { name: "Only needed" }));
    expect(decide).toHaveBeenLastCalledWith(["needed"]);
    await user.click(screen.getByRole("button", { name: "Choose" }));
    await user.click(screen.getByRole("switch", { name: /Analytics/ }));
    await user.click(screen.getByRole("button", { name: "Save my choices" }));
    expect(decide).toHaveBeenLastCalledWith(["needed", "analytics"]);
    await expectNoA11yViolations(container);
  });
});

describe("lifestyle", () => {
  it("IngredientList rescales amounts with kitchen fractions", async () => {
    expect(formatAmount(1.5)).toBe("1½");
    expect(formatAmount(0.25)).toBe("¼");
    expect(formatAmount(333)).toBe("335");
    const user = userEvent.setup();
    const { container } = render(<IngredientList servings={2} locale="en-US" ingredients={[{ id: "f", amount: 0.5, unit: "cup", name: "flour" }, { id: "s", name: "salt", note: "a pinch" }]} />);
    expect(screen.getByRole("checkbox", { name: "½ cup flour" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "More servings" }));
    expect(screen.getByRole("checkbox", { name: "¾ cup flour" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
  it("HabitGrid names each day and counts streaks", async () => {
    expect(habitStreak(["2026-11-27", "2026-11-28"], new Date(2026, 10, 29))).toBe(2);
    const user = userEvent.setup();
    const H = () => {
      const [hs, setHs] = useState<Habit[]>([{ id: "r", name: "Read", done: ["2026-11-28"] }]);
      return <HabitGrid locale="en-US" end={new Date(2026, 10, 29)} habits={hs} onToggle={(id, iso, on) => setHs((x) => x.map((h) => (h.id === id ? { ...h, done: on ? [...h.done, iso] : h.done.filter((d) => d !== iso) } : h)))} />;
    };
    const { container } = render(<H />);
    const sun = screen.getByRole("checkbox", { name: "Read, Sunday, Nov 29" });
    await user.click(sun);
    expect(sun).toBeChecked();
    expect(screen.getByRole("row", { name: /Read/ })).toHaveTextContent("2 days in a row");
    await expectNoA11yViolations(container);
  });
  it("BoardingPass reads as a named ticket", () => {
    render(<BoardingPass carrier="Lemon Air" from={{ code: "EVN", name: "Yerevan" }} to={{ code: "TBS", name: "Tbilisi" }} passenger="Gor M." details={[["Seat", "14C"]]} code="LA123" status={{ label: "On time", tone: "ok" }} />);
    expect(screen.getByRole("article", { name: "Lemon Air ticket, Yerevan to Tbilisi" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ticket code LA123" })).toBeInTheDocument();
  });
});
