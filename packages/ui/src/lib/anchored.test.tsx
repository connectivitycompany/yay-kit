import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "../components/popover";

/** jsdom has no layout, so the test says when boxes change and whether the button is drawn. */
let checks: ((entries: never[]) => void)[] = [];
let drawn = true;

class FakeObserver {
  constructor(check: (entries: never[]) => void) {
    checks.push(check);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

const layoutChanges = () => act(() => checks.forEach((check) => check([])));

beforeEach(() => {
  checks = [];
  drawn = true;
  vi.stubGlobal("ResizeObserver", FakeObserver);
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockImplementation(() => (drawn ? [{}] : []) as unknown as DOMRectList);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const Menu = (props: { open?: boolean; onOpenChange?: (open: boolean) => void }) => (
  <DropdownMenu {...props}>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>One</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

describe("a popup whose button goes away", () => {
  it("closes, and can be opened again", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    layoutChanges();
    expect(screen.getByRole("menu")).toBeInTheDocument();
    drawn = false;
    layoutChanges();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    drawn = true;
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("asks a controlled menu to close", () => {
    const onOpenChange = vi.fn();
    render(<Menu open onOpenChange={onOpenChange} />);
    drawn = false;
    layoutChanges();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps the ref you pass to the trigger", () => {
    const ref = vi.fn();
    render(
      <Popover>
        <PopoverTrigger ref={ref}>Info</PopoverTrigger>
        <PopoverContent>Hello</PopoverContent>
      </Popover>,
    );
    expect(ref).toHaveBeenCalledWith(screen.getByRole("button", { name: "Info" }));
  });
});
