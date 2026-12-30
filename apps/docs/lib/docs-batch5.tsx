"use client";

import { useState, type ReactNode } from "react";
import {
  Avatar,
  AvatarFallback,
  Card,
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
  Switch,
  Label,
  toast,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const SearchIcon = () => <Svg><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 20 20" /></Svg>;
const MailIcon = () => <Svg><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></Svg>;
const TruckIcon = () => <Svg><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></Svg>;
const BoltIcon = () => <Svg><path d="M13 3 5 14h6l-1 7 8-11h-6Z" /></Svg>;
const StoreIcon = () => <Svg><path d="M4 9h16l-1-4H5ZM5 9v10h14V9M9 19v-5h6v5" /></Svg>;
const GiftIcon = () => <Svg><rect x="3" y="8" width="18" height="5" rx="1.5" /><path d="M5 13v7h14v-7M12 8v12M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0" /></Svg>;
const LeafIcon = () => <Svg><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7" /></Svg>;
const ListIcon = () => <Svg><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></Svg>;
const GridIcon = () => <Svg><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></Svg>;

const OtpDemo = () => {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "ok">("idle");
  return (
    <div className="flex flex-col gap-3">
      <Field label="Verification code" hint="We sent 6 digits to your phone." error={state === "idle" && code.length === 6 && code !== "123456" ? "That code doesn’t match. Try 123456." : undefined}>
        <PinInput
          value={code}
          onValueChange={(v) => {
            setCode(v);
            setState("idle");
          }}
          onComplete={(v) => {
            if (v === "123456") {
              setState("ok");
              toast.success("Verified. Yay!");
            }
          }}
          groupSize={3}
        />
      </Field>
    </div>
  );
};

const SegmentedDemo = () => {
  const [view, setView] = useState("grid");
  return (
    <div className="flex flex-col items-center gap-4">
      <SegmentedControl
        aria-label="View"
        value={view}
        onValueChange={setView}
        options={[
          { value: "list", label: <><ListIcon /> List</> },
          { value: "grid", label: <><GridIcon /> Grid</> },
          { value: "board", label: "Board" },
        ]}
      />
      <p className="text-sm text-fg-muted">Showing stickers as a <strong className="text-fg">{view}</strong>.</p>
    </div>
  );
};

const CheckboxCardsDemo = () => {
  const [extras, setExtras] = useState<Record<string, boolean>>({ gift: true });
  const items = [
    { id: "gift", title: "Gift wrap", description: "Kraft paper and a little ribbon.", meta: "+€2", icon: <GiftIcon /> },
    { id: "eco", title: "Plastic-free", description: "Paper sleeves instead of plastic.", meta: "Free", icon: <LeafIcon /> },
  ];
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      {items.map((i) => (
        <CheckboxCard
          key={i.id}
          title={i.title}
          description={i.description}
          meta={i.meta}
          icon={i.icon}
          checked={!!extras[i.id]}
          onCheckedChange={(v) => setExtras((p) => ({ ...p, [i.id]: v === true }))}
        />
      ))}
    </div>
  );
};

