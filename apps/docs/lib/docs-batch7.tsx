"use client";

import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Calendar,
  DateInput,
  DatePicker,
  Field,
  Image,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  ProgressCircle,
  SegmentedControl,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Steps,
  Switch,
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  navigationMenuTriggerStyle,
  toast,
  type DateRange,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

/* ---- icons ------------------------------------------------------------------ */
const S = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const Home = () => <S d="M4 11l8-7 8 7v9H4z M10 20v-5h4v5" />;
const Box = () => <S d="M4 8l8-4 8 4v8l-8 4-8-4z M4 8l8 4 8-4 M12 12v8" />;
const Chart = () => <S d="M4 20V4 M4 20h16 M8 16v-4 M12 16V8 M16 16v-6" />;
const Gear = () => <S d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19 12l2-1-1-3-2 .2-1.3-1.3L17 5l-3-1-1 2h-2L10 4 7 5l.3 2L6 8.3 4 8l-1 3 2 1v1l-2 1 1 3 2-.3L7.3 17 7 19l3 1 1-2h2l1 2 3-1-.3-2 1.3-1.3 2 .3 1-3-2-1z" />;
const Bell = () => <S d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z M10 20h4" />;
const Truck = () => <S d="M3 6h11v10H3z M14 10h4l3 3v3h-7 M7 19a2 2 0 1 0 0-.1 M17 19a2 2 0 1 0 0-.1" />;
const Check = () => <S d="M5 12.5l4.5 4.5L19 7.5" />;
const Brush = () => <S d="M14 4l6 6-8 8H6v-6z M4 20l2-2" />;

