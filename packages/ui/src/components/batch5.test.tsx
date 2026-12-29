import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { CheckboxCard, RadioCard, RadioCardGroup } from "./choice-cards";
import { DataList, DataListItem, DataListLabel, DataListValue } from "./data-list";
import { Field } from "./field";
import { Fieldset } from "./fieldset";
import { Input } from "./input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";
import { NativeSelect } from "./native-select";
import { PinInput } from "./pin-input";
import { SegmentedControl } from "./segmented-control";
import { Stat, StatHelp, StatLabel, StatTrend, StatValue } from "./stat";
import { Status } from "./status";

describe("Fieldset", () => {
  it("names the group by its legend and disables every control inside", async () => {
    const { container } = render(
      <Fieldset legend="Shipping address" description="Where should we send it?" disabled>
        <Field label="Street">
          <Input />
        </Field>
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "Shipping address" });
    expect(group).toHaveAccessibleDescription("Where should we send it?");
    expect(screen.getByRole("textbox", { name: "Street" })).toBeDisabled();
    await expectNoA11yViolations(container);
  });
});

describe("InputGroup", () => {
  it("wires the Field label to the inner input and keeps its button", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(
      <Field label="Website" hint="Your shop URL">
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <InputGroupInput defaultValue="yaykit.dev" />
          <InputGroupButton onClick={onCopy}>Copy</InputGroupButton>
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Website" });
    expect(input).toHaveAccessibleDescription("Your shop URL");
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopy).toHaveBeenCalled();
  });
});

describe("NativeSelect", () => {
  it("is a labelled combobox that changes value", async () => {
    const user = userEvent.setup();
    render(
      <Field label="Country">
        <NativeSelect defaultValue="am">
          <option value="am">Armenia</option>
          <option value="jp">Japan</option>
        </NativeSelect>
      </Field>,
    );
    const select = screen.getByRole("combobox", { name: "Country" });
    await user.selectOptions(select, "jp");
    expect(select).toHaveValue("jp");
  });
});

describe("PinInput", () => {
  it("is labelled by its Field, auto-advances, and fires onComplete", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <Field label="Verification code">
        <PinInput length={4} onComplete={onComplete} />
      </Field>,
    );
    expect(screen.getByRole("group", { name: "Verification code" })).toBeInTheDocument();
    const first = screen.getByRole("textbox", { name: "Character 1 of 4" });
    expect(first).toHaveAttribute("autocomplete", "one-time-code");
    await user.click(first);
    await user.keyboard("12a34");
    expect(screen.getByRole("textbox", { name: "Character 4 of 4" })).toHaveValue("4");
    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("fills every slot from a paste and goes back with Backspace", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [v, setV] = useState("");
      return (
        <>
          <PinInput aria-label="Code" length={6} value={v} onValueChange={setV} />
          <output>{v || "empty"}</output>
        </>
      );
    };
    render(<Demo />);
    await user.click(screen.getByRole("textbox", { name: "Character 1 of 6" }));
    await user.paste("98-76-54");
    expect(screen.getByText("987654")).toBeInTheDocument();
    // a full code lets go of focus; come back to the last slot to edit
    expect(document.activeElement).toBe(document.body);
    await user.click(screen.getByRole("textbox", { name: "Character 6 of 6" }));
    await user.keyboard("{Backspace}{Backspace}");
    expect(screen.getByText("9876")).toBeInTheDocument();
  });
});

describe("CheckboxCard & RadioCard", () => {
  it("CheckboxCard is a checkbox named by its title", async () => {
    const user = userEvent.setup();
    render(<CheckboxCard title="Gift wrap" description="We add a ribbon." meta="+€2" />);
    const card = screen.getByRole("checkbox", { name: "Gift wrap" });
    expect(card).toHaveAccessibleDescription("We add a ribbon.");
    await user.click(card);
    expect(card).toBeChecked();
  });

  it("RadioCards act as one radio group", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <RadioCardGroup defaultValue="std" aria-label="Shipping">
        <RadioCard value="std" title="Standard" description="3–5 days" />
        <RadioCard value="exp" title="Express" description="Next day" />
      </RadioCardGroup>,
    );
    expect(screen.getByRole("radio", { name: "Standard" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Express" }));
    expect(screen.getByRole("radio", { name: "Express" })).toBeChecked();
    await expectNoA11yViolations(container);
  });
});

describe("SegmentedControl", () => {
  it("is a radiogroup that moves focus with arrows and selects with Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="View"
        defaultValue="list"
        onValueChange={onValueChange}
        options={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid" },
          { value: "board", label: "Board" },
        ]}
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "View" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "List" })).toBeChecked();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Grid" })).toHaveFocus();
    await user.keyboard(" ");
    expect(onValueChange).toHaveBeenLastCalledWith("grid");
    expect(screen.getByRole("radio", { name: "Grid" })).toBeChecked();
  });
});

describe("Stat, Status, DataList", () => {
  it("Stat trend announces its direction in words", () => {
    render(
      <Stat>
        <StatLabel>Stickers sold</StatLabel>
        <StatValue>12,480</StatValue>
        <StatTrend direction="up">18%</StatTrend>
        <StatHelp>vs. last month</StatHelp>
      </Stat>,
    );
    expect(screen.getByText("12,480")).toBeInTheDocument();
    expect(screen.getByText("Up:", { exact: false })).toHaveClass("sr-only");
  });

  it("Status keeps a label even when hidden visually", () => {
    render(<Status tone="online" hideLabel>Online</Status>);
    expect(screen.getByText("Online")).toHaveClass("sr-only");
  });

  it("DataList renders term/definition pairs", async () => {
    const { container } = render(
      <DataList>
        <DataListItem>
          <DataListLabel>Finish</DataListLabel>
          <DataListValue>Holographic</DataListValue>
        </DataListItem>
      </DataList>,
    );
    expect(screen.getByRole("term")).toHaveTextContent("Finish");
    expect(screen.getByRole("definition")).toHaveTextContent("Holographic");
    await expectNoA11yViolations(container);
  });
});
