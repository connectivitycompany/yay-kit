import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { FeedbackButton, GiftCardForm, ScoreSurvey, ScratchCard, WhatsNew } from "./engage";

const items = [
  { id: "c", title: "Third", date: "2026-12-18", href: "https://example.com/c" },
  { id: "b", title: "Second", date: "2026-12-11" },
  { id: "a", title: "First", date: "2026-12-02" },
];

describe("WhatsNew", () => {
  beforeEach(() => localStorage.clear());

  it("counts what's newer than the last seen, clears it on opening, and remembers", async () => {
    const user = userEvent.setup();
    localStorage.setItem("news", "a");
    const { unmount } = render(<WhatsNew items={items} storageKey="news" locale="en-US" />);
    await user.click(screen.getByRole("button", { name: /What's new.*2 unread/ }));
    const panel = screen.getByRole("dialog", { name: "What's new" });
    expect(panel.querySelectorAll("[data-unread]")).toHaveLength(2);
    expect(screen.getByText("December 18")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Third.*opens in a new tab/ })).toHaveAttribute("target", "_blank");
    await expectNoA11yViolations(panel);
    expect(localStorage.getItem("news")).toBe("c");
    unmount();
    render(<WhatsNew items={items} storageKey="news" />);
    expect(screen.getByRole("button", { name: "What's new" })).toBeInTheDocument();
  });

  it("leaves the seen id to you when you pass it", async () => {
    const user = userEvent.setup();
    const onSeen = vi.fn();
    render(<WhatsNew items={items} seenId="b" onSeen={onSeen} />);
    await user.click(screen.getByRole("button", { name: /1 unread/ }));
    expect(onSeen).toHaveBeenCalledWith("c");
  });
});

describe("FeedbackButton", () => {
  it("explains an empty message, keeps it when sending fails, then says thanks", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    render(<FeedbackButton onSend={onSend} />);
    await user.click(screen.getByRole("button", { name: "Feedback" }));
    await expectNoA11yViolations(screen.getByRole("dialog", { name: "Tell us what you think" }));
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Write a few words first.");
    expect(screen.getByRole("textbox", { name: "Your message" })).toHaveFocus();
    await user.click(screen.getByRole("radio", { name: "Bug" }));
    await user.type(screen.getByRole("textbox"), "It broke");
    const picture = new File(["x"], "screen.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Add a screenshot"), picture);
    expect(screen.getByText("screen.png")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("still here");
    expect(screen.getByRole("textbox")).toHaveValue("It broke");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenLastCalledWith({ kind: "bug", message: "It broke", image: picture });
    expect(await screen.findByText("Thank you!")).toHaveFocus();
  });

  it("keeps a half-written message when closed, and refuses a big picture", async () => {
    const user = userEvent.setup();
    render(<FeedbackButton onSend={() => {}} maxImageSize={2} />);
    await user.click(screen.getByRole("button", { name: "Feedback" }));
    await user.type(screen.getByRole("textbox"), "Half");
    await user.upload(screen.getByLabelText("Add a screenshot"), new File(["xxxx"], "big.png", { type: "image/png" }));
    expect(screen.getByRole("alert")).toHaveTextContent("too big");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Feedback" }));
    expect(screen.getByRole("textbox")).toHaveValue("Half");
  });
});

describe("ScoreSurvey", () => {
  it("asks a follow-up that fits, and sends both answers", async () => {
    const user = userEvent.setup();
    const onScore = vi.fn();
    const onSubmit = vi.fn();
    const { container } = render(<ScoreSurvey question="Recommend us?" onScore={onScore} onSubmit={onSubmit} />);
    expect(screen.getAllByRole("radio")).toHaveLength(11);
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    await user.click(screen.getByRole("radio", { name: "0" }));
    expect(screen.getByRole("textbox", { name: /What went wrong/ })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "10" }));
    expect(onScore.mock.calls).toEqual([[0], [10]]);
    await user.type(screen.getByRole("textbox", { name: /like most/ }), "Stickers");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).toHaveBeenCalledWith({ score: 10, comment: "Stickers" });
    expect(await screen.findByText("Thank you, that helps.")).toHaveFocus();
  });
});

describe("ScratchCard", () => {
  it("hides the prize until it's revealed with the button, once", async () => {
    const user = userEvent.setup();
    const onReveal = vi.fn();
    const { container } = render(<ScratchCard onReveal={onReveal}><p>20% off</p></ScratchCard>);
    const prize = screen.getByText("20% off").parentElement!;
    expect(prize).toHaveAttribute("inert");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Show it without scratching" }));
    expect(prize).not.toHaveAttribute("inert");
    expect(prize).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Revealed");
    expect(onReveal).toHaveBeenCalledTimes(1);
  });

  it("starts open without announcing it", () => {
    render(<ScratchCard defaultRevealed><p>Prize</p></ScratchCard>);
    expect(screen.getByText("Prize").parentElement).not.toHaveAttribute("inert");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});

describe("GiftCardForm", () => {
  it("checks the other amount, shows it on the card, and adds it", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const { container } = render(<GiftCardForm brand="Yay" locale="en-US" onAdd={onAdd} />);
    const preview = screen.getByRole("group", { name: "Preview" });
    expect(preview).toHaveTextContent("$25");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("radio", { name: "Other amount" }));
    const other = screen.getByRole("textbox", { name: "Other amount" });
    await user.type(other, "5");
    await user.click(screen.getByRole("button", { name: /Add to cart/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("from $10 to $500");
    expect(other).toHaveFocus();
    expect(onAdd).not.toHaveBeenCalled();
    await user.clear(other);
    await user.type(other, "72,5");
    expect(preview).toHaveTextContent("$72.50");
    await user.click(screen.getByRole("radio", { name: "Waves" }));
    await user.type(screen.getByRole("textbox", { name: "To" }), "Mia ");
    await user.click(screen.getByRole("button", { name: "Add to cart · $72.50" }));
    expect(onAdd).toHaveBeenCalledWith({ amount: 72.5, design: "waves", to: "Mia", from: "", message: "" });
    await act(async () => {});
    fireEvent.click(screen.getByRole("radio", { name: "$50" }));
    expect(preview).toHaveTextContent("$50");
  });
});
