import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { CloseButton } from "./close-button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "./drawer";
import { Field } from "./field";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { NumberInput } from "./number-input";
import { PasswordInput } from "./password-input";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle";

describe("Toggle & ToggleGroup", () => {
  it("Toggle reports aria-pressed", async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label="Bold">B</Toggle>);
    const t = screen.getByRole("button", { name: "Bold" });
    expect(t).toHaveAttribute("aria-pressed", "false");
    await user.click(t);
    expect(t).toHaveAttribute("aria-pressed", "true");
  });

  it("single ToggleGroup keeps one item on and moves with arrows", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup type="single" defaultValue="left" aria-label="Alignment">
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("radio", { name: "Left" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Right" }));
    expect(screen.getByRole("radio", { name: "Right" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Left" })).not.toBeChecked();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Center" })).toHaveFocus();
  });

  it("multiple ToggleGroup lets several be pressed", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup type="multiple" aria-label="Style">
        <ToggleGroupItem value="b">Bold</ToggleGroupItem>
        <ToggleGroupItem value="i">Italic</ToggleGroupItem>
      </ToggleGroup>,
    );
    await user.click(screen.getByRole("button", { name: "Bold" }));
    await user.click(screen.getByRole("button", { name: "Italic" }));
    expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Italic" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ButtonGroup & CloseButton", () => {
  it("ButtonGroup is a labelled group", async () => {
    const { container } = render(
      <ButtonGroup aria-label="Zoom">
        <Button variant="paper">−</Button>
        <Button variant="paper">+</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "Zoom" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("CloseButton has a default name and can be renamed", () => {
    render(
      <>
        <CloseButton />
        <CloseButton aria-label="Dismiss tip" />
      </>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("type", "button");
    expect(screen.getByRole("button", { name: "Dismiss tip" })).toBeInTheDocument();
  });
});

describe("AlertDialog", () => {
  const renderAlert = (onConfirm = vi.fn()) => {
    render(
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>Delete pack</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete “Summer”?</AlertDialogTitle>
          <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    return onConfirm;
  };

  it("is an alertdialog that starts focus on Cancel", async () => {
    const user = userEvent.setup();
    renderAlert();
    await user.click(screen.getByRole("button", { name: "Delete pack" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Delete “Summer”?" });
    expect(dialog).toHaveAccessibleDescription("This can’t be undone.");
    expect(screen.getByRole("button", { name: "Keep it" })).toHaveFocus();
    await expectNoA11yViolations(dialog);
  });

  it("confirms with the action and closes", async () => {
    const user = userEvent.setup();
    const onConfirm = renderAlert();
    await user.click(screen.getByRole("button", { name: "Delete pack" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });
});

describe("Drawer", () => {
  it("opens as a dialog, closes on Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Filters</Button>
        </DrawerTrigger>
        <DrawerContent side="left">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow down stickers.</DrawerDescription>
        </DrawerContent>
      </Drawer>,
    );
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAttribute("data-side", "left");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});

describe("Collapsible", () => {
  it("toggles its content", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button>Show details</Button>
        </CollapsibleTrigger>
        <CollapsibleContent>Hidden details</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Show details" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Hidden details")).not.toBeInTheDocument();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden details")).toBeVisible();
  });
});

describe("HoverCard", () => {
  it("opens when the trigger is hovered", async () => {
    const user = userEvent.setup();
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger href="/u/amy">@amy</HoverCardTrigger>
        <HoverCardContent>Amy makes cat stickers.</HoverCardContent>
      </HoverCard>,
    );
    await user.hover(screen.getByRole("link", { name: "@amy" }));
    expect(await screen.findByText("Amy makes cat stickers.")).toBeInTheDocument();
  });
});

describe("NumberInput", () => {
  it("is a labelled spinbutton that steps with arrows and clamps to max", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Quantity">
        <NumberInput defaultValue={8} min={1} max={10} onValueChange={onValueChange} />
      </Field>,
    );
    const input = screen.getByRole("spinbutton", { name: "Quantity" });
    expect(input).toHaveAttribute("aria-valuenow", "8");
    expect(input).toHaveAttribute("aria-valuemax", "10");
    input.focus();
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(input).toHaveAttribute("aria-valuenow", "10");
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
    await user.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it("parses typed text on blur, snapping to the step", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [v, setV] = useState<number | null>(0);
      return (
        <>
          <NumberInput aria-label="Price" value={v} onValueChange={setV} step={0.5} min={0} max={100} />
          <output>{String(v)}</output>
        </>
      );
    };
    render(<Demo />);
    const input = screen.getByRole("spinbutton", { name: "Price" });
    await user.clear(input);
    await user.type(input, "12.3");
    fireEvent.blur(input);
    expect(screen.getByText("12.5")).toBeInTheDocument();
  });

  it("is disabled by a disabled Field", () => {
    render(
      <Field label="Qty" disabled>
        <NumberInput defaultValue={2} />
      </Field>,
    );
    expect(screen.getByRole("spinbutton", { name: "Qty" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  });
});

describe("PasswordInput", () => {
  it("shows and hides the password with a pressed-state toggle", async () => {
    const user = userEvent.setup();
    render(
      <Field label="Password">
        <PasswordInput defaultValue="stickers4ever" />
      </Field>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    const eye = screen.getByRole("button", { name: "Show password" });
    expect(eye).toHaveAttribute("aria-pressed", "false");
    await user.click(eye);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
  });
});
