"use client";

import { useEffect, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  EmptyState,
  Field,
  Input,
  Kbd,
  KbdGroup,
  Label,
  Pagination,
  Progress,
  Separator,
  Slider,
  Tag,
  toast,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

/* ---- interactive demo bits ---------------------------------------------- */

function LiveProgress() {
  const [value, setValue] = useState(12);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 8 : Math.min(100, v + 9))), 900);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex justify-between font-display text-sm font-bold">
        <span id="up-label">Uploading stickers</span>
        <span className="tabular-nums text-fg-muted">{value}%</span>
      </div>
      <Progress aria-labelledby="up-label" value={value} />
    </div>
  );
}

function PriceRange() {
  const [range, setRange] = useState([12, 48]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex justify-between font-display text-sm font-bold">
        <span>Price</span>
        <span className="tabular-nums text-fg-muted">
          ${range[0]} – ${range[1]}
        </span>
      </div>
      <Slider value={range} onValueChange={setRange} max={60} thumbLabels={["Minimum price", "Maximum price"]} />
    </div>
  );
}

function VolumeSlider() {
  const [v, setV] = useState([40]);
  return (
    <div className="flex w-full max-w-sm items-center gap-4">
      <Label id="vol-label" className="shrink-0">Volume</Label>
      <Slider value={v} onValueChange={setV} aria-label="Volume" step={10} />
      <span className="w-8 text-end font-display font-bold tabular-nums text-fg-muted">{v[0]}</span>
    </div>
  );
}

function PagingDemo({ count }: { count: number }) {
  const [page, setPage] = useState(1);
  return <Pagination count={count} page={page} onPageChange={setPage} />;
}

function TagList() {
  const [tags, setTags] = useState(["vinyl", "holographic", "waterproof", "matte", "die-cut"]);
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t, i) => (
        <Tag key={t} tone={i === 0 ? "sunny" : i === 1 ? "mint" : "paper"} onRemove={() => setTags((p) => p.filter((x) => x !== t))}>
          {t}
        </Tag>
      ))}
      {tags.length === 0 ? (
        <Button size="sm" variant="ghost" onClick={() => setTags(["vinyl", "holographic", "waterproof", "matte", "die-cut"])}>
          Put them back
        </Button>
      ) : null}
    </div>
  );
}

const FolderIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 20 20" />
  </svg>
);

const faq = [
  { q: "Do the stickers really stick?", a: "Yes — to laptops, bottles, notebooks and most smooth surfaces." },
  { q: "Are they waterproof?", a: "The vinyl ones are. Paper stickers prefer to stay dry." },
  { q: "Can I order a custom pack?", a: "Absolutely. Upload your designs and we cut a white edge around each one." },
];

/* ---- docs ----------------------------------------------------------------- */

