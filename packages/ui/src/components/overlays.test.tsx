import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Button } from "./button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Toaster, toast } from "./toast";
import { Tooltip } from "./tooltip";

describe("Dialog", () => {
  function renderDialog() {
    return render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Name your pack</DialogTitle>
          <DialogDescription>You can rename it later.</DialogDescription>
          <Input aria-label="Pack name" />
        </DialogContent>
      </Dialog>,
    );
  }

  it("opens, moves focus inside, and is labelled by its title", async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole("button", { name: "Open" }));

    const dialog = await screen.findByRole("dialog", { name: "Name your pack" });
    expect(dialog).toHaveAccessibleDescription("You can rename it later.");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    renderDialog();
    const trigger = screen.getByRole("button", { name: "Open" });
    await user.click(trigger);
    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("has no axe violations while open", async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole("button", { name: "Open" }));
    await expectNoA11yViolations(await screen.findByRole("dialog"));
  });
});

describe("Tabs", () => {
  it("switches panels with arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Design</TabsTrigger>
          <TabsTrigger value="b">Print</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Design panel</TabsContent>
        <TabsContent value="b">Print panel</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Design panel");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Print" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Print panel");
  });
});

describe("Tooltip", () => {
  it("shows its content when the trigger gets keyboard focus", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy link">
        <Button size="icon" aria-label="Copy">⧉</Button>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Copy link");
  });
});

describe("Popover", () => {
  it("opens on click and closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button>Share</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Share options">
          <Input aria-label="Link" />
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Share" });
    await user.click(trigger);
    expect(await screen.findByRole("dialog", { name: "Share options" })).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });
});

describe("DropdownMenu", () => {
  it("opens from the keyboard and runs the chosen item", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const onGrid = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
          <DropdownMenuItem tone="danger">Delete</DropdownMenuItem>
          <DropdownMenuCheckboxItem checked={false} onCheckedChange={onGrid}>
            Grid
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    screen.getByRole("button", { name: "Actions" }).focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole("menuitemcheckbox", { name: "Grid" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-tone", "danger");

    await user.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });
});

describe("Toast", () => {
  afterEach(() => {
    act(() => toast.dismiss());
  });

  it("renders toasts pushed with toast() and its helpers", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Pack published", { description: "12 stickers are live." });
    });
    expect(await screen.findByText("Pack published")).toBeInTheDocument();
    expect(screen.getByText("12 stickers are live.")).toBeInTheDocument();
    expect(screen.getByText("Pack published").closest("li")).toHaveAttribute("data-tone", "success");
  });

  it("runs the action and can be dismissed with the close button", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<Toaster />);
    act(() => {
      toast.danger("Upload failed", { action: { label: "Try again", onClick: retry } });
    });
    await user.click(await screen.findByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);

    act(() => {
      toast("Second");
    });
    const second = await screen.findByText("Second");
    const closeButtons = screen.getAllByRole("button", { name: "Dismiss" });
    await user.click(closeButtons[closeButtons.length - 1]!);
    await waitFor(() => expect(second).not.toBeInTheDocument(), { timeout: 2000 });
  });
});
