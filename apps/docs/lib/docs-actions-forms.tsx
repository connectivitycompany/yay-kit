"use client";

import { useState } from "react";
import {
  Button,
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
  Spinner,
  Switch,
  Textarea,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" /></svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
);

const SwitchControlled = () => {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center gap-4">
      <Label htmlFor="sw-demo">Sound effects</Label>
      <Switch id="sw-demo" checked={on} onCheckedChange={setOn} />
      <span className="w-8 font-display font-bold text-fg-muted">{on ? "On" : "Off"}</span>
    </div>
  );
};

const CheckboxParent = () => {
  const [items, setItems] = useState({ stickers: true, posters: false, pins: false });
  const values = Object.values(items);
  const all = values.every(Boolean);
  const some = values.some(Boolean);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Checkbox
          id="cb-all"
          checked={all ? true : some ? "indeterminate" : false}
          onCheckedChange={(v) => setItems({ stickers: !!v, posters: !!v, pins: !!v })}
        />
        <Label htmlFor="cb-all">Everything</Label>
      </div>
      <div className="ms-8 flex flex-col gap-3">
        {(Object.keys(items) as (keyof typeof items)[]).map((k) => (
          <div key={k} className="flex items-center gap-3">
            <Checkbox id={`cb-${k}`} checked={items[k]} onCheckedChange={(v) => setItems((p) => ({ ...p, [k]: !!v }))} />
            <Label htmlFor={`cb-${k}`} className="capitalize">{k}</Label>
          </div>
        ))}
      </div>
    </div>
  );
};