export const batch3Docs: Record<string, ComponentDoc> = {
  accordion: {
    importLine: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@yaykit/ui";`,
    sections: [
      {
        id: "single",
        title: "One at a time",
        description: "type=\"single\" keeps one section open; collapsible lets you close it again.",
        code: `<Accordion type="single" collapsible defaultValue="stick">
  <AccordionItem value="stick">
    <AccordionTrigger>Do the stickers really stick?</AccordionTrigger>
    <AccordionContent>Yes — to laptops, bottles and notebooks.</AccordionContent>
  </AccordionItem>
  …
</Accordion>`,
        align: "start",
        render: () => (
          <Accordion type="single" collapsible defaultValue="q0" className="w-full max-w-xl">
            {faq.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ),
      },
      {
        id: "multiple",
        title: "Several open",
        code: `<Accordion type="multiple" defaultValue={["a", "b"]}>…</Accordion>`,
        align: "start",
        render: () => (
          <Accordion type="multiple" defaultValue={["m0", "m1"]} className="w-full max-w-xl">
            {faq.map((f, i) => (
              <AccordionItem key={f.q} value={`m${i}`} disabled={i === 2}>
                <AccordionTrigger>{i === 2 ? `${f.q} (disabled)` : f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ),
      },
    ],
    a11y: [
      "Each header is a button with aria-expanded; its panel is a region labelled by it.",
      "ArrowUp/ArrowDown move between headers; Home/End jump to the first/last.",
      "Panels unroll smoothly, or instantly under reduced motion.",
    ],
    props: [
      { name: "type", type: `"single" | "multiple"`, description: "Required. One or many open at once." },
      { name: "collapsible", type: "boolean", default: "false", description: "Single mode: allow closing the open one." },
      { name: "value / defaultValue", type: "string | string[]", description: "Open item(s)." },
      { name: "onValueChange", type: "(value) => void", description: "Called when items open or close." },
    ],
    propsFor: "Accordion",
  },

  alert: {
    importLine: `import { Alert, AlertTitle, AlertDescription, AlertActions } from "@yaykit/ui";`,
    sections: [
      {
        id: "tones",
        title: "Tones",
        description: "A paper note held on with coloured tape. The tape and icon carry the tone; the text stays dark and readable.",
        code: `<Alert tone="info">
  <AlertTitle>New finishes are here</AlertTitle>
  <AlertDescription>Try glitter and holographic on your next pack.</AlertDescription>
</Alert>`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-xl gap-6">
            <Alert tone="info">
              <AlertTitle>New finishes are here</AlertTitle>
              <AlertDescription>Try glitter and holographic on your next pack.</AlertDescription>
            </Alert>
            <Alert tone="success">
              <AlertTitle>Pack published</AlertTitle>
              <AlertDescription>12 stickers are live in the shop.</AlertDescription>
            </Alert>
            <Alert tone="warning">
              <AlertTitle>Low on vinyl</AlertTitle>
              <AlertDescription>Orders may take an extra two days this week.</AlertDescription>
            </Alert>
            <Alert tone="danger">
              <AlertTitle>Payment failed</AlertTitle>
              <AlertDescription>Your card was declined. Nothing was charged.</AlertDescription>
            </Alert>
          </div>
        ),
      },
      {
        id: "actions",
        title: "With actions",
        code: `<Alert tone="warning">
  <AlertTitle>Your trial ends in 3 days</AlertTitle>
  <AlertDescription>Keep your packs by choosing a plan.</AlertDescription>
  <AlertActions>
    <Button size="sm">Choose a plan</Button>
    <Button size="sm" variant="ghost">Later</Button>
  </AlertActions>
</Alert>`,
        align: "start",
        render: () => (
          <Alert tone="warning" className="w-full max-w-xl">
            <AlertTitle>Your trial ends in 3 days</AlertTitle>
            <AlertDescription>Keep your packs by choosing a plan.</AlertDescription>
            <AlertActions>
              <Button size="sm" onClick={() => toast.success("Plan chosen. Yay!")}>Choose a plan</Button>
              <Button size="sm" variant="ghost">Later</Button>
            </AlertActions>
          </Alert>
        ),
      },
    ],
    a11y: [
      "Danger and warning use role=\"alert\" (read out straight away); info and success use role=\"status\" (read politely).",
      "Tone is shown by icon and words, not colour alone.",
      "For alerts that appear after an action, render them conditionally so they're announced.",
    ],
    props: [
      { name: "tone", type: `"info" | "success" | "warning" | "danger"`, default: `"info"`, description: "Tape, icon and role." },
      { name: "icon", type: "ReactNode | null", description: "Replace the icon, or null to hide it." },
      { name: "role", type: "string", description: "Override the automatic role." },
    ],
  },

  progress: {
    importLine: `import { Progress } from "@yaykit/ui";`,
    sections: [
      {
        id: "live",
        title: "Live",
        description: "Candy stripes slide slowly while it fills. Name it with aria-label or aria-labelledby.",
        code: `<span id="up">Uploading stickers</span>
<Progress aria-labelledby="up" value={value} />`,
        render: () => <LiveProgress />,
      },
      {
        id: "tones-sizes",
        title: "Tones and sizes",
        code: `<Progress value={70} tone="mint" size="lg" />
<Progress value={45} tone="sunny" />
<Progress value={20} tone="primary" size="sm" />`,
        render: () => (
          <div className="grid w-full max-w-sm gap-4">
            <Progress aria-label="Mint" value={70} size="lg" />
            <Progress aria-label="Sunny" value={45} tone="sunny" />
            <Progress aria-label="Tomato" value={20} tone="primary" size="sm" />
          </div>
        ),
      },
      {
        id: "indeterminate",
        title: "Can't measure it?",
        description: "value={null} shows a stripe running across the track.",
        code: `<Progress aria-label="Working on it" value={null} />`,
        render: () => <Progress aria-label="Working on it" value={null} className="max-w-sm" />,
      },
    ],
    a11y: [
      "role=\"progressbar\" with aria-valuenow / aria-valuemax; indeterminate leaves valuenow out.",
      "Stripes stop moving under reduced motion; the indeterminate bar fills the track instead of running.",
    ],
    props: [
      { name: "value", type: "number | null", default: "null", description: "Current value, or null for indeterminate." },
      { name: "max", type: "number", default: "100", description: "The value that means done." },
      { name: "tone", type: `"mint" | "sunny" | "primary"`, default: `"mint"`, description: "Fill colour." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Track height." },
      { name: "animated", type: "boolean", default: "true", description: "Slide the stripes." },
    ],
  },

  slider: {
    importLine: `import { Slider } from "@yaykit/ui";`,
    sections: [
      {
        id: "single",
        title: "Single value",
        code: `<Slider value={volume} onValueChange={setVolume} step={10} aria-label="Volume" />`,
        render: () => <VolumeSlider />,
      },
      {
        id: "range",
        title: "Range",
        description: "Two values give two knobs. Name each one with thumbLabels.",
        code: `<Slider
  value={range}
  onValueChange={setRange}
  max={60}
  thumbLabels={["Minimum price", "Maximum price"]}
/>`,
        render: () => <PriceRange />,
      },
    ],
    a11y: [
      "Each knob is role=\"slider\" with its own name and value.",
      "Arrow keys step, Page Up/Down jump by ten steps, Home/End go to the ends.",
      "Works with touch and pointer drag; the knob grows a little on hover so it's easy to grab.",
    ],
    props: [
      { name: "value / defaultValue", type: "number[]", description: "One number per knob." },
      { name: "onValueChange", type: "(value: number[]) => void", description: "While dragging." },
      { name: "onValueCommit", type: "(value: number[]) => void", description: "When the user lets go." },
      { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Range and step size." },
      { name: "thumbLabels", type: "string[]", description: "Accessible name for each knob." },
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Direction." },
    ],
  },

  breadcrumb: {
    importLine: `import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Basic",
        description: "The current page gets a stroke of highlighter and isn't a link.",
        code: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbLink href="/packs">Packs</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Summer stickers</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
        render: () => (
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#basic">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#basic">Packs</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Summer stickers</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        ),
      },
      {
        id: "collapsed",
        title: "Collapsed middle",
        description: "Long trails can hide the middle behind an ellipsis.",
        code: `<BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>`,
        render: () => (
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#collapsed">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbLink href="#collapsed">Animals</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Smug cat</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        ),
      },
    ],
    a11y: [
      "A <nav> labelled “Breadcrumb” with an ordered list inside.",
      "The current page has aria-current=\"page\".",
      "Separators are hidden from screen readers; they flip direction in RTL.",
    ],
    props: [
      { name: "asChild", type: "boolean", default: "false", description: "On BreadcrumbLink: style your own link (e.g. Next.js Link)." },
      { name: "aria-label", type: "string", default: `"Breadcrumb"`, description: "On Breadcrumb: name of the nav." },
    ],
  },

  pagination: {
    importLine: `import { Pagination } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Basic",
        code: `const [page, setPage] = useState(1);

<Pagination count={20} page={page} onPageChange={setPage} />`,
        render: () => <PagingDemo count={20} />,
      },
      {
        id: "few",
        title: "Few pages",
        description: "With seven pages or fewer, every number shows.",
        code: `<Pagination count={5} page={page} onPageChange={setPage} />`,
        render: () => <PagingDemo count={5} />,
      },
      {
        id: "links",
        title: "As links",
        description: "getHref renders real links, so search engines and new tabs work.",
        code: `<Pagination count={12} page={3} getHref={(p) => \`?page=\${p}\`} />`,
        render: () => <Pagination count={12} page={3} getHref={(p) => `#links-${p}`} />,
      },
    ],
    a11y: [
      "A <nav> labelled “Pagination”; the current page has aria-current=\"page\".",
      "Every button has a full name (“Page 4”, “Next page”); Previous/Next disable at the ends.",
      "The bar always shows the same number of slots, so buttons don't jump under the cursor or keyboard.",
    ],
    props: [
      { name: "count", type: "number", description: "Required. Total pages." },
      { name: "page", type: "number", description: "Required. Current page (starts at 1)." },
      { name: "onPageChange", type: "(page: number) => void", description: "Called with the new page." },
      { name: "getHref", type: "(page: number) => string", description: "Render links instead of buttons." },
      { name: "siblingCount", type: "number", default: "1", description: "Pages shown on each side of the current one." },
      { name: "labels", type: "{ previous?, next?, page? }", description: "Translate the button names." },
    ],
  },

  separator: {
    importLine: `import { Separator } from "@yaykit/ui";`,
    sections: [
      {
        id: "styles",
        title: "Plain, labelled, scissors",
        code: `<Separator />
<Separator label="or" />
<Separator scissors />`,
        render: () => (
          <div className="grid w-full max-w-md gap-8">
            <Separator />
            <Separator label="or" />
            <Separator scissors />
          </div>
        ),
      },
      {
        id: "vertical",
        title: "Vertical",
        code: `<Separator orientation="vertical" />`,
        render: () => (
          <div className="flex h-8 items-center gap-4 font-display font-bold">
            <span>Packs</span>
            <Separator orientation="vertical" />
            <span>Stickers</span>
            <Separator orientation="vertical" />
            <span>Orders</span>
          </div>
        ),
      },
    ],
    a11y: [
      "Decorative by default (hidden from screen readers).",
      "Pass decorative={false} when it separates meaningful groups, and it becomes role=\"separator\".",
    ],
    props: [
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Direction." },
      { name: "label", type: "ReactNode", description: "Text in the middle (horizontal only)." },
      { name: "scissors", type: "boolean", default: "false", description: "Add the scissors at the start." },
      { name: "decorative", type: "boolean", default: "true", description: "Hide from assistive tech." },
    ],
  },

  kbd: {
    importLine: `import { Kbd, KbdGroup } from "@yaykit/ui";`,
    sections: [
      {
        id: "keys",
        title: "Keys and shortcuts",
        code: `<Kbd>Esc</Kbd>
<KbdGroup><Kbd>⌘</Kbd>+<Kbd>K</Kbd></KbdGroup>`,
        render: () => (
          <>
            <Kbd>Esc</Kbd>
            <Kbd>Tab</Kbd>
            <KbdGroup><Kbd>⌘</Kbd>+<Kbd>K</Kbd></KbdGroup>
            <KbdGroup><Kbd>Ctrl</Kbd>+<Kbd>Shift</Kbd>+<Kbd>P</Kbd></KbdGroup>
          </>
        ),
      },
      {
        id: "inline",
        title: "In a sentence",
        code: `<p>Press <Kbd>?</Kbd> to see every shortcut.</p>`,
        render: () => (
          <p className="text-lg">
            Press <Kbd>?</Kbd> to see every shortcut, or <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> to search.
          </p>
        ),
      },
    ],
    a11y: ["Uses the real <kbd> element.", "Spell out symbols nearby (“Command K”) if your audience may not know ⌘."],
    props: [{ name: "...props", type: "ComponentProps<\"kbd\">", description: "Any native attribute." }],
  },

  tag: {
    importLine: `import { Tag } from "@yaykit/ui";`,
    sections: [
      {
        id: "removable",
        title: "Removable",
        description: "Each × is a real button named “Remove …”.",
        code: `{tags.map((t) => (
  <Tag key={t} onRemove={() => remove(t)}>{t}</Tag>
))}`,
        render: () => <TagList />,
      },
      {
        id: "tones",
        title: "Tones and sizes",
        code: `<Tag tone="sunny">vinyl</Tag>
<Tag tone="sky" size="sm">matte</Tag>`,
        render: () => (
          <>
            <Tag>paper</Tag>
            <Tag tone="tomato">tomato</Tag>
            <Tag tone="sunny">sunny</Tag>
            <Tag tone="mint">mint</Tag>
            <Tag tone="sky" size="sm">sky · small</Tag>
          </>
        ),
      },
    ],
    a11y: [
      "The × button's name includes the tag text, so “Remove vinyl” is clear out of context.",
      "After removing, move focus somewhere sensible (the next tag or the input) in your own code.",
    ],
    props: [
      { name: "tone", type: `"paper" | "tomato" | "sunny" | "mint" | "sky"`, default: `"paper"`, description: "Colour." },
      { name: "size", type: `"sm" | "md"`, default: `"md"`, description: "Height." },
      { name: "onRemove", type: "() => void", description: "Shows the × button." },
      { name: "removeLabel", type: "string", description: "Override the × button's name." },
    ],
  },

  "empty-state": {
    importLine: `import { EmptyState } from "@yaykit/ui";`,
    sections: [
      {
        id: "first-run",
        title: "First run",
        code: `<EmptyState
  icon={<FolderIcon />}
  title="No sticker packs yet"
  description="Make your first pack and it’ll show up here."
  actions={<Button>New pack</Button>}
/>`,
        align: "start",
        render: () => (
          <EmptyState
            className="w-full"
            icon={<FolderIcon />}
            title="No sticker packs yet"
            description="Make your first pack and it’ll show up here."
            actions={
              <>
                <Button onClick={() => toast.success("Pack created. Yay!")}>New pack</Button>
                <Button variant="ghost">Import</Button>
              </>
            }
          />
        ),
      },
      {
        id: "no-results",
        title: "No results",
        code: `<EmptyState
  icon={<SearchIcon />}
  title="No stickers match “unicorn”"
  description="Try a shorter word."
/>`,
        align: "start",
        render: () => (
          <div className="flex w-full flex-col gap-4">
            <Field label="Search stickers">
              <Input type="search" defaultValue="unicorn" />
            </Field>
            <EmptyState icon={<SearchIcon />} title="No stickers match “unicorn”" description="Try a shorter word, or check the spelling." />
          </div>
        ),
      },
    ],
    a11y: [
      "The title is a real heading; set headingLevel to fit your page outline.",
      "The icon is decorative and hidden from screen readers.",
      "Always offer a next step (a button or a hint).",
    ],
    props: [
      { name: "title", type: "ReactNode", description: "Required. What's missing." },
      { name: "description", type: "ReactNode", description: "Why, or what to do." },
      { name: "icon", type: "ReactNode", description: "Shown on a tilted sticker." },
      { name: "actions", type: "ReactNode", description: "Buttons under the text." },
      { name: "headingLevel", type: "2 | 3 | 4", default: "3", description: "Heading tag for the title." },
    ],
  },
};