/* a self-contained illustration so the Image demos work offline */
const sunnySvg = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#5aa9ff"/><circle cx="300" cy="90" r="46" fill="#ffc531"/><path d="M0 220 Q100 160 200 210 T400 200 V300 H0Z" fill="#3fc1a0"/><path d="M0 250 Q120 210 240 245 T400 240 V300 H0Z" fill="#22a483"/><circle cx="120" cy="215" r="18" fill="#f0492b"/></svg>`,
)}`;

/* ---- demos ----------------------------------------------------------------- */

function CalendarLocales() {
  const [locale, setLocale] = useState("en-GB");
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 27));
  const rtl = locale.startsWith("ar");
  return (
    <div className="flex flex-col items-center gap-5">
      <SegmentedControl
        aria-label="Locale"
        size="sm"
        value={locale}
        onValueChange={setLocale}
        options={[
          { value: "en-GB", label: "English" },
          { value: "hy-AM", label: "Հայերեն" },
          { value: "ja-JP", label: "日本語" },
          { value: "ar-EG", label: "العربية" },
        ]}
      />
      <div dir={rtl ? "rtl" : "ltr"}>
        <Calendar key={locale} locale={locale} value={date} onValueChange={setDate} defaultMonth={new Date(2026, 10, 1)} />
      </div>
    </div>
  );
}

function RangeCalendar() {
  const [range, setRange] = useState<DateRange>({ from: new Date(2026, 10, 12), to: new Date(2026, 10, 18) });
  const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  return (
    <div className="flex flex-col items-center gap-3">
      <Calendar mode="range" locale="en-GB" value={range} onValueChange={setRange} min={new Date(2026, 10, 3)} isDateDisabled={(d) => d.getDay() === 0} />
      <p className="text-sm text-fg-muted">
        {range.from ? fmt.format(range.from) : "…"} → {range.to ? fmt.format(range.to) : "pick the end"} · Sundays are closed
      </p>
    </div>
  );
}

function PickerDemo() {
  const [date, setDate] = useState<Date | null>(null);
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Field label="Delivery date" hint="Weekdays only, from tomorrow.">
        <DatePicker
          value={date}
          onValueChange={setDate}
          min={new Date(Date.now() + 864e5)}
          isDateDisabled={(d) => d.getDay() === 0 || d.getDay() === 6}
        />
      </Field>
      <Field label="Holiday">
        <DatePicker mode="range" value={range} onValueChange={setRange} />
      </Field>
    </div>
  );
}

function StepsDemo() {
  const [step, setStep] = useState(1);
  const steps = [
    { title: "Design", description: "Draw your stickers" },
    { title: "Proof", description: "Check the cut lines" },
    { title: "Print", description: "On holo vinyl" },
    { title: "Ship", description: "To your door" },
  ];
  return (
    <div className="flex w-full flex-col gap-8">
      <Steps steps={steps} current={step} onStepClick={setStep} />
      <div className="flex justify-center gap-3">
        <Button variant="paper" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        <Button
          disabled={step > steps.length - 1}
          onClick={() => {
            setStep((s) => s + 1);
            if (step === steps.length - 1) toast.success("All done. Yay!");
          }}
        >
          {step >= steps.length - 1 ? "Finish" : "Next"}
        </Button>
      </div>
    </div>
  );
}

function LiveCircle() {
  const [v, setV] = useState(10);
  useEffect(() => {
    const id = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 10)), 800);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <ProgressCircle aria-label="Uploading" value={v} size="lg" />
      <ProgressCircle aria-label="Printing" value={64} tone="sunny" />
      <ProgressCircle aria-label="Packing" value={30} tone="primary" size="sm" />
      <ProgressCircle aria-label="Working" value={null} />
    </>
  );
}

function SidebarDemo() {
  const [active, setActive] = useState("Home");
  const nav = [
    { label: "Home", icon: <Home /> },
    { label: "Packs", icon: <Box />, badge: <Badge variant="tomato">3</Badge> },
    { label: "Insights", icon: <Chart /> },
  ];
  return (
    <div className="h-[26rem] w-full overflow-hidden rounded-card border-2 border-dashed border-line">
      <SidebarProvider shortcut={null} className="h-full">
        <Sidebar label="Studio" className="max-h-full">
          <SidebarHeader>
            <span className="grid size-9 shrink-0 -rotate-6 place-items-center rounded-[11px] border-[3px] border-edge bg-primary font-display font-extrabold text-on-primary shadow-sticker">Y</span>
            <span className="truncate font-display font-extrabold group-data-[state=collapsed]/rail:sr-only">Sticker studio</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup label="Studio">
              <SidebarMenu>
                {nav.map((n) => (
                  <SidebarMenuItem key={n.label}>
                    <SidebarMenuButton icon={n.icon} badge={n.badge} isActive={active === n.label} onClick={() => setActive(n.label)}>
                      {n.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton icon={<Gear />} isActive={active === "Settings"} onClick={() => setActive("Settings")}>Settings</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset as="div" className="gap-4 p-5">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <h3 className="font-display text-xl font-extrabold">{active}</h3>
          </div>
          <p className="max-w-[40ch] text-fg-muted">Collapse the sidebar to an icon rail with the button. Hover an icon in the rail to see its name. On a phone it becomes a drawer.</p>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

/* ---- docs ----------------------------------------------------------------- */

export const batch7Docs: Record<string, ComponentDoc> = {
  calendar: {
    importLine: `import { Calendar } from "@yaykit/ui";`,
    sections: [
      {
        id: "locales",
        title: "Every locale",
        description: "Month names, weekday names and the first day of the week all come from Intl. Arabic switches to right-to-left.",
        code: `<Calendar locale="hy-AM" value={date} onValueChange={setDate} />`,
        render: () => <CalendarLocales />,
      },
      {
        id: "range",
        title: "Range, limits and closed days",
        description: "The highlighter stroke follows your pointer while you choose the second end.",
        code: `<Calendar
  mode="range"
  value={range}
  onValueChange={setRange}
  min={opensOn}
  isDateDisabled={(d) => d.getDay() === 0}
