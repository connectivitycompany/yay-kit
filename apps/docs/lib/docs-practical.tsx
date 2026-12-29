"use client";

import { useState } from "react";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTrigger,
  Button,
  Card,
  Citation,
  CitationList,
  DateTimeInput,
  Field,
  FormActions,
  FormLayout,
  FormRow,
  FormSection,
  Input,
  Markdown,
  Outline,
  OverflowList,
  Switch,
  Tag,
  Textarea,
  Timestamp,
  Token,
  markdownHeadings,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const recipe = `## Lemon stickers

The **easy** way to make glossy, die-cut stickers at home.

### What you need

- Sticker paper (glossy)
- A cutting mat and a *sharp* knife
- [x] A printer
- [ ] Patience

### Steps

1. Print at 300 dpi.
2. Leave a ==3 mm== white border.
3. Cut slowly, turning the paper — not the knife.

> Tip: a fresh blade makes cleaner edges than any machine.

\`\`\`txt
border = 3mm, bleed = 1mm
\`\`\`

Read more on [the YaYKit site](https://yay-kit.vercel.app).`;

const SheetDemo = () => {
  const [ship, setShip] = useState(true);
  return (
    <BottomSheet>
      <BottomSheetTrigger asChild>
        <Button>Open filters</Button>
      </BottomSheetTrigger>
      <BottomSheetContent title="Filters" description="Drag the tab, or focus it and use ↑ ↓.">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            {["Glossy", "Matte", "Holo", "Clear", "Kraft"].map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <label className="flex items-center justify-between gap-4 font-semibold">
            Ships this week
            <Switch checked={ship} onCheckedChange={setShip} />
          </label>
          {Array.from({ length: 8 }, (_, i) => (
            <p key={i} className="text-fg-muted">Sticker pack #{i + 1} — 12 designs</p>
          ))}
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
};

const TokenDemo = () => {
  const [people, setPeople] = useState(["Amy", "Sam", "Lucy"]);
  return (
    <div className="flex max-w-md flex-col gap-4 leading-loose">
      <p>
        Hi <Token kind="variable">first_name</Token>, your order <Token kind="variable">order_id</Token> shipped today. <Token kind="tag">stickers</Token>
      </p>
      <p>
        Shared with{" "}
        {people.map((p) => (
          <Token key={p} kind="mention" onRemove={() => setPeople((x) => x.filter((y) => y !== p))}>
            {p}
          </Token>
        ))}
        {people.length ? null : <span className="text-fg-muted">nobody yet</span>}
      </p>
    </div>
  );
};

const DateTimeDemo = () => {
  const [v, setV] = useState<Date | null>(new Date(2026, 11, 3, 14, 30));
  return (
    <div className="flex flex-col gap-3">
      <Field label="Pickup" hint="We hold orders for 3 days.">
        <DateTimeInput defaultValue={new Date(2026, 11, 3, 14, 30)} onValueChange={setV} name="pickup" />
      </Field>
      <p className="text-sm text-fg-muted" suppressHydrationWarning>Value: {v ? v.toLocaleString() : "not complete yet"}</p>
    </div>
  );
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);

export const practicalDocs: Record<string, ComponentDoc> = {
  "bottom-sheet": {
    importLine: `import { BottomSheet, BottomSheetTrigger, BottomSheetContent } from "@yaykit/ui";`,
    sections: [
      {
        id: "sheet",
        title: "Filters on a phone",
        description: "Rests at half height, pulls up to almost full. Flick it down to close.",
        code: `<BottomSheet>
  <BottomSheetTrigger asChild><Button>Open filters</Button></BottomSheetTrigger>
  <BottomSheetContent title="Filters" snapPoints={[0.5, 0.92]}>
    …
  </BottomSheetContent>
</BottomSheet>`,
        render: () => <SheetDemo />,
      },
    ],
    a11y: [
      "It's a dialog: focus is trapped inside, Escape closes and focus goes back to the button.",
      "The drag tab is a real button — ArrowUp/ArrowDown change the height, Home/End jump to the ends, and its name says the height.",
      "Tapping the tab also steps through the heights, so dragging is never the only way.",
    ],
    props: [
      { name: "title / description", type: "ReactNode", description: "Names the dialog." },
      { name: "snapPoints", type: "number[]", default: "[0.5, 0.92]", description: "Resting heights as a share of the screen, low to high." },
      { name: "defaultSnap", type: "number", default: "0", description: "Which one it opens at." },
      { name: "handleLabel", type: "(percent) => string", description: "Translate the tab's name." },
    ],
    propsFor: "BottomSheetContent",
  },
  "overflow-list": {
    importLine: `import { OverflowList } from "@yaykit/ui";`,
    sections: [
      {
        id: "tags",
        title: "Tags that fit",
        description: "Resize the window — it re-measures and moves the rest behind “+N more”.",
        code: `<OverflowList>
  <Tag>Glossy</Tag>
  <Tag>Matte</Tag>
  …
</OverflowList>`,
        render: () => (
          <Card className="w-full max-w-md p-4">
            <OverflowList>
              {["Glossy", "Matte", "Holographic", "Clear", "Kraft paper", "Glitter", "Waterproof", "Vinyl"].map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </OverflowList>
          </Card>
        ),
      },
      {
        id: "max",
        title: "A hard limit",
        code: `<OverflowList max={2}>…</OverflowList>`,
        render: () => (
          <OverflowList max={2}>
            {["Amy", "Sam", "Lucy", "Kenji"].map((t) => (
              <Token key={t} kind="mention">{t}</Token>
            ))}
          </OverflowList>
        ),
      },
    ],
    a11y: ["Shown items are a list; the hidden ones open in a popover list from a real button whose name says how many."],
    props: [
      { name: "max", type: "number", description: "Never show more than this many." },
      { name: "moreLabel", type: "(n) => string", default: "n => `+${n} more`", description: "Text on the button." },
      { name: "gap", type: "number", default: "8", description: "Space between items in px." },
    ],
  },
  outline: {
    importLine: `import { Outline } from "@yaykit/ui";`,
    sections: [
      {
        id: "outline",
        title: "On this page",
        description: "This docs page's own sections — scroll and watch the marker follow.",
        code: `<Outline items={[{ id: "intro", label: "Intro" }, { id: "keys", label: "Keys", level: 2 }]} />`,
        render: () => (
          <Outline
            className="w-56"
            items={[
              { id: "import", label: "Import" },
              { id: "outline", label: "On this page" },
              { id: "from-markdown", label: "From Markdown", level: 2 },
              { id: "accessibility", label: "Accessibility" },
              { id: "props", label: "Props" },
            ]}
          />
        ),
      },
      {
        id: "from-markdown",
        title: "From Markdown",
        description: "markdownHeadings() reads the headings out of the same text you render.",
        code: `<Outline items={markdownHeadings(text)} />
<Markdown>{text}</Markdown>`,
        render: () => (
          <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
            <Outline title="Recipe" items={markdownHeadings(recipe)} />
            <Card className="p-6"><Markdown>{recipe}</Markdown></Card>
          </div>
        ),
      },
    ],
    a11y: ["A nav landmark named by its title.", "The current link has aria-current=\"location\", not just a colour.", "Links are ordinary anchors, so they work without JavaScript."],
    props: [
      { name: "items", type: "{ id; label; level? }[]", description: "Heading ids on the page." },
      { name: "title", type: "string", default: `"On this page"`, description: "Names the nav." },
      { name: "offset", type: "number", default: "120", description: "How far from the top a heading counts as current." },
    ],
  },
  markdown: {
    importLine: `import { Markdown } from "@yaykit/ui";`,
    sections: [
      {
        id: "recipe",
        title: "Everyday Markdown",
        code: `<Markdown>{text}</Markdown>`,
        render: () => (
          <div className="w-full max-w-xl">
            <Markdown>{recipe}</Markdown>
          </div>
        ),
        align: "start",
      },
    ],
    a11y: [
      "Real headings, lists and links — never injected HTML, so pasted <script> just shows as text.",
      "javascript: and data: links are dropped.",
      "Task-list boxes are read-only checkboxes named by their text.",
    ],
    props: [
      { name: "children", type: "string", description: "The Markdown." },
      { name: "externalLinksInNewTab", type: "boolean", default: "true", description: "Open http(s) links in a new tab." },
    ],
  },
  citation: {
    importLine: `import { Citation, CitationList } from "@yaykit/ui";`,
    sections: [
      {
        id: "answer",
        title: "An answer with sources",
        code: `Parks close at dusk.<Citation index={1} source={{ title: "Park rules", url: "…", snippet: "…" }} />`,
        render: () => {
          const sources = [
            { title: "Park opening hours", url: "https://example.org/parks/hours", snippet: "All city parks close thirty minutes after sunset." },
            { title: "Dog rules in public spaces", url: "https://example.org/dogs", site: "City council" },
          ];
          return (
            <Card className="flex max-w-md flex-col gap-4 p-5">
              <p className="leading-relaxed">
                Most parks close around dusk
                <Citation index={1} source={sources[0]!} /> and dogs need a lead near playgrounds
                <Citation index={2} source={sources[1]!} />.
              </p>
              <CitationList sources={sources} className="border-t-2 border-dashed border-line pt-3" />
            </Card>
          );
        },
      },
    ],
    a11y: ["Each sticker is a button named “Source 2: <title>”.", "Its details open in a popover on tap or Enter — no hover needed.", "Links that open a new tab say so."],
    props: [
      { name: "index", type: "number", description: "The number on the sticker." },
      { name: "source", type: "{ title; url?; site?; snippet? }", description: "Where it came from." },
    ],
  },
  timestamp: {
    importLine: `import { Timestamp } from "@yaykit/ui";`,
    sections: [
      {
        id: "formats",
        title: "Formats",
        description: "Hover for the full date. Relative times keep themselves fresh.",
        code: `<Timestamp date={comment.createdAt} />
<Timestamp date={order.date} format="datetime" />`,
        render: () => (
          <ul className="flex flex-col gap-2 text-sm">
            <li>Comment posted <Timestamp className="font-bold" date={minutesAgo(5)} /></li>
            <li>Shipped <Timestamp className="font-bold" date={minutesAgo(60 * 26)} /></li>
            <li>Order placed <Timestamp className="font-bold" format="datetime" date={new Date(2026, 10, 2, 9, 15)} /></li>
            <li>Delivery <Timestamp className="font-bold" format="date" date={new Date(2026, 11, 3)} /></li>
          </ul>
        ),
      },
    ],
    a11y: ["A real <time datetime> element, so the exact moment is machine-readable.", "Relative text is worked out in the browser, so it uses the reader's time zone."],
    props: [
      { name: "date", type: "Date | string | number", description: "The moment." },
      { name: "format", type: `"relative" | "date" | "datetime" | "time"`, default: `"relative"`, description: "How to show it." },
      { name: "live", type: "boolean", default: "true", description: "Refresh relative text every 30 s." },
      { name: "locale", type: "string", description: "Defaults to LocaleProvider." },
    ],
  },
  token: {
    importLine: `import { Token } from "@yaykit/ui";`,
    sections: [{ id: "kinds", title: "Mentions, tags and variables", code: `<Token kind="mention" onRemove={…}>Amy</Token>
<Token kind="variable">first_name</Token>`, render: () => <TokenDemo /> }],
    a11y: ["The @, # and { } are decoration (hidden from screen readers); the name is read once.", "The remove button is named “Remove Amy”."],
    props: [
      { name: "kind", type: `"mention" | "tag" | "variable" | "plain"`, default: `"plain"`, description: "Look and prefix." },
      { name: "onRemove", type: "() => void", description: "Adds a remove button." },
    ],
  },
  "date-time-input": {
    importLine: `import { DateTimeInput } from "@yaykit/ui";`,
    sections: [{ id: "pickup", title: "When to pick up", description: "Type the date, then the time — it follows the reader's locale order and clock.", code: `<Field label="Pickup">
  <DateTimeInput name="pickup" onValueChange={setWhen} />
</Field>`, render: () => <DateTimeDemo /> }],
    a11y: ["One group named by the Field label, holding a “Date” group and a “Time” group of spinbuttons.", "Every segment works with digits and ArrowUp/Down."],
    props: [
      { name: "defaultValue", type: "Date | null", description: "Starting value." },
      { name: "onValueChange", type: "(Date | null) => void", description: "A Date once both parts are filled." },
      { name: "name", type: "string", description: "Hidden input with “2026-12-03T14:30”." },
      { name: "hourCycle / minuteStep", type: "12 | 24 / number", description: "Passed to the time part." },
    ],
  },
  "form-layout": {
    importLine: `import { FormLayout, FormSection, FormRow, FormActions } from "@yaykit/ui";`,
    sections: [
      {
        id: "settings",
        title: "A settings form",
        code: `<FormLayout>
  <FormSection title="Shop" description="Shown on your receipts.">
    <Field label="Shop name"><Input /></Field>
  </FormSection>
  <FormActions note="Changes save when you press Save.">
    <Button>Save</Button>
  </FormActions>
</FormLayout>`,
        render: () => (
          <form className="w-full max-w-3xl" onSubmit={(e) => e.preventDefault()}>
            <FormLayout>
              <FormSection title="Shop" description="Shown on receipts and your public page.">
                <Field label="Shop name"><Input defaultValue="Lemon Stickers" /></Field>
                <Field label="About" hint="One or two sentences."><Textarea rows={3} /></Field>
              </FormSection>
              <FormSection title="Return address" description="Where undelivered parcels come back to.">
                <Field label="Street"><Input autoComplete="street-address" /></Field>
                <FormRow>
                  <Field label="City"><Input autoComplete="address-level2" /></Field>
                  <Field label="Postcode"><Input autoComplete="postal-code" /></Field>
                </FormRow>
              </FormSection>
              <FormActions note="Changes save when you press Save.">
                <Button type="button" variant="paper">Cancel</Button>
                <Button type="submit">Save</Button>
              </FormActions>
            </FormLayout>
          </form>
        ),
        align: "start",
      },
    ],
    a11y: ["Each section is a region named by its heading.", "On phones the note sits above the fields and the main button comes first."],
    props: [
      { name: "title / description", type: "ReactNode", description: "On FormSection." },
      { name: "note / sticky", type: "ReactNode / boolean", description: "On FormActions; sticky pins it to the bottom of long forms." },
    ],
  },
};