export const actionsFormsDocs: Record<string, ComponentDoc> = {
  button: {
    importLine: `import { Button } from "@yaykit/ui";`,
    sections: [
      {
        id: "variants",
        title: "Variants",
        description: "Solid is the main action. Use one per area; the others support it.",
        code: `<Button>Solid</Button>
<Button variant="sunny">Sunny</Button>
<Button variant="mint">Mint</Button>
<Button variant="paper">Paper</Button>
<Button variant="ghost">Ghost</Button>`,
        render: () => (
          <>
            <Button>Solid</Button>
            <Button variant="sunny" tilt="right">Sunny</Button>
            <Button variant="mint">Mint</Button>
            <Button variant="paper" tilt="right">Paper</Button>
            <Button variant="ghost">Ghost</Button>
          </>
        ),
      },
      {
        id: "sizes",
        title: "Sizes",
        description: "md is 44px tall, the comfortable touch size. Use sm only in dense layouts.",
        code: `<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`,
        render: () => (
          <>
            <Button size="sm">Small</Button>
            <Button size="md" variant="sunny">Medium</Button>
            <Button size="lg" variant="mint" tilt="right">Large</Button>
          </>
        ),
      },
      {
        id: "tilt",
        title: "Tilt",
        description: "Which way the sticker leans when it peels up. Mix them in a row so it looks hand-placed.",
        code: `<Button tilt="left">Left</Button>
<Button tilt="right">Right</Button>
<Button tilt="none">None</Button>`,
        render: () => (
          <>
            <Button variant="paper" tilt="left">Left</Button>
            <Button variant="paper" tilt="right">Right</Button>
            <Button variant="paper" tilt="none">None</Button>
          </>
        ),
      },
      {
        id: "states",
        title: "Loading and disabled",
        code: `<Button disabled aria-busy="true">
  <Spinner size="sm" label="Saving" />
  Saving…
</Button>
<Button disabled>Disabled</Button>`,
        render: () => (
          <>
            <Button variant="sunny" disabled aria-busy="true">
              <Spinner size="sm" label="Saving" />
              Saving…
            </Button>
            <Button disabled>Disabled</Button>
          </>
        ),
      },
      {
        id: "as-link",
        title: "As a link",
        description: "asChild passes the button styles to your own element, such as a Next.js Link.",
        code: `<Button asChild>
  <Link href="/components">Browse components</Link>
</Button>`,
        render: () => (
          <Button asChild>
            <a href="/components">Browse components</a>
          </Button>
        ),
      },
    ],
    a11y: [
      "Renders a real <button> with type=\"button\" by default, so it never submits a form by accident.",
      "Activates with Enter and Space; the dashed cut-line focus ring shows for keyboard users only.",
      "The hover tilt and lift switch off when the user prefers reduced motion.",
      "When loading, add aria-busy and keep a text label next to the spinner.",
    ],
    props: [
      { name: "variant", type: `"solid" | "sunny" | "mint" | "paper" | "ghost"`, default: `"solid"`, description: "Colour and weight." },
      { name: "size", type: `"sm" | "md" | "lg" | "icon"`, default: `"md"`, description: "Height and padding." },
      { name: "tilt", type: `"left" | "right" | "none"`, default: `"left"`, description: "Lean direction on hover." },
      { name: "asChild", type: "boolean", default: "false", description: "Style your own child element instead of a <button>." },
      { name: "...props", type: "ComponentProps<\"button\">", description: "Any native button attribute." },
    ],
  },

  "icon-button": {
    importLine: `import { Button } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Icon buttons",
        description: "Button with size=\"icon\". Always give it an aria-label: the icon alone says nothing to a screen reader.",
        code: `<Button size="icon" variant="sunny" aria-label="Add to favourites">
  <StarIcon />
</Button>
<Button size="icon" variant="paper" aria-label="New pack">
  <PlusIcon />
</Button>`,
        render: () => (
          <>
            <Button size="icon" variant="sunny" aria-label="Add to favourites"><Star /></Button>
            <Button size="icon" variant="paper" tilt="right" aria-label="New pack"><Plus /></Button>
            <Button size="icon" aria-label="Add"><Plus /></Button>
            <Button size="icon" variant="ghost" aria-label="Favourite"><Star /></Button>
          </>
        ),
      },
      {
        id: "round",
        title: "Round",
        code: `<Button size="icon" className="rounded-full" aria-label="Add">
  <PlusIcon />
</Button>`,
        render: () => (
          <>
            <Button size="icon" variant="mint" className="rounded-full" aria-label="Add"><Plus /></Button>
            <Button size="icon" variant="sunny" tilt="right" className="rounded-full" aria-label="Star"><Star /></Button>
          </>
        ),
      },
    ],
    a11y: [
      "aria-label is required — it becomes the button's name.",
      "44×44px by default, the minimum comfortable touch target.",
      "Pair with a Tooltip when the icon's meaning isn't obvious.",
    ],
    props: [
      { name: "size", type: `"icon"`, description: "Makes the button square." },
      { name: "aria-label", type: "string", description: "Required. What the button does." },
    ],
  },

  field: {
    importLine: `import { Field, Input } from "@yaykit/ui";`,
    sections: [
      {
        id: "hint",
        title: "With a hint",
        code: `<Field label="Display name" hint="This is what friends will see." required>
  <Input placeholder="Sunny McSticker" />
</Field>`,
        align: "start",
        render: () => (
          <Field label="Display name" hint="This is what friends will see." required className="w-full max-w-sm">
            <Input placeholder="Sunny McSticker" />
          </Field>
        ),
      },
      {
        id: "error",
        title: "With an error",
        description: "Pass error and the control is marked invalid; the message is announced right away.",
        code: `<Field label="Email" error="That doesn’t look like an email yet.">
  <Input type="email" defaultValue="hello@" />
</Field>`,
        align: "start",
        render: () => (
          <Field label="Email" error="That doesn’t look like an email yet." className="w-full max-w-sm">
            <Input type="email" defaultValue="hello@" />
          </Field>
        ),
      },
      {
        id: "any-control",
        title: "Works with any control",
        description: "Input, Textarea and Select read the Field automatically. For your own controls, use useFieldControl().",
        code: `<Field label="Finish">
  <Select defaultValue="matte">
    <SelectTrigger><SelectValue /></SelectTrigger>
    <SelectContent>…</SelectContent>
  </Select>
</Field>`,
        align: "start",
        render: () => (
          <Field label="Finish" hint="Holographic costs a little more." className="w-full max-w-sm">
            <Select defaultValue="matte">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="matte">Matte</SelectItem>
                <SelectItem value="glossy">Glossy</SelectItem>
                <SelectItem value="holo">Holographic</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        ),
      },
    ],
    a11y: [
      "Generates an id and links the label with htmlFor.",
      "Hint and error are linked with aria-describedby, so they're read with the control.",
      "error sets aria-invalid and renders with role=\"alert\"; an icon is shown too, so colour isn't the only signal.",
      "required shows a * and sets the native required attribute.",
    ],
    props: [
      { name: "label", type: "ReactNode", description: "Required. The visible label." },
      { name: "hint", type: "ReactNode", description: "Helper text under the control." },
      { name: "error", type: "ReactNode", description: "Marks the control invalid and shows this message." },
      { name: "required", type: "boolean", default: "false", description: "Adds * and the required attribute." },
      { name: "disabled", type: "boolean", default: "false", description: "Disables the control and dims the field." },
      { name: "id", type: "string", description: "Override the generated id." },
    ],
  },

  label: {
    importLine: `import { Label } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Label a control",
        description: "Clicking the label toggles or focuses its control.",
        code: `<Checkbox id="terms" />
<Label htmlFor="terms">I like stickers</Label>`,
        render: () => (
          <div className="flex items-center gap-3">
            <Checkbox id="lbl-terms" />
            <Label htmlFor="lbl-terms">I like stickers</Label>
          </div>
        ),
      },
    ],
    a11y: ["A real <label>: clicking it activates the control.", "Dims automatically when the control before it (peer) is disabled."],
    props: [{ name: "htmlFor", type: "string", description: "The id of the control it names." }],
  },

  input: {
    importLine: `import { Input } from "@yaykit/ui";`,
    sections: [
      {
        id: "types",
        title: "Types",
        code: `<Input placeholder="Your name" />
<Input type="email" placeholder="you@example.com" />
<Input type="search" placeholder="Search…" />
<Input type="file" />`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-sm gap-3">
            <Input aria-label="Name" placeholder="Your name" />
            <Input aria-label="Email" type="email" placeholder="you@example.com" />
            <Input aria-label="Search" type="search" placeholder="Search…" />
            <Input aria-label="File" type="file" />
          </div>
        ),
      },
      {
        id: "states",
        title: "States",
        code: `<Input aria-invalid="true" defaultValue="Oops" />
<Input disabled defaultValue="Can’t touch this" />`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-sm gap-3">
            <Input aria-label="Invalid" aria-invalid="true" defaultValue="Oops" />
            <Input aria-label="Disabled" disabled defaultValue="Can’t touch this" />
          </div>
        ),
      },
    ],
    a11y: [
      "Always give it a name: wrap it in Field, or add aria-label.",
      "Text is 16px so phones don't zoom in on focus.",
      "Focus shows a dashed cut line plus a darker border.",
    ],
    props: [{ name: "...props", type: "ComponentProps<\"input\">", description: "Any native input attribute." }],
  },

  textarea: {
    importLine: `import { Textarea } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Grows as you type",
        description: "It starts at about four lines and grows up to 20rem, then scrolls.",
        code: `<Field label="Message">
  <Textarea placeholder="Your kit made me say yay…" />
</Field>`,
        align: "start",
        render: () => (
          <Field label="Message" className="w-full max-w-md">
            <Textarea placeholder="Your kit made me say yay…" />
          </Field>
        ),
      },
    ],
    a11y: ["Same naming rules as Input.", "Users can still resize it vertically."],
    props: [{ name: "...props", type: "ComponentProps<\"textarea\">", description: "Any native textarea attribute." }],
  },

  checkbox: {
    importLine: `import { Checkbox } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Basic",
        code: `<Checkbox id="news" defaultChecked />
<Label htmlFor="news">Send me the changelog</Label>`,
        render: () => (
          <div className="flex items-center gap-3">
            <Checkbox id="cbd-news" defaultChecked />
            <Label htmlFor="cbd-news">Send me the changelog</Label>
          </div>
        ),
      },
      {
        id: "indeterminate",
        title: "Select all (indeterminate)",
        description: "The parent shows a dash when only some children are ticked.",
        code: `<Checkbox
  checked={all ? true : some ? "indeterminate" : false}
  onCheckedChange={(v) => setAll(!!v)}
/>`,
        render: () => <CheckboxParent />,
      },
    ],
    a11y: [
      "role=\"checkbox\" with aria-checked true / false / mixed.",
      "Space toggles it; clicking its Label toggles it too.",
      "The check is a shape, not just a colour change.",
    ],
    props: [
      { name: "checked", type: `boolean | "indeterminate"`, description: "Controlled state." },
      { name: "defaultChecked", type: "boolean", description: "Starting state when uncontrolled." },
      { name: "onCheckedChange", type: "(checked) => void", description: "Called when it changes." },
      { name: "disabled", type: "boolean", description: "Prevents changes." },
    ],
  },

  "radio-group": {
    importLine: `import { RadioGroup, RadioGroupItem } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Basic",
        code: `<RadioGroup defaultValue="glossy" aria-label="Finish">
  <div className="flex items-center gap-3">
    <RadioGroupItem value="matte" id="matte" />
    <Label htmlFor="matte">Matte</Label>
  </div>
  …
</RadioGroup>`,
        render: () => (
          <RadioGroup defaultValue="glossy" aria-label="Finish">
            {["Matte", "Glossy", "Holographic"].map((v) => (
              <div key={v} className="flex items-center gap-3">
                <RadioGroupItem value={v.toLowerCase()} id={`rgd-${v}`} />
                <Label htmlFor={`rgd-${v}`}>{v}</Label>
              </div>
            ))}
          </RadioGroup>
        ),
      },
      {
        id: "horizontal",
        title: "In a row",
        code: `<RadioGroup orientation="horizontal" className="flex gap-6">…</RadioGroup>`,
        render: () => (
          <RadioGroup defaultValue="m" orientation="horizontal" aria-label="Size" className="flex gap-6">
            {["S", "M", "L"].map((v) => (
              <div key={v} className="flex items-center gap-2">
                <RadioGroupItem value={v.toLowerCase()} id={`rgh-${v}`} />
                <Label htmlFor={`rgh-${v}`}>{v}</Label>
              </div>
            ))}
          </RadioGroup>
        ),
      },
    ],
    a11y: [
      "Tab enters the group once; arrow keys move and select.",
      "Name the group with aria-label or aria-labelledby.",
    ],
    props: [
      { name: "value / defaultValue", type: "string", description: "The selected option." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called when the choice changes." },
      { name: "orientation", type: `"vertical" | "horizontal"`, default: `"vertical"`, description: "Which arrow keys move between items." },
    ],
    propsFor: "RadioGroup",
  },

  switch: {
    importLine: `import { Switch } from "@yaykit/ui";`,
    sections: [
      {
        id: "controlled",
        title: "Controlled",
        description: "Use a switch for settings that apply right away. For choices saved with a button, use a Checkbox.",
        code: `const [on, setOn] = useState(true);

<Label htmlFor="sfx">Sound effects</Label>
<Switch id="sfx" checked={on} onCheckedChange={setOn} />`,
        render: () => <SwitchControlled />,
      },
      {
        id: "rtl",
        title: "Right to left",
        description: "The knob rolls the other way in RTL layouts.",
        code: `<div dir="rtl">
  <Switch defaultChecked />
</div>`,
        render: () => (
          <div dir="rtl" className="flex items-center gap-4">
            <Label htmlFor="sw-rtl">الوضع الليلي</Label>
            <Switch id="sw-rtl" defaultChecked />
          </div>
        ),
      },
    ],
    a11y: ["role=\"switch\" with aria-checked.", "Space toggles it.", "The knob position and colour both change, so it doesn't rely on colour alone."],
    props: [
      { name: "checked / defaultChecked", type: "boolean", description: "On or off." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Called when it flips." },
      { name: "disabled", type: "boolean", description: "Prevents changes." },
    ],
  },

  select: {
    importLine: `import {
  Select, SelectTrigger, SelectValue, SelectContent,
  SelectItem, SelectGroup, SelectLabel, SelectSeparator,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Basic",
        code: `<Field label="Sticker finish">
  <Select defaultValue="matte">
    <SelectTrigger><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectItem value="matte">Matte</SelectItem>
      <SelectItem value="glossy">Glossy</SelectItem>
    </SelectContent>
  </Select>
</Field>`,
        align: "start",
        render: () => (
          <Field label="Sticker finish" className="w-full max-w-xs">
            <Select defaultValue="matte">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="matte">Matte</SelectItem>
                <SelectItem value="glossy">Glossy</SelectItem>
                <SelectItem value="holo">Holographic</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        ),
      },
      {
        id: "groups",
        title: "Groups, dividers and disabled options",
        code: `<SelectContent>
  <SelectGroup>
    <SelectLabel>Classic</SelectLabel>
    <SelectItem value="matte">Matte</SelectItem>
  </SelectGroup>
  <SelectSeparator />
  <SelectGroup>
    <SelectLabel>Fancy</SelectLabel>
    <SelectItem value="clear" disabled>Clear (sold out)</SelectItem>
  </SelectGroup>
</SelectContent>`,
        align: "start",
        render: () => (
          <Field label="Finish" className="w-full max-w-xs">
            <Select>
              <SelectTrigger><SelectValue placeholder="Pick a finish…" /></SelectTrigger>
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
        ),
      },
    ],
    a11y: [
      "The trigger is a combobox named by its Field label.",
      "Arrow keys move, Enter selects, Escape closes; typing jumps to a matching option.",
      "Focus returns to the trigger after choosing.",
    ],
    props: [
      { name: "value / defaultValue", type: "string", description: "The selected option." },
      { name: "onValueChange", type: "(value: string) => void", description: "Called on selection." },
      { name: "disabled", type: "boolean", description: "Disables the whole select." },
      { name: "required", type: "boolean", description: "Native form validation." },
    ],
    propsFor: "Select",
  },
};