/>`,
        render: () => <RangeCalendar />,
      },
    ],
    a11y: [
      "A grid labelled by its month; each day is a button named in full (“Friday, 27 November 2026”).",
      "Arrows move by day/week, PageUp/PageDown by month (Shift: year), Home/End to the week's ends.",
      "Today is marked with aria-current=\"date\"; disabled days announce as unavailable and can't be picked.",
      "Locale-aware without any date library — and arrows follow RTL.",
      "If a browser has no data for a locale (some embedded browsers ship reduced data), Intl quietly falls back to English rather than breaking.",
    ],
    props: [
      { name: "mode", type: `"single" | "range"`, default: `"single"`, description: "One day or a range." },
      { name: "value / defaultValue", type: "Date | null  ·  { from, to }", description: "Selection (depends on mode)." },
      { name: "onValueChange", type: "(value) => void", description: "Called on pick." },
      { name: "min / max", type: "Date", description: "Earliest / latest selectable day." },
      { name: "isDateDisabled", type: "(date) => boolean", description: "Block specific days." },
      { name: "locale", type: "string", description: "Defaults to the browser's language." },
      { name: "weekStartsOn", type: "0–6", description: "Override the locale's first weekday." },
    ],
  },

  "date-picker": {
    importLine: `import { DatePicker } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Single date and range",
        description: "Shows the date in the reader's own format; closes when the choice is complete.",
        code: `<Field label="Delivery date" hint="Weekdays only, from tomorrow.">
  <DatePicker value={date} onValueChange={setDate} min={tomorrow} isDateDisabled={isWeekend} />
</Field>

<Field label="Holiday">
  <DatePicker mode="range" value={range} onValueChange={setRange} />
</Field>`,
        align: "start",
        render: () => <PickerDemo />,
      },
    ],
    a11y: [
      "The trigger is a button named by its Field label; its text is the chosen date.",
      "The calendar takes focus when it opens; Escape closes and returns focus to the trigger.",
      "Need typing instead of clicking? Use Date Input, or put both side by side.",
    ],
    props: [
      { name: "mode", type: `"single" | "range"`, default: `"single"`, description: "One date or a range." },
      { name: "value / onValueChange", type: "Date | null  ·  { from, to }", description: "Selection." },
      { name: "min / max / isDateDisabled", type: "Date / Date / (d) => boolean", description: "Passed to the Calendar." },
      { name: "formatOptions", type: "Intl.DateTimeFormatOptions", default: `{ dateStyle: "medium" }`, description: "How the date is shown." },
      { name: "placeholder", type: "string", description: "Text before a date is picked." },
    ],
  },

  "date-input": {
    importLine: `import { DateInput } from "@yaykit/ui";`,
    sections: [
      {
        id: "typed",
        title: "Type the date",
        description: "Segments follow the locale's order. Type digits — it jumps on by itself — or use ArrowUp/Down.",
        code: `<Field label="Birthday">
  <DateInput onValueChange={setBirthday} />
</Field>`,
        align: "start",
        render: () => (
          <div className="grid gap-4">
            <Field label="Birthday (en-GB: day / month / year)">
              <DateInput locale="en-GB" onValueChange={(d) => d && toast(`Got ${d.toDateString()}`)} />
            </Field>
            <Field label="Birthday (en-US: month / day / year)">
              <DateInput locale="en-US" defaultValue={new Date(2026, 10, 27)} />
            </Field>
            <Field label="Birthday (ja-JP: year / month / day)">
              <DateInput locale="ja-JP" />
            </Field>
          </div>
        ),
      },
    ],
    a11y: [
      "A group named by its Field label; each segment is a spinbutton named Day / Month / Year.",
      "Empty segments announce “Empty”, so screen-reader users know what's left.",
      "Impossible dates (31 February) give null instead of a wrong date.",
    ],
    props: [
      { name: "value / defaultValue", type: "Date | null", description: "The date." },
      { name: "onValueChange", type: "(date: Date | null) => void", description: "A Date once complete and valid, else null." },
      { name: "locale", type: "string", description: "Segment order and separator." },
      { name: "segmentLabels", type: "{ day?, month?, year? }", description: "Translate the segment names." },
    ],
  },

  "navigation-menu": {
    importLine: `import {
  NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger,
  NavigationMenuContent, NavigationMenuLink, NavigationMenuCard, navigationMenuTriggerStyle,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "site",
        title: "Site navigation",
        description: "Panels pop out as one sticker that resizes as you move between items.",
        code: `<NavigationMenu aria-label="Sticker shop">
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Stickers</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuCard href="/animals" title="Animals">Cats, foxes, otters</NavigationMenuCard>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/about" className={navigationMenuTriggerStyle()}>About</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
        render: () => (
          <div className="flex min-h-[19rem] w-full justify-center">
            <NavigationMenu aria-label="Sticker shop">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Stickers</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid gap-1 sm:w-[30rem] sm:grid-cols-2">
                      <NavigationMenuCard href="#site" title="Animals">Cats, foxes and one very smug otter.</NavigationMenuCard>
                      <NavigationMenuCard href="#site" title="Food">Pizza slices, tacos, tiny cakes.</NavigationMenuCard>
                      <NavigationMenuCard href="#site" title="Plants">Cacti and succulents that never need water.</NavigationMenuCard>
                      <NavigationMenuCard href="#site" title="Words">Little phrases that say yay.</NavigationMenuCard>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Custom</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-full gap-1 sm:w-72">
                      <NavigationMenuCard href="#site" title="Upload a design">We cut a white edge around it.</NavigationMenuCard>
                      <NavigationMenuCard href="#site" title="Bulk orders">500+ stickers for events.</NavigationMenuCard>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink href="#site" className={navigationMenuTriggerStyle()}>About</NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        ),
      },
    ],
    a11y: [
      "A <nav> with a list; triggers are buttons with aria-expanded.",
      "Arrow keys move between items, Tab moves into an open panel, Escape closes it.",
      "Mark the current page's link with active so it gets aria-current=\"page\".",
    ],
    props: [
      { name: "viewport", type: "boolean", default: "true", description: "On NavigationMenu: one shared panel that resizes." },
      { name: "active", type: "boolean", description: "On NavigationMenuLink: the current page." },
      { name: "title", type: "ReactNode", description: "On NavigationMenuCard: the link's title." },
    ],
  },

  sidebar: {
    importLine: `import {
  SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter,
  SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  SidebarTrigger, SidebarInset, useSidebar,
} from "@yaykit/ui";`,
    sections: [
      {
        id: "app",
        title: "App shell",
        code: `<SidebarProvider>
  <Sidebar label="Studio">
    <SidebarHeader>…</SidebarHeader>
    <SidebarContent>
      <SidebarGroup label="Studio">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton icon={<HomeIcon />} isActive>Home</SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
    …
  </SidebarInset>
</SidebarProvider>`,
        align: "start",
        render: () => <SidebarDemo />,
      },
    ],
    a11y: [
      "An <aside> landmark with a name; the current page gets aria-current=\"page\".",
      "Collapsed, labels stay in the DOM as screen-reader text, and each icon shows a tooltip with its name.",
      "⌘B / Ctrl+B toggles it (set shortcut={null} to turn that off). On phones it's a Drawer with focus trapping.",
    ],
    props: [
      { name: "defaultOpen / open", type: "boolean", default: "true", description: "On SidebarProvider: expanded or rail." },
      { name: "shortcut", type: "string | null", default: `"b"`, description: "On SidebarProvider: ⌘/Ctrl + key." },
      { name: "isActive", type: "boolean", description: "On SidebarMenuButton: the current page." },
      { name: "icon / badge / tooltip", type: "ReactNode / ReactNode / string", description: "On SidebarMenuButton." },
      { name: "asChild", type: "boolean", description: "On SidebarMenuButton: render your own link." },
    ],
    propsFor: "Sidebar parts",
  },

  steps: {
    importLine: `import { Steps } from "@yaykit/ui";`,
    sections: [
      {
        id: "flow",
        title: "A checkout flow",
        description: "Done steps can be clicked to jump back.",
        code: `<Steps
  current={step}
  onStepClick={setStep}
  steps={[
    { title: "Design", description: "Draw your stickers" },
    { title: "Proof" },
    { title: "Print" },
    { title: "Ship" },
  ]}
/>`,
        render: () => <StepsDemo />,
      },
      {
        id: "vertical",
        title: "Vertical",
        code: `<Steps orientation="vertical" current={2} steps={…} />`,
        align: "start",
        render: () => (
          <Steps
            orientation="vertical"
            current={2}
            steps={[
              { title: "Order placed", description: "27 Nov, 09:14" },
              { title: "Printed", description: "27 Nov, 13:02" },
              { title: "Packing", description: "Happening now" },
              { title: "On its way" },
            ]}
          />
        ),
      },
    ],
    a11y: [
      "An ordered list; the current step has aria-current=\"step\".",
      "Finished steps say “(completed)” to screen readers, not just a check mark.",
    ],
    props: [
      { name: "steps", type: "{ title, description? }[]", description: "Required. The steps." },
      { name: "current", type: "number", description: "Required. Index of the current step (steps.length = all done)." },
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: "Direction." },
      { name: "onStepClick", type: "(index) => void", description: "Make finished steps clickable." },
    ],
  },

  timeline: {
    importLine: `import { Timeline, TimelineItem, TimelineTitle, TimelineTime, TimelineDescription } from "@yaykit/ui";`,
    sections: [
      {
        id: "order",
        title: "Order history",
        code: `<Timeline>
  <TimelineItem tone="mint" icon={<CheckIcon />}>
    <TimelineTitle>Delivered</TimelineTitle>
    <TimelineTime dateTime="2026-11-29">29 Nov · 10:42</TimelineTime>
    <TimelineDescription>Left with a neighbour.</TimelineDescription>
  </TimelineItem>
  …
</Timeline>`,
        align: "start",
        render: () => (
          <Timeline className="max-w-md">
            <TimelineItem tone="mint" icon={<Check />}>
              <TimelineTitle>Delivered</TimelineTitle>
              <TimelineTime dateTime="2026-11-29T10:42">29 Nov · 10:42</TimelineTime>
              <TimelineDescription>Left with your neighbour at number 12.</TimelineDescription>
            </TimelineItem>
            <TimelineItem tone="sunny" icon={<Truck />}>
              <TimelineTitle>Out for delivery</TimelineTitle>
              <TimelineTime dateTime="2026-11-29T07:15">29 Nov · 07:15</TimelineTime>
            </TimelineItem>
            <TimelineItem tone="sky" icon={<Brush />}>
              <TimelineTitle>Printed and cut</TimelineTitle>
              <TimelineTime dateTime="2026-11-27T13:02">27 Nov · 13:02</TimelineTime>
              <TimelineDescription>12 stickers on holographic vinyl.</TimelineDescription>
            </TimelineItem>
            <TimelineItem>
              <TimelineTitle>Order placed</TimelineTitle>
              <TimelineTime dateTime="2026-11-27T09:14">27 Nov · 09:14</TimelineTime>
            </TimelineItem>
          </Timeline>
        ),
      },
    ],
    a11y: ["An ordered list, so the number of events is announced.", "TimelineTime is a real <time> — give it a dateTime value."],
    props: [
      { name: "tone", type: `"paper" | "tomato" | "sunny" | "mint" | "sky"`, default: `"paper"`, description: "On TimelineItem: dot colour." },
      { name: "icon", type: "ReactNode", description: "On TimelineItem: icon inside the dot." },
      { name: "dateTime", type: "string", description: "On TimelineTime: machine-readable date." },
    ],
  },

  item: {
    importLine: `import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemGroup } from "@yaykit/ui";`,
    sections: [
      {
        id: "settings",
        title: "Settings rows",
        code: `<ItemGroup>
  <Item>
    <ItemMedia><BellIcon /></ItemMedia>
    <ItemContent>
      <ItemTitle>Order updates</ItemTitle>
      <ItemDescription>Email me when a pack ships.</ItemDescription>
    </ItemContent>
    <ItemActions><Switch aria-label="Order updates" /></ItemActions>
  </Item>
</ItemGroup>`,
        align: "start",
        render: () => (
          <ItemGroup className="w-full max-w-lg rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker">
            <Item>
              <ItemMedia><Bell /></ItemMedia>
              <ItemContent>
                <ItemTitle>Order updates</ItemTitle>
                <ItemDescription>Email me when a pack ships.</ItemDescription>
              </ItemContent>
              <ItemActions><Switch aria-label="Order updates" defaultChecked /></ItemActions>
            </Item>
            <Item>
              <ItemMedia><Box /></ItemMedia>
              <ItemContent>
                <ItemTitle>New packs</ItemTitle>
                <ItemDescription>Tell me when designers I follow publish.</ItemDescription>
              </ItemContent>
              <ItemActions><Switch aria-label="New packs" /></ItemActions>
            </Item>
          </ItemGroup>
        ),
      },
      {
        id: "links",
        title: "Clickable rows",
        description: "With asChild the whole row becomes your link; sticker rows lift on hover.",
        code: `<Item asChild variant="sticker">
  <a href="/designers/ani">…</a>
</Item>`,
        align: "start",
        render: () => (
          <div className="grid w-full max-w-lg gap-3">
            {[["Ani M.", "Smug cats · 42 packs", "mint"], ["Leo K.", "Tiny cacti · 18 packs", "sky"]].map(([n, d, t]) => (
              <Item key={n} asChild variant="sticker">
                <a href="#links">
                  <ItemMedia variant="plain"><Avatar><AvatarFallback tone={t as "mint"}>{n!.slice(0, 2)}</AvatarFallback></Avatar></ItemMedia>
                  <ItemContent>
                    <ItemTitle>{n}</ItemTitle>
                    <ItemDescription>{d}</ItemDescription>
                  </ItemContent>
                  <ItemActions><span aria-hidden="true" className="font-display text-xl">→</span></ItemActions>
                </a>
              </Item>
            ))}
          </div>
        ),
      },
    ],
    a11y: ["A layout helper — the semantics come from what you render (a link, a button, a list item).", "Give controls inside a row their own labels (aria-label on the Switch)."],
    props: [
      { name: "Item variant", type: `"plain" | "outline" | "sticker"`, default: `"plain"`, description: "On Item: frame." },
      { name: "size", type: `"sm" | "md"`, default: `"md"`, description: "On Item: padding." },
      { name: "asChild", type: "boolean", description: "On Item: render as your link/button." },
      { name: "ItemMedia variant", type: `"icon" | "image" | "plain"`, default: `"icon"`, description: "On ItemMedia." },
    ],
  },

  image: {
    importLine: `import { Image } from "@yaykit/ui";`,
    sections: [
      {
        id: "frames",
        title: "Frames",
        description: "Plain, a die-cut sticker, or an instant-photo snapshot with a caption.",
        code: `<Image src={src} alt="A sunny hill" ratio="4 / 3" />
<Image src={src} alt="A sunny hill" frame="sticker" tilt="left" />
<Image src={src} alt="A sunny hill" frame="snapshot" caption="Summer, 2026" tilt="right" />`,
        render: () => (
          <div className="flex flex-wrap items-center justify-center gap-8">
            <Image src={sunnySvg} alt="A sunny hill with a red ball" ratio="4 / 3" containerClassName="w-48" />
            <Image src={sunnySvg} alt="A sunny hill with a red ball" frame="sticker" tilt="left" ratio="4 / 3" containerClassName="w-48" />
            <Image src={sunnySvg} alt="A sunny hill with a red ball" frame="snapshot" caption="Summer, 2026" tilt="right" ratio="1" containerClassName="w-48" />
          </div>
        ),
      },
      {
        id: "fallback",
        title: "Loading and broken images",
        description: "A dashed outline breathes while loading; a broken file shows its alt text instead of an empty box.",
        code: `<Image src="/missing.png" alt="Mochi the cat" frame="snapshot" caption="Mochi" />`,
        render: () => <Image src="/missing-photo.png" alt="Mochi the cat, asleep" frame="snapshot" caption="Mochi" ratio="1" containerClassName="w-48" />,
      },
    ],
    a11y: [
      "alt is required: describe the picture, or pass alt=\"\" when it's purely decorative.",
      "Broken images keep their alt as an accessible name, and show it on screen.",
      "ratio reserves the space before loading, so the page doesn't jump.",
    ],
    props: [
      { name: "alt", type: "string", description: "Required." },
      { name: "frame", type: `"none" | "sticker" | "snapshot"`, default: `"none"`, description: "Border style." },
      { name: "ratio", type: "string", description: "e.g. \"4 / 3\"." },
      { name: "caption", type: "ReactNode", description: "Shown under the picture." },
      { name: "tilt", type: `"left" | "right" | "none"`, default: `"none"`, description: "Resting angle." },
      { name: "fallback", type: "ReactNode", description: "Custom broken-image content." },
    ],
  },

  "progress-circle": {
    importLine: `import { ProgressCircle } from "@yaykit/ui";`,
    sections: [
      {
        id: "sizes",
        title: "Sizes, tones and spinning",
        code: `<ProgressCircle aria-label="Uploading" value={70} size="lg" />
<ProgressCircle aria-label="Printing" value={64} tone="sunny" />
<ProgressCircle aria-label="Working" value={null} />`,
        render: () => <LiveCircle />,
      },
    ],
    a11y: ["role=\"progressbar\" with value and a text value (“64%”).", "Give it a name with aria-label or aria-labelledby.", "value={null} spins; the spin stops under reduced motion."],
    props: [
      { name: "value", type: "number | null", default: "null", description: "Progress, or null for indeterminate." },
      { name: "max", type: "number", default: "100", description: "The value that means done." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Diameter." },
      { name: "tone", type: `"mint" | "sunny" | "primary"`, default: `"mint"`, description: "Ring colour." },
      { name: "label", type: "ReactNode | null", description: "Replace the % in the middle." },
    ],
  },
};
