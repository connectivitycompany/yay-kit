import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CheckboxCard,
  DataList,
  DataListItem,
  DataListLabel,
  DataListValue,
  Field,
  Fieldset,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  NativeSelect,
  PinInput,
  RadioCard,
  RadioCardGroup,
  SegmentedControl,
  Stat,
  StatHelp,
  StatLabel,
  StatTrend,
  StatValue,
  Status,
} from "@yaykit/ui";

const meta = {
  title: "Batch 5/Overview",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-xl flex-col items-start gap-6"><Story /></div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FormsExtras: Story = {
  name: "Fieldset, Input Group, Native Select",
  render: () => (
    <Fieldset legend="Your shop" description="How people find you." className="w-full">
      <Field label="Website">
        <InputGroup>
          <InputGroupAddon>https://</InputGroupAddon>
          <InputGroupInput placeholder="yourshop" />
          <InputGroupButton>Check</InputGroupButton>
        </InputGroup>
      </Field>
      <Field label="Country">
        <NativeSelect defaultValue="am">
          <option value="am">Armenia</option>
          <option value="jp">Japan</option>
        </NativeSelect>
      </Field>
      <Field label="Shop name"><Input /></Field>
    </Fieldset>
  ),
};

export const Pins: Story = {
  name: "Pin Input",
  render: () => (
    <>
      <Field label="Code"><PinInput groupSize={3} defaultValue="1234" /></Field>
      <PinInput length={4} mask aria-label="PIN" />
    </>
  ),
};

export const ChoiceCards: Story = {
  name: "Checkbox Card, Radio Card, Segmented Control",
  render: () => (
    <>
      <CheckboxCard title="Gift wrap" description="Kraft paper and a ribbon." meta="+€2" defaultChecked />
      <RadioCardGroup defaultValue="std" aria-label="Shipping" className="w-full">
        <RadioCard value="std" title="Standard" description="3–5 days" meta="Free" />
        <RadioCard value="exp" title="Express" description="Next day" meta="€6" />
      </RadioCardGroup>
      <SegmentedControl aria-label="View" options={[{ value: "l", label: "List" }, { value: "g", label: "Grid" }, { value: "b", label: "Board" }]} />
    </>
  ),
};

export const Display: Story = {
  name: "Stat, Status, Data List",
  render: () => (
    <>
      <Stat>
        <StatLabel>Stickers sold</StatLabel>
        <StatValue>12,480</StatValue>
        <StatTrend direction="up">18%</StatTrend>
        <StatHelp>vs. last month</StatHelp>
      </Stat>
      <div className="flex gap-4">
        <Status tone="online" pulse>Online</Status>
        <Status tone="away">Away</Status>
        <Status tone="busy">Busy</Status>
      </div>
      <DataList className="w-full">
        <DataListItem><DataListLabel>Finish</DataListLabel><DataListValue>Holographic</DataListValue></DataListItem>
        <DataListItem><DataListLabel>Size</DataListLabel><DataListValue>5 × 5 cm</DataListValue></DataListItem>
      </DataList>
    </>
  ),
};
