import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Waitlist, type WaitlistPlace } from "./waitlist";

const rewards = [{ friends: 1, label: "Skip ahead" }, { friends: 3, label: "Free month" }];
const field = () => screen.getByRole("textbox", { name: "Email" });
const join = () => screen.getByRole("button", { name: "Join the waitlist" });

describe("Waitlist", () => {
  it("checks the email first and puts focus back on the field", async () => {
    const user = userEvent.setup();
    const onJoin = vi.fn();
    const { container } = render(<Waitlist title="Soon" count={1284} locale="en-US" onJoin={onJoin} />);
    expect(screen.getByText("1,284 people are waiting")).toBeInTheDocument();
    expect(field()).not.toHaveFocus();
    await user.type(field(), "nope");
    await user.click(join());
    expect(screen.getByRole("alert")).toHaveTextContent("name@example.com");
    expect(field()).toHaveFocus();
    expect(onJoin).not.toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });

  it("joins once, then shows the ticket and moves focus to it", async () => {
    const user = userEvent.setup();
    let finish!: (p: WaitlistPlace) => void;
    const onJoin = vi.fn(() => new Promise<WaitlistPlace>((r) => (finish = r)));
    const { container } = render(<Waitlist title="Soon" locale="en-US" rewards={rewards} onJoin={onJoin} />);
    await user.type(field(), " a@b.co {Enter}{Enter}");
    expect(onJoin).toHaveBeenCalledTimes(1);
    expect(onJoin).toHaveBeenCalledWith("a@b.co");
    expect(screen.getByRole("button", { name: "Joining…" })).toHaveAttribute("aria-busy", "true");
    await act(async () => finish({ position: 1285, inviteUrl: "https://x.co/r" }));
    expect(screen.getByRole("heading", { name: "You're on the list" })).toHaveFocus();
    expect(screen.getByText("1,285")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Your invite link" })).toHaveValue("https://x.co/r");
    await expectNoA11yViolations(container);
  });

  it("shows a returned message, and a plain one when saving throws", async () => {
    const user = userEvent.setup();
    const onJoin = vi.fn().mockResolvedValueOnce("Already on the list.").mockRejectedValueOnce(new Error("offline"));
    render(<Waitlist title="Soon" onJoin={onJoin} />);
    await user.type(field(), "a@b.co{Enter}");
    expect(await screen.findByText("Already on the list.")).toBeInTheDocument();
    await user.click(join());
    expect(await screen.findByText("That didn't work. Please try again.")).toBeInTheDocument();
    expect(field()).toHaveValue("a@b.co");
  });

  it("opens on the ticket for someone who joined, without taking focus", () => {
    render(<Waitlist title="Soon" place={{ position: 3, invited: 1 }} rewards={rewards} onJoin={() => {}} />);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(document.body).toHaveFocus();
    const [first, second] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent("unlocked");
    expect(second).toHaveTextContent("3 friends");
  });
});
