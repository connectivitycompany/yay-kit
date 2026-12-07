import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { TokenMeter, InlineSuggestion, ResponsePanel, SourcePassage, diffWords } from "./ai-tools";

describe("diffWords", () => {
  it("finds added and removed words", () => {
    expect(diffWords("We are very happy to help you", "We are happy to help")).toEqual([
      { type: "same", text: "We are " },
      { type: "remove", text: "very " },
      { type: "same", text: "happy to help" },
      { type: "remove", text: " you" },
    ]);
  });
});

describe("InlineSuggestion", () => {
  it("shows changes in words and accepts", async () => {
    const onAccept = vi.fn();
    const { container } = render(<InlineSuggestion label="Shorter" original="We are very happy to help" suggestion="Happy to help" onAccept={onAccept} onReject={() => {}} onRetry={() => {}} />);
    expect(screen.getByRole("heading", { name: /Suggestion · Shorter/ })).toBeInTheDocument();
    expect(container.querySelector("del")).toHaveTextContent("[removed: We are very happy");
    expect(container.querySelector("ins")).toHaveTextContent("[added: Happy");
    await userEvent.click(screen.getByRole("button", { name: "Result" }));
    expect(container.querySelector("del")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(onAccept).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});

describe("ResponsePanel", () => {
  it("shows stats, votes and picks best", async () => {
    const onVerdict = vi.fn();
    const onBest = vi.fn();
    const { container } = render(<ResponsePanel model="Swift S" settings="temp 0.7" text="Hello there." locale="en-US" stats={{ firstTokenMs: 320, totalMs: 1800, tokensIn: 120, tokensOut: 40, cost: 0.000012 }} onVerdict={onVerdict} onBest={onBest} />);
    expect(screen.getByRole("article", { name: "Swift S" })).toBeInTheDocument();
    expect(screen.getByText("0.3 s")).toBeInTheDocument();
    expect(screen.getByText("120 in · 40 out")).toBeInTheDocument();
    expect(screen.getByText("$0.000012")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Good answer from Swift S" }));
    expect(onVerdict).toHaveBeenCalledWith("up");
    await userEvent.click(screen.getByRole("button", { name: "Pick as best: Swift S" }));
    expect(onBest).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
  it("shows errors", () => {
    render(<ResponsePanel model="Deep L" text="" error="Rate limited — try again in 20 s" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Rate limited");
  });
});

describe("TokenMeter", () => {
  it("says the total and when it's over", async () => {
    const { container, rerender } = render(<TokenMeter locale="en-US" limit={8000} parts={[{ label: "System", tokens: 400 }, { label: "Prompt", tokens: 1200 }]} />);
    expect(screen.getByRole("meter", { name: "Context used" })).toHaveAttribute("aria-valuetext", "1,600 of 8,000 tokens, 20%");
    await expectNoA11yViolations(container);
    rerender(<TokenMeter locale="en-US" limit={1000} parts={[{ label: "Prompt", tokens: 1200 }]} />);
    expect(screen.getByText(/over the limit/)).toBeInTheDocument();
  });
});

describe("SourcePassage", () => {
  it("marks the quote", async () => {
    const { container } = render(<SourcePassage index={1} title="Refund policy" location="Page 2" text="Refunds take 5 working days. We refund to the card you paid with." quote="5 working days" onOpen={() => {}} />);
    expect(container.querySelector("mark")).toHaveTextContent("[quoted: 5 working days]");
    expect(screen.getByRole("article", { name: /Refund policy/ })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
