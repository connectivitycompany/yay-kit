import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Checkbox,
  Field,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from "@yaykit/ui";

const meta = {
  title: "Forms/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-md flex-col gap-6"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FieldStates: Story = {
  name: "Field — states",
  render: () => (
    <>
      <Field label="Default" hint="A short hint under the input.">
        <Input placeholder="Type here…" />
      </Field>
      <Field label="Required" required>
        <Input placeholder="Can't be empty" />
      </Field>
      <Field label="With error" error="That doesn’t look like an email yet.">
        <Input type="email" defaultValue="hello@" />
      </Field>
      <Field label="Disabled" disabled>
        <Input defaultValue="Can’t touch this" />
      </Field>
    </>
  ),
};

export const TextareaStory: Story = {
  name: "Textarea",
  render: () => (
    <Field label="Message" hint="Grows as you type.">
      <Textarea placeholder="Your kit made me say yay…" />
    </Field>
  ),
};

export const Checkboxes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {[
        { id: "cb1", label: "Unchecked" },
        { id: "cb2", label: "Checked", checked: true },
        { id: "cb3", label: "Indeterminate", checked: "indeterminate" as const },
        { id: "cb4", label: "Disabled", disabled: true },
        { id: "cb5", label: "Invalid", invalid: true },
      ].map((c) => (
        <div key={c.id} className="flex items-center gap-3">
          <Checkbox
            id={c.id}
            defaultChecked={c.checked}
            disabled={c.disabled}
            aria-invalid={c.invalid || undefined}
          />
          <Label htmlFor={c.id}>{c.label}</Label>
        </div>
      ))}
    </div>
  ),
};

export const Switches: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-6">
        <Label htmlFor="sw1">Off</Label>
        <Switch id="sw1" />
      </div>
      <div className="flex items-center justify-between gap-6">
        <Label htmlFor="sw2">On</Label>
        <Switch id="sw2" defaultChecked />
      </div>
      <div className="flex items-center justify-between gap-6">
        <Label htmlFor="sw3">Disabled</Label>
        <Switch id="sw3" disabled />
      </div>
      <div dir="rtl" className="flex items-center justify-between gap-6">
        <Label htmlFor="sw4">من اليمين إلى اليسار</Label>
        <Switch id="sw4" defaultChecked />
      </div>
    </div>
  ),
};

export const Radios: Story = {
  render: () => (
    <RadioGroup defaultValue="glossy" aria-label="Finish">
      {["matte", "glossy", "holographic"].map((v) => (
        <div key={v} className="flex items-center gap-3">
          <RadioGroupItem value={v} id={`rg-${v}`} disabled={v === "holographic"} />
          <Label htmlFor={`rg-${v}`} className="capitalize">{v}</Label>
        </div>
      ))}
    </RadioGroup>
  ),
};

export const SelectStory: Story = {
  name: "Select",
  render: () => (
    <>
      <Field label="Sticker finish" hint="Holographic costs a little more.">
        <Select defaultValue="matte">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Classic</SelectLabel>
              <SelectItem value="matte">Matte</SelectItem>
              <SelectItem value="glossy">Glossy</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Fancy</SelectLabel>
              <SelectItem value="holo">Holographic</SelectItem>
              <SelectItem value="clear" disabled>Clear (sold out)</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field label="Country" error="Pick where we should ship.">
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose a country…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="am">Armenia</SelectItem>
            <SelectItem value="jp">Japan</SelectItem>
            <SelectItem value="ke">Kenya</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </>
  ),
};
