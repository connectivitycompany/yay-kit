import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CancelFlow, ReferralCard, SavingsCalculator, TrialBanner, UpgradePrompt } from "./growth";

afterEach(() => vi.useRealTimers());

describe("UpgradePrompt", () => {
  it("makes the locked feature inert, and leaves only the feature once unlocked", async () => {
    const props = { title: "See reports", features: ["By day"], action: <button type="button">Upgrade</button>, children: <button type="button">Export</button> };
    const { container, rerender } = render(<UpgradePrompt {...props} />);
    expect(container.querySelector("[data-slot=upgrade-preview]")).toHaveAttribute("inert");
    expect(screen.getByRole("region", { name: "See reports" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
    rerender(<UpgradePrompt {...props} locked={false} />);
    expect(screen.queryByText("Upgrade")).toBeNull();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
  });
});

describe("TrialBanner", () => {
  const at = (iso: string) => vi.useFakeTimers({ now: new Date(iso) });
  const end = "2027-01-15T12:00:00Z";
  const stage = () => screen.queryByRole("region", { name: "Free trial" })?.getAttribute("data-stage");

  it("counts days, then hours, then says it's over, as time passes", () => {
    at("2027-01-06T12:00:00Z");
    render(<TrialBanner endsAt={end} startedAt="2027-01-01T12:00:00Z" locale="en-US" endedMessage="Your work is safe." />);
    expect(screen.getByText("9 days left in your trial")).toBeInTheDocument();
    expect(screen.getByText(/^Ends Friday/)).toBeInTheDocument();
    expect(stage()).toBe("calm");
    act(() => { vi.setSystemTime(new Date("2027-01-15T07:30:00Z")); vi.advanceTimersByTime(60_000); });
    expect(screen.getByText("5 hours left in your trial")).toBeInTheDocument();
    expect(stage()).toBe("soon");
    act(() => { vi.setSystemTime(new Date("2027-01-15T12:00:01Z")); vi.advanceTimersByTime(60_000); });
    expect(screen.getByText("Your trial has ended")).toBeInTheDocument();
    expect(screen.getByText("Your work is safe.")).toBeInTheDocument();
  });

  it("can be hidden early on, but comes back near the end", () => {
    at("2027-01-06T12:00:00Z");
    render(<TrialBanner endsAt={end} dismissible locale="en-US" />);
    fireEvent.click(screen.getByRole("button", { name: "Hide until it's nearly over" }));
    expect(stage()).toBeUndefined();
    act(() => { vi.setSystemTime(new Date("2027-01-13T13:00:00Z")); vi.advanceTimersByTime(60_000); });
    expect(stage()).toBe("soon");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("ReferralCard", () => {
  it("adds up what was earned and writes each friend's status", async () => {
    const { container } = render(
      <ReferralCard title="Give $10" url="https://x.co/r" youGet="$10" theyGet="$10" locale="en-US" labels={{ status: { joined: "Signed up" } }}
        friends={[{ id: "1", name: "Mia", status: "earned", amount: 10 }, { id: "2", name: "Sam", status: "earned", amount: 12.5 }, { id: "3", name: "Leo", status: "joined" }]} />,
    );
    expect(screen.getByText("$22.50")).toBeInTheDocument();
    const rows = within(screen.getByRole("list", { name: "Friends you invited" })).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Reward earned");
    expect(rows[2]).toHaveTextContent("Signed up");
    expect(screen.queryByRole("button", { name: "Share" })).toBeNull();
    await expectNoA11yViolations(container);
  });

  it("says so when nobody was invited", () => {
    render(<ReferralCard title="Give" url="https://x.co/r" youGet="$10" theyGet="$10" />);
    expect(screen.getByText(/Nobody yet/)).toBeInTheDocument();
    expect(screen.queryByText("Earned so far")).toBeNull();
  });
});

describe("CancelFlow", () => {
  const reasons = [{ id: "price", label: "Too much", offer: { title: "Half price?", accept: "Take it" } }, { id: "other", label: "Other" }];
  const click = (user: ReturnType<typeof userEvent.setup>, name: string) => user.click(screen.getByRole("button", { name }));

  it("cancels without a reason in two clicks, and shows no offer", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const { container } = render(<CancelFlow reasons={reasons} consequences="Ends 31 January." onCancel={onCancel} onAccept={() => {}} />);
    expect(document.body).toHaveFocus();
    await expectNoA11yViolations(container);
    await click(user, "Continue to cancel");
    expect(screen.getByRole("heading", { name: "Cancel your plan?" })).toHaveFocus();
    expect(screen.getByText("Ends 31 January.")).toBeInTheDocument();
    await click(user, "Cancel my plan");
    expect(onCancel).toHaveBeenCalledWith({ reason: null, note: "" });
    expect(await screen.findByRole("heading", { name: "Your plan is cancelled" })).toHaveFocus();
  });

  it("makes the offer for that reason, and declining leads to cancelling", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn().mockResolvedValueOnce("Card problem.").mockRejectedValueOnce(new Error("x")).mockResolvedValueOnce(undefined);
    render(<CancelFlow reasons={reasons} consequences="Ends soon." onCancel={onCancel} onAccept={() => {}} />);
    await user.click(screen.getByRole("radio", { name: "Too much" }));
    await user.type(screen.getByRole("textbox"), " bye ");
    await click(user, "Continue to cancel");
    expect(screen.getByRole("heading", { name: "Half price?" })).toHaveFocus();
    await click(user, "No thanks, continue");
    await click(user, "Cancel my plan");
    expect(await screen.findByRole("alert")).toHaveTextContent("Card problem.");
    await click(user, "Cancel my plan");
    expect(await screen.findByText("That didn't work. Please try again.")).toBeInTheDocument();
    await click(user, "Cancel my plan");
    expect(onCancel).toHaveBeenLastCalledWith({ reason: "price", note: "bye" });
    expect(await screen.findByRole("heading", { name: "Your plan is cancelled" })).toBeInTheDocument();
  });

  it("takes the offer, and skips offers nobody handles", async () => {
    const user = userEvent.setup();
    const onAccept = vi.fn();
    const { unmount } = render(<CancelFlow reasons={reasons} consequences="-" onCancel={() => {}} onAccept={onAccept} />);
    await user.click(screen.getByRole("radio", { name: "Too much" }));
    await click(user, "Continue to cancel");
    await click(user, "Take it");
    expect(onAccept).toHaveBeenCalledWith("price");
    expect(await screen.findByRole("heading", { name: "All set" })).toBeInTheDocument();
    unmount();
    render(<CancelFlow reasons={reasons} consequences="-" onCancel={() => {}} />);
    await user.click(screen.getByRole("radio", { name: "Too much" }));
    await click(user, "Continue to cancel");
    expect(screen.getByRole("heading", { name: "Cancel your plan?" })).toBeInTheDocument();
  });
});

describe("SavingsCalculator", () => {
  it("updates with the slider, is honest when nothing is saved, and is read out once", async () => {
    const { container } = render(
      <SavingsCalculator title="Save" locale="en-US" inputs={[{ id: "n", label: "People", min: 0, max: 100, step: 10, defaultValue: 20, format: (n) => `${n} people` }]} calculate={({ n = 0 }) => ({ before: n * 100, after: 1000 })} />,
    );
    const slider = screen.getByRole("slider", { name: "People" });
    expect(slider).toHaveAttribute("aria-valuetext", "20 people");
    expect(screen.getByText("$1,000", { selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await expectNoA11yViolations(container);
    vi.useFakeTimers();
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(screen.getByText("At this size you wouldn't save money yet.")).toBeInTheDocument();
    fireEvent.keyDown(slider, { key: "End" });
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(700));
    expect(screen.getByRole("status")).toHaveTextContent("You'd save each year: $9,000");
  });
});
