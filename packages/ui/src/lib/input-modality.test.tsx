import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/dropdown-menu";

const Menu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>One</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
const trigger = () => screen.getByRole("button", { name: "Open" });
const closed = () => waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

describe("focus after closing", () => {
  it("comes back without a ring when a mouse opened the menu, even if Escape closed it", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(trigger()).toHaveFocus());
    expect(trigger()).toHaveAttribute("data-quiet-focus");
    await user.tab();
    expect(trigger()).not.toHaveAttribute("data-quiet-focus");
  });

  it("keeps the ring for keyboard users", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.tab();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(trigger()).toHaveFocus());
    expect(trigger()).not.toHaveAttribute("data-quiet-focus");
  });
});
