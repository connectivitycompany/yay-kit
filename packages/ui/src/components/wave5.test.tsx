import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ContactCard, ExpenseSplit, LessonList, Quiz, ReviewSummary, WeatherCard, averageRating, settleUp, splitBalances, toVCard } from "./everyday";

describe("ReviewSummary", () => {
  it("averages, and filters by stars", async () => {
    expect(averageRating({ 5: 3, 1: 1 })).toBe(4);
    const user = userEvent.setup();
    const on = vi.fn();
    const { container } = render(<ReviewSummary locale="en-US" counts={{ 5: 30, 4: 10, 3: 0, 2: 0, 1: 0 }} onValueChange={on} />);
    expect(screen.getByRole("img", { name: "4.8 out of 5 stars" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show 4 stars: 10 reviews, 25%" }));
    expect(on).toHaveBeenCalledWith(4);
    expect(screen.getByRole("button", { name: /Show 3 stars/ })).toBeDisabled();
    await expectNoA11yViolations(container);
  });
});

describe("WeatherCard", () => {
  it("says the weather in words", async () => {
    const { container } = render(<WeatherCard locale="en-US" place="Tbilisi" now={{ temp: 9.4, kind: "partly", wind: 12 }} days={[{ date: new Date(2026, 11, 11), kind: "rain", high: 10, low: 3, rain: 70 }]} />);
    expect(screen.getByRole("heading", { name: "Tbilisi" })).toBeInTheDocument();
    expect(screen.getByText("Partly cloudy")).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveAccessibleName("Friday: Rain, high 10°, low 3°, 70% chance of rain");
    await expectNoA11yViolations(container);
  });
});

describe("ExpenseSplit", () => {
  const people = [{ id: "a", name: "Gor", initials: "A" }, { id: "b", name: "Sam", initials: "S" }, { id: "c", name: "Mia", initials: "M" }];
  const expenses = [{ id: "1", what: "Dinner", amount: 90, paidBy: "a" }, { id: "2", what: "Taxi", amount: 30, paidBy: "b", split: ["b", "c"] }];
  it("works out balances and the fewest payments", async () => {
    const bal = splitBalances(people, expenses);
    expect(bal).toEqual({ a: 60, b: -15, c: -45 });
    expect(settleUp(bal)).toEqual([{ from: "c", to: "a", amount: 45 }, { from: "b", to: "a", amount: 15 }]);
    const user = userEvent.setup();
    const settle = vi.fn();
    const { container } = render(<ExpenseSplit locale="en-US" currency="USD" people={people} expenses={expenses} onSettle={settle} />);
    expect(screen.getByText("Mia", { selector: "span.flex-1" }).closest("li")).toHaveTextContent("owes −$45.00");
    await user.click(screen.getByRole("button", { name: "Mark as paid: Mia to Gor" }));
    expect(settle).toHaveBeenCalledWith({ from: "c", to: "a", amount: 45 });
    render(<ExpenseSplit locale="en-US" title="After" people={people} expenses={[...expenses, { id: "p", what: "Payback", amount: 45, paidBy: "c", split: ["a"], kind: "payment" }]} />);
    expect(screen.getByRole("heading", { name: "After" }).parentElement).toHaveTextContent("$120.00 spent");
    await expectNoA11yViolations(container);
  });
});

describe("LessonList", () => {
  it("shows progress and locks lessons", async () => {
    const user = userEvent.setup();
    const pick = vi.fn();
    const { container } = render(
      <LessonList value="b" onValueChange={pick} modules={[{ id: "m", title: "Basics", lessons: [{ id: "a", title: "Hello", minutes: 3, state: "done" }, { id: "b", title: "Colours", minutes: 5, state: "current" }, { id: "c", title: "Final", minutes: 4, state: "locked", kind: "quiz" }] }]} />,
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "1 of 3 lessons done");
    expect(screen.getByRole("button", { name: /Colours, up next/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: /Final, locked, quiz/ })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Hello, done/ }));
    expect(pick).toHaveBeenCalledWith("a");
    await expectNoA11yViolations(container);
  });
});

describe("Quiz", () => {
  it("checks answers, explains and scores", async () => {
    const user = userEvent.setup();
    const finish = vi.fn();
    const { container } = render(<Quiz onFinish={finish} questions={[{ id: "1", question: "2 + 2?", options: ["3", "4"], answer: 1, explain: "Two pairs." }, { id: "2", question: "Sky colour?", options: ["Blue", "Green"], answer: 0 }]} />);
    await user.click(screen.getByRole("radio", { name: "3" }));
    await user.click(screen.getByRole("button", { name: "Check" }));
    expect(screen.getByRole("status")).toHaveTextContent("Not quite. Two pairs.");
    expect(screen.getByText("Right answer")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next question" }));
    expect(screen.getByRole("heading", { name: "Sky colour?" })).toHaveFocus();
    await user.click(screen.getByRole("radio", { name: "Blue" }));
    await user.click(screen.getByRole("button", { name: "Check" }));
    await user.click(screen.getByRole("button", { name: "See my score" }));
    expect(finish).toHaveBeenCalledWith(1, 2);
    expect(screen.getByText(/You got/)).toHaveTextContent("You got 1 of 2 right.");
    await expectNoA11yViolations(container);
  });
});

describe("ContactCard", () => {
  it("has real links and a vCard", async () => {
    expect(toVCard({ name: "Gor, M", phone: "+374 99 000000" })).toContain("FN:Gor\\, M");
    const { container } = render(<ContactCard name="Gor M." initials="GM" phone="+374 99 000 000" email="gor@example.com" />);
    expect(screen.getByRole("article", { name: "Gor M.'s contact card" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Call/ })).toHaveAttribute("href", "tel:+37499000000");
    expect(screen.getByRole("link", { name: /Email/ })).toHaveAttribute("href", "mailto:gor@example.com");
    await expectNoA11yViolations(container);
  });
});