export const batch5Docs: Record<string, ComponentDoc> = {
  fieldset: {
    importLine: `import { Fieldset } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Group related fields",
        description: "The legend is stuck onto the frame like a label sticker.",
        code: `<Fieldset legend="Shipping address" description="Where should we send your stickers?">
  <Field label="Street"><Input /></Field>
  <Field label="City"><Input /></Field>
</Fieldset>`,
        align: "start",
        render: () => (
          <Fieldset legend="Shipping address" description="Where should we send your stickers?" className="w-full max-w-md">
            <Field label="Street"><Input autoComplete="street-address" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City"><Input autoComplete="address-level2" /></Field>
              <Field label="Postcode"><Input autoComplete="postal-code" /></Field>
            </div>
          </Fieldset>
        ),
      },
      {
        id: "disabled",
        title: "Disable everything at once",
        code: `<Fieldset legend="Billing" disabled>…</Fieldset>`,
        align: "start",
        render: () => (
          <Fieldset legend="Billing (same as shipping)" disabled className="w-full max-w-md">
            <Field label="Street"><Input defaultValue="12 Sticker Lane" /></Field>
            <div className="flex items-center gap-3">
              <Switch id="fs-save" />
              <Label htmlFor="fs-save">Save for next time</Label>
            </div>
          </Fieldset>
        ),
      },
    ],
    a11y: [
      "A real <fieldset> + <legend>: screen readers read the legend before each field inside.",
      "disabled on the fieldset disables every control inside natively.",
      "The description is linked with aria-describedby.",
    ],
    props: [
      { name: "legend", type: "ReactNode", description: "Required. The group's name." },
      { name: "description", type: "ReactNode", description: "Helper text under the legend." },
      { name: "disabled", type: "boolean", description: "Disable everything inside." },
    ],
  },

  "input-group": {
    importLine: `import { InputGroup, InputGroupInput, InputGroupAddon, InputGroupButton } from "@yaykit/ui";`,
    sections: [
      {
        id: "addons",
        title: "Text and icons",
        code: `<Field label="Website">
  <InputGroup>
    <InputGroupAddon>https://</InputGroupAddon>
    <InputGroupInput placeholder="yourshop" />
    <InputGroupAddon>.yay</InputGroupAddon>
  </InputGroup>
</Field>`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-sm gap-4">
            <Field label="Website">
              <InputGroup>
                <InputGroupAddon>https://</InputGroupAddon>
                <InputGroupInput placeholder="yourshop" />
                <InputGroupAddon>.yay</InputGroupAddon>
              </InputGroup>
            </Field>
            <Field label="Email">
              <InputGroup>
                <InputGroupAddon data-variant="icon"><MailIcon /></InputGroupAddon>
                <InputGroupInput type="email" placeholder="you@example.com" />
              </InputGroup>
            </Field>
          </div>
        ),
      },
      {
        id: "button",
        title: "With a button",
        code: `<InputGroup>
  <InputGroupAddon data-variant="icon"><SearchIcon /></InputGroupAddon>
  <InputGroupInput type="search" />
  <InputGroupButton>Search</InputGroupButton>
</InputGroup>`,
        align: "start",
        render: () => (
          <Field label="Search stickers" className="w-full max-w-sm">
            <InputGroup>
              <InputGroupAddon data-variant="icon"><SearchIcon /></InputGroupAddon>
              <InputGroupInput type="search" placeholder="cats, pizza, cacti…" />
              <InputGroupButton onClick={() => toast("Searching…")}>Search</InputGroupButton>
            </InputGroup>
          </Field>
        ),
      },
    ],
    a11y: [
      "InputGroupInput reads the Field like Input: label, hint and error are wired.",
      "Addons are plain text; if one matters (e.g. a currency), mention it in the label or hint too.",
      "The whole group shows the dashed focus ring when the input is focused.",
    ],
    props: [
      { name: "data-variant", type: `"icon"`, description: "On InputGroupAddon: no divider, for icons." },
      { name: "...props", type: "ComponentProps<\"input\">", description: "On InputGroupInput: any input attribute." },
    ],
  },

  "pin-input": {
    importLine: `import { PinInput } from "@yaykit/ui";`,
    sections: [
      {
        id: "otp",
        title: "One-time code",
        description: "Type, paste a whole code, or let the phone fill it from an SMS. Try 123456.",
        code: `<Field label="Verification code" hint="We sent 6 digits to your phone.">
  <PinInput value={code} onValueChange={setCode} onComplete={verify} groupSize={3} />
</Field>`,
        align: "start",
        render: () => <OtpDemo />,
      },
      {
        id: "masked",
        title: "Masked PIN",
        code: `<PinInput length={4} mask aria-label="PIN" />`,
        render: () => <PinInput length={4} mask aria-label="PIN" />,
      },
      {
        id: "alphanumeric",
        title: "Letters too",
        code: `<PinInput length={5} type="alphanumeric" aria-label="Voucher code" />`,
        render: () => <PinInput length={5} type="alphanumeric" aria-label="Voucher code" />,
      },
    ],
    a11y: [
      "A group named by the Field label (or aria-label); each slot is named “Character 2 of 6”.",
      "The first slot has autocomplete=\"one-time-code\" so phones can fill SMS codes.",
      "Backspace goes back, arrows and Home/End move between slots, paste fills them all.",
      "Always left-to-right, even in RTL pages, because codes are read that way.",
    ],
    props: [
      { name: "length", type: "number", default: "6", description: "Number of slots." },
      { name: "value / defaultValue", type: "string", description: "The code." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called on every change." },
      { name: "onComplete", type: "(value: string) => void", description: "Called when every slot is filled." },
      { name: "type", type: `"numeric" | "alphanumeric"`, default: `"numeric"`, description: "Allowed characters." },
      { name: "mask", type: "boolean", default: "false", description: "Hide characters." },
      { name: "groupSize", type: "number", description: "Add a gap every n slots." },
      { name: "slotLabel", type: "(i, total) => string", description: "Slot names, for translation." },
    ],
  },

  "checkbox-card": {
    importLine: `import { CheckboxCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "extras",
        title: "Order extras",
        description: "Unchosen cards lie flat; chosen ones peel up with a mint check.",
        code: `<CheckboxCard
  title="Gift wrap"
  description="Kraft paper and a little ribbon."
  meta="+€2"
  icon={<GiftIcon />}
  checked={gift}
  onCheckedChange={setGift}
/>`,
        render: () => <CheckboxCardsDemo />,
      },
    ],
    a11y: [
      "The whole card is one checkbox, named by its title and described by its description.",
      "Space toggles it; the check is a shape, not just colour.",
    ],
    props: [
      { name: "title", type: "ReactNode", description: "Required. The name." },
      { name: "description", type: "ReactNode", description: "Second line." },
      { name: "meta", type: "ReactNode", description: "Right-hand detail like a price." },
      { name: "icon", type: "ReactNode", description: "Shown on a small sticker." },
      { name: "checked / onCheckedChange", type: "boolean / (v) => void", description: "Same as Checkbox." },
    ],
  },

  "radio-card": {
    importLine: `import { RadioCardGroup, RadioCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "shipping",
        title: "Shipping speed",
        code: `<RadioCardGroup defaultValue="standard" aria-label="Shipping">
  <RadioCard value="standard" title="Standard" description="3–5 days" meta="Free" icon={<TruckIcon />} />
  <RadioCard value="express" title="Express" description="Next day" meta="€6" icon={<BoltIcon />} />
  <RadioCard value="pickup" title="Pick up" description="From our studio" meta="Free" icon={<StoreIcon />} />
</RadioCardGroup>`,
        render: () => (
          <RadioCardGroup defaultValue="standard" aria-label="Shipping" className="w-full">
            <RadioCard value="standard" title="Standard" description="3–5 working days" meta="Free" icon={<TruckIcon />} />
            <RadioCard value="express" title="Express" description="Next working day" meta="€6" icon={<BoltIcon />} />
            <RadioCard value="pickup" title="Pick up" description="From our studio" meta="Free" icon={<StoreIcon />} disabled />
          </RadioCardGroup>
        ),
      },
    ],
    a11y: ["A radiogroup: Tab enters once, arrow keys move and select.", "Each card is named by its title and described by its description."],
    props: [
      { name: "value / defaultValue", type: "string", description: "On RadioCardGroup: the chosen card." },
      { name: "onValueChange", type: "(value: string) => void", description: "On RadioCardGroup." },
      { name: "title / description / meta / icon", type: "ReactNode", description: "On RadioCard: content." },
    ],
  },

  "segmented-control": {
    importLine: `import { SegmentedControl } from "@yaykit/ui";`,
    sections: [
      {
        id: "view",
        title: "Switch a view",
        description: "One sticker slides to whichever option is picked.",
        code: `<SegmentedControl
  aria-label="View"
  value={view}
  onValueChange={setView}
  options={[
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "board", label: "Board" },
  ]}
