import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Checkbox } from "./checkbox";
import { Field } from "./field";
import { Input, Textarea } from "./input";
import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Switch } from "./switch";

describe("Field", () => {
  it("labels the control and describes it with the hint", () => {
    render(
      <Field label="Display name" hint="Friends will see this.">
        <Input />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Display name" });
    expect(input).toHaveAccessibleDescription("Friends will see this.");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("marks the control invalid and announces the error", () => {
    render(
      <Field label="Email" hint="Work email" error="Not an email yet.">
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Work email Not an email yet.");
    expect(screen.getByRole("alert")).toHaveTextContent("Not an email yet.");
  });

  it("passes required and disabled to the control", () => {
    render(
      <Field label="Name" required disabled>
        <Input />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: /Name/ });
    expect(input).toBeRequired();
    expect(input).toBeDisabled();
  });

  it("keeps the control's own aria-describedby", () => {
    render(
      <>
        <p id="extra">Extra help</p>
        <Field label="Bio" hint="Short">
          <Textarea aria-describedby="extra" />
        </Field>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Bio" })).toHaveAccessibleDescription(
      "Short Extra help",
    );
  });

  it("an explicit undefined prop does not erase the Field's state", () => {
    render(
      <Field label="Name" disabled required error="Oops">
        <Input disabled={undefined} required={undefined} aria-invalid={undefined} />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: /Name/ });
    expect(input).toBeDisabled();
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("Input works on its own without a Field", () => {
    render(<Input aria-label="Search" />);
    expect(screen.getByRole("textbox", { name: "Search" })).not.toHaveAttribute("id");
  });

  it("has no axe violations, including the error state", async () => {
    const { container } = render(
      <form>
        <Field label="Name" hint="Hint" required>
          <Input />
        </Field>
        <Field label="Email" error="Bad email">
          <Input type="email" />
        </Field>
        <Field label="Message">
          <Textarea />
        </Field>
      </form>,
    );
    await expectNoA11yViolations(container);
  });
});

describe("Checkbox", () => {
  it("toggles by click on its label and by Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <Checkbox id="news" onCheckedChange={onChange} />
        <Label htmlFor="news">Newsletter</Label>
      </>,
    );
    const box = screen.getByRole("checkbox", { name: "Newsletter" });
    expect(box).not.toBeChecked();

    await user.click(screen.getByText("Newsletter"));
    expect(box).toBeChecked();

    await user.keyboard(" ");
    expect(box).not.toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("supports the indeterminate state", () => {
    render(<Checkbox aria-label="Some" checked="indeterminate" />);
    expect(screen.getByRole("checkbox", { name: "Some" })).toHaveAttribute("aria-checked", "mixed");
  });
});

describe("Switch", () => {
  it("is a switch that flips on click", async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="Sounds" />);
    const sw = screen.getByRole("switch", { name: "Sounds" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
  });
});

describe("RadioGroup", () => {
  // jsdom can't replay the keydown→focus sequence Radix uses to auto-check on arrow,
  // so we check both halves: arrows move focus, Space selects. (Auto-check verified in Storybook.)
  it("moves focus with arrow keys and selects with Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup defaultValue="matte" aria-label="Finish" onValueChange={onValueChange}>
        <RadioGroupItem value="matte" aria-label="Matte" />
        <RadioGroupItem value="glossy" aria-label="Glossy" />
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "Matte" })).toBeChecked();
    await user.tab();
    expect(screen.getByRole("radio", { name: "Matte" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    const glossy = screen.getByRole("radio", { name: "Glossy" });
    expect(glossy).toHaveFocus();
    await user.keyboard(" ");
    expect(glossy).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("glossy");
  });
});

describe("RadioGroup after a mouse click", () => {
  it("selects with the first arrow key (works around a Radix quirk)", async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup defaultValue="matte" aria-label="Finish">
        <RadioGroupItem value="matte" aria-label="Matte" />
        <RadioGroupItem value="glossy" aria-label="Glossy" />
        <RadioGroupItem value="holo" aria-label="Holographic" />
      </RadioGroup>,
    );
    await user.click(screen.getByRole("radio", { name: "Holographic" }));
    await user.keyboard("{ArrowUp}");
    await waitFor(() => expect(screen.getByRole("radio", { name: "Glossy" })).toBeChecked());
    expect(screen.getByRole("radio", { name: "Glossy" })).toHaveFocus();
  });
});

describe("Select", () => {
  it("is labelled by its Field and picks an option with the keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Finish" hint="Pick one">
        <Select defaultValue="matte" onValueChange={onValueChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="matte">Matte</SelectItem>
            <SelectItem value="glossy">Glossy</SelectItem>
          </SelectContent>
        </Select>
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "Finish" });
    expect(trigger).toHaveAccessibleDescription("Pick one");
    expect(trigger).toHaveTextContent("Matte");

    trigger.focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Enter}");

    expect(onValueChange).toHaveBeenCalledWith("glossy");
    expect(trigger).toHaveTextContent("Glossy");
  });
});