/>`,
        render: () => <SegmentedDemo />,
      },
      {
        id: "small",
        title: "Small",
        code: `<SegmentedControl size="sm" options={…} />`,
        render: () => (
          <SegmentedControl
            size="sm"
            aria-label="Range"
            defaultValue="week"
            options={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "year", label: "Year" },
            ]}
          />
        ),
      },
    ],
    a11y: [
      "A radiogroup: Tab enters once, arrow keys move focus (and wrap), Space selects.",
      "Give it an aria-label.",
      "Use Tabs instead when each option shows a different panel of content.",
    ],
    props: [
      { name: "options", type: "{ value, label, disabled? }[]", description: "Required. The choices." },
      { name: "value / defaultValue", type: "string", description: "The chosen value." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called on change." },
      { name: "size", type: `"sm" | "md"`, default: `"md"`, description: "Height." },
    ],
  },

  "native-select": {
    importLine: `import { NativeSelect } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "The browser's own select",
        description: "Opens the phone's native picker. Great for long lists and forms that must work without JavaScript.",
        code: `<Field label="Country">
  <NativeSelect defaultValue="am">
    <option value="am">Armenia</option>
    <option value="jp">Japan</option>
  </NativeSelect>
</Field>`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-xs gap-4">
            <Field label="Country">
              <NativeSelect defaultValue="am">
                {[["am", "Armenia"], ["br", "Brazil"], ["de", "Germany"], ["jp", "Japan"], ["ke", "Kenya"]].map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Size" error="Please pick a size.">
              <NativeSelect defaultValue="">
                <option value="" disabled>Choose…</option>
                <option>Small</option>
                <option>Large</option>
              </NativeSelect>
            </Field>
          </div>
        ),
      },
    ],
    a11y: ["A real <select>, so every browser and screen reader already knows it.", "Reads the Field for its label, hint, error and disabled state."],
    props: [{ name: "...props", type: "ComponentProps<\"select\">", description: "Any native select attribute." }],
  },

  stat: {
    importLine: `import { Stat, StatLabel, StatValue, StatTrend, StatHelp } from "@yaykit/ui";`,
    sections: [
      {
        id: "dashboard",
        title: "A row of stats",
        code: `<Stat>
  <StatLabel>Stickers sold</StatLabel>
  <StatValue>12,480</StatValue>
  <StatTrend direction="up">18%</StatTrend>
  <StatHelp>vs. last month</StatHelp>
</Stat>`,
        align: "start",
        render: () => (
          <div className="grid w-full gap-5 sm:grid-cols-3">
            <Card className="gap-2">
              <Stat>
                <StatLabel>Stickers sold</StatLabel>
                <StatValue>12,480</StatValue>
                <StatTrend direction="up">18%</StatTrend>
                <StatHelp>vs. last month</StatHelp>
              </Stat>
            </Card>
            <Card tilt="right" className="gap-2">
              <Stat>
                <StatLabel>Returns</StatLabel>
                <StatValue>36</StatValue>
                <StatTrend direction="down" upIsGood={false}>9%</StatTrend>
                <StatHelp>Fewer is better</StatHelp>
              </Stat>
            </Card>
            <Card className="gap-2">
              <Stat>
                <StatLabel>Avg. rating</StatLabel>
                <StatValue>4.8</StatValue>
                <StatTrend direction="flat">0.0</StatTrend>
                <StatHelp>From 2,014 reviews</StatHelp>
              </Stat>
            </Card>
          </div>
        ),
      },
    ],
    a11y: [
      "The trend says “Up:” / “Down:” to screen readers, not just an arrow and a colour.",
      "upIsGood={false} flips the colours for things like costs, so green always means good news.",
    ],
    props: [
      { name: "direction", type: `"up" | "down" | "flat"`, description: "On StatTrend: arrow and wording." },
      { name: "upIsGood", type: "boolean", default: "true", description: "On StatTrend: which direction is green." },
    ],
    propsFor: "StatTrend",
  },

  status: {
    importLine: `import { Status } from "@yaykit/ui";`,
    sections: [
      {
        id: "tones",
        title: "Tones",
        code: `<Status tone="online" pulse>Online</Status>
<Status tone="away">Away</Status>
<Status tone="busy">Busy</Status>
<Status tone="offline">Offline</Status>`,
        render: () => (
          <>
            <Status tone="online" pulse>Online</Status>
            <Status tone="away">Away</Status>
            <Status tone="busy">Busy</Status>
            <Status tone="offline">Offline</Status>
            <Status tone="info">Syncing</Status>
          </>
        ),
      },
      {
        id: "avatar",
        title: "Next to a person",
        description: "hideLabel keeps the word for screen readers while showing just the dot.",
        code: `<Status tone="online" hideLabel>Online</Status>`,
        render: () => (
          <div className="flex items-center gap-3">
            <Avatar><AvatarFallback tone="sky">GM</AvatarFallback></Avatar>
            <div className="flex flex-col">
              <span className="font-display font-bold min-w-0 wrap-anywhere">Gor M.</span>
              <Status tone="online" size="sm" pulse>Online now</Status>
            </div>
          </div>
        ),
      },
    ],
    a11y: ["The label is always there (visible or screen-reader-only), so colour is never the only signal.", "The pulse stops under reduced motion."],
    props: [
      { name: "tone", type: `"online" | "busy" | "away" | "offline" | "info"`, description: "Required. Dot colour." },
      { name: "pulse", type: "boolean", default: "false", description: "Soft ring for live states." },
      { name: "hideLabel", type: "boolean", default: "false", description: "Screen-reader-only label." },
      { name: "size", type: `"sm" | "md"`, default: `"md"`, description: "Dot and text size." },
    ],
  },

  "data-list": {
    importLine: `import { DataList, DataListItem, DataListLabel, DataListValue } from "@yaykit/ui";`,
    sections: [
      {
        id: "spec",
        title: "Spec sheet",
        code: `<DataList>
  <DataListItem>
    <DataListLabel>Finish</DataListLabel>
    <DataListValue>Holographic</DataListValue>
  </DataListItem>
  …
</DataList>`,
        align: "start",
        render: () => (
          <DataList className="w-full max-w-lg">
            {[
              ["Pack", "Summer stickers"],
              ["Stickers", "12"],
              ["Finish", "Holographic vinyl"],
              ["Size", "5 × 5 cm each"],
              ["Status", <Status key="s" tone="online">Live in the shop</Status>],
            ].map(([l, v]) => (
              <DataListItem key={String(l)}>
                <DataListLabel>{l}</DataListLabel>
                <DataListValue>{v}</DataListValue>
              </DataListItem>
            ))}
          </DataList>
        ),
      },
      {
        id: "vertical",
        title: "Stacked",
        code: `<DataList orientation="vertical">…</DataList>`,
        align: "start",
        render: () => (
          <DataList orientation="vertical" className="w-full max-w-xs">
            <DataListItem>
              <DataListLabel>Designer</DataListLabel>
              <DataListValue>Gor M.</DataListValue>
            </DataListItem>
            <DataListItem>
              <DataListLabel>Published</DataListLabel>
              <DataListValue>27 November 2026</DataListValue>
            </DataListItem>
          </DataList>
        ),
      },
    ],
    a11y: ["Uses <dl>, <dt> and <dd>, so each label and value are announced as a pair."],
    props: [{ name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Side by side (from small screens up) or stacked." }],
  },
};
