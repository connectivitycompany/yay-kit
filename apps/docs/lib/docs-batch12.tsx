"use client";

import { useMemo, useRef, useState } from "react";
import {
  Banner,
  BottomNavigation,
  Button,
  Countdown,
  DateRangePicker,
  Field,
  MasonryGallery,
  PhoneInput,
  SortableList,
  SpeedDial,
  TimePicker,
  TransferList,
  toast,
  type DateRange,
  type GalleryImage,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const ic = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const icons = {
  copy: ic("M9 9h10v10H9zM5 15V5h10"),
  share: ic("M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"),
  print: ic("M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"),
  heart: ic("M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"),
  home: ic("M4 11l8-7 8 7v9h-5v-6H9v6H4z"),
  search: ic("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"),
  chat: ic("M4 5h16v11H9l-5 4z"),
  user: ic("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6"),
  spark: ic("M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"),
};

const stickerArt = (bg: string, fg: string, h: number, text: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${h}"><rect width="400" height="${h}" fill="${bg}"/><g fill="${fg}" opacity=".18">${Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % h}" r="${18 + (i % 4) * 8}"/>`).join("")}</g><text x="200" y="${h / 2}" font-family="system-ui, sans-serif" font-size="44" font-weight="800" fill="${fg}" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
const gallery: GalleryImage[] = [
  ["#d7381b", "#fff", 520, "Holo cats", "Holo cats — our best seller"],
  ["#ffc531", "#1d1a2b", 300, "Suns", "Vinyl suns"],
  ["#3fc1a0", "#1d1a2b", 420, "Ferns", "Matte ferns"],
  ["#5aa9ff", "#1d1a2b", 360, "Waves", "Glitter waves"],
  ["#e2569c", "#fff", 280, "Hearts", "Puffy hearts"],
  ["#1d1a2b", "#ffc531", 460, "Stars", "Night stars"],
  ["#fff6e9", "#d7381b", 340, "Tomatoes", "Tiny tomatoes"],
].map(([bg, fg, h, t, alt]) => ({ src: stickerArt(bg as string, fg as string, h as number, t as string), alt: alt as string, width: 400, height: h as number, caption: alt as string }));

const fruits = ["Holo cats", "Matte foxes", "Vinyl suns", "Glitter stars", "Puffy hearts", "Night stars", "Tiny tomatoes", "Ferns"].map((t) => ({ value: t, label: t }));

const TransferDemo = () => {
  const [chosen, setChosen] = useState<string[]>(["Vinyl suns"]);
  return (
    <div className="flex w-full flex-col gap-3">
      <TransferList className="w-full" options={fruits} value={chosen} onValueChange={setChosen} labels={{ available: "All packs", chosen: "In my box" }} />
      <p className="text-sm text-fg-muted">In the box: {chosen.join(", ") || "nothing yet"}</p>
    </div>
  );
};

const BottomNavDemo = () => {
  const [tab, setTab] = useState("home");
  return (
    <div className="flex min-h-[26rem] w-80 max-w-full flex-col overflow-hidden rounded-[34px] border-[6px] border-edge bg-canvas shadow-sticker-lift">
      <div className="grid flex-1 place-items-center p-6 text-center">
        <p className="min-w-0 wrap-anywhere font-display text-3xl font-extrabold capitalize">{tab}</p>
      </div>
      <BottomNavigation
        value={tab}
        onValueChange={setTab}
        items={[
          { value: "home", label: "Home", icon: icons.home },
          { value: "search", label: "Search", icon: icons.search },
          { value: "inbox", label: "Inbox", icon: icons.chat, badge: 3 },
          { value: "me", label: "Me", icon: icons.user },
        ]}
      />
    </div>
  );
};

const BottomNavScroll = ({ whileScrolling, labels }: { whileScrolling: "hide" | "minimize"; labels?: "all" | "active" }) => {
  const [tab, setTab] = useState("home");
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div className="relative h-[26rem] w-72 overflow-hidden rounded-[34px] border-[6px] border-edge bg-canvas shadow-sticker-lift">
      <div ref={scrollRef} role="region" tabIndex={0} aria-label={`Example page, bar set to ${whileScrolling}`} className="h-full overflow-y-auto outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:-outline-offset-4 focus-visible:outline-focus">
        <ul className="m-0 flex list-none flex-col gap-3 p-4 pb-24">
          {Array.from({ length: 12 }, (_, i) => <li key={i} className="rounded-[14px] border-2 border-line bg-surface px-4 py-5 font-semibold">Sticker sheet {i + 1}</li>)}
        </ul>
      </div>
      <BottomNavigation
        className="absolute inset-x-0 bottom-0"
        aria-label={`Main, ${whileScrolling}`}
        whileScrolling={whileScrolling}
        labels={labels}
        scrollRef={scrollRef}
        value={tab}
        onValueChange={setTab}
        items={[
          { value: "home", label: "Home", icon: icons.home },
          { value: "search", label: "Search", icon: icons.search },
          { value: "inbox", label: "Inbox", icon: icons.chat, badge: 3 },
          { value: "me", label: "Me", icon: icons.user },
        ]}
      />
    </div>
  );
};

const TimeDemo = () => {
  const [t, setT] = useState<string | null>("09:30");
  return (
    <div className="flex flex-wrap items-end gap-6">
      <Field label="Pickup (your locale)">
        <TimePicker value={t} onValueChange={setT} minuteStep={15} />
      </Field>
      <Field label="24-hour">
        <TimePicker hourCycle={24} value={t} onValueChange={setT} />
      </Field>
      <Field label="12-hour">
        <TimePicker hourCycle={12} value={t} onValueChange={setT} locale="en-US" />
      </Field>
      <p className="w-full text-sm text-fg-muted">Value: <code className="font-mono text-fg">{t ?? "null"}</code></p>
    </div>
  );
};

const RangeDemo = () => {
  const [r, setR] = useState<DateRange>({ from: null, to: null });
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="Report dates">
        <DateRangePicker value={r} onValueChange={setR} />
      </Field>
    </div>
  );
};

type Task = { id: string; title: string; note: string };
const SortDemo = () => {
  const [items, setItems] = useState<Task[]>([
    { id: "1", title: "Design the holo pack", note: "Due Monday" },
    { id: "2", title: "Print test sheet", note: "Matte + holo" },
    { id: "3", title: "Cut and peel test", note: "Check the white edge" },
    { id: "4", title: "Ship to the shop", note: "Friday" },
  ]);
  return (
    <SortableList
      className="w-full max-w-md"
      label="Launch checklist"
      items={items}
      getKey={(t) => t.id}
      getLabel={(t) => t.title}
      onReorder={setItems}
      renderItem={(t, { index }) => (
        <div className="flex items-center gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent font-display text-sm font-extrabold text-on-accent">{index + 1}</span>
          <div className="min-w-0">
            <p className="m-0 truncate font-semibold">{t.title}</p>
            <p className="m-0 text-xs text-fg-muted">{t.note}</p>
          </div>
        </div>
      )}
    />
  );
};

const PhoneDemo = () => {
  const [v, setV] = useState("");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="Phone number" hint="We'll text you when your stickers ship.">
        <PhoneInput value={v} onValueChange={setV} />
      </Field>
      <p className="text-sm text-fg-muted">Stored as: <code className="font-mono text-fg">{v || "—"}</code></p>
    </div>
  );
};

const CountdownDemo = () => {
  const launch = useMemo(() => new Date(Date.now() + ((2 * 24 + 5) * 60 + 42) * 60_000 + 17_000), []);
  const soon = useMemo(() => new Date(Date.now() + 15_000), []);
  return (
    <div className="flex flex-col items-center gap-8">
      <Countdown to={launch} size="lg" label="Time until the holo drop" />
      <Countdown
        to={soon}
        units={["minutes", "seconds"]}
        size="sm"
        completed={<p className="font-display text-xl font-extrabold">🎉 It&apos;s live!</p>}
      />
    </div>
  );
};

const BannerDemo = () => {
  const [key, setKey] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="overflow-hidden rounded-card border-2 border-line">
        <Banner key={key} dismissible icon={icons.spark} action={<a href="#" className="font-bold underline underline-offset-2">See packs →</a>}>
          New: holo packs are back for one week only.
        </Banner>
        <div className="h-24 bg-sunken" />
      </div>
      <Button variant="paper" size="sm" className="self-start" onClick={() => setKey((k) => k + 1)}>Show it again</Button>
      <div className="flex flex-col gap-2 overflow-hidden rounded-card border-2 border-line">
        <Banner tone="ink">Free shipping on orders over 20 stickers.</Banner>
        <Banner tone="mint">Your order shipped!</Banner>
        <Banner tone="tomato">Shop closes early today.</Banner>
      </div>
    </div>
  );
};

export const batch12Docs: Record<string, ComponentDoc> = {
  "speed-dial": {
    importLine: `import { SpeedDial } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Fan out",
        description: "Press the round button. Every action keeps a visible label, so nothing hides behind hover.",
        code: `<SpeedDial
  label="Quick actions"
  actions={[
    { label: "Copy", icon: <CopyIcon />, onSelect: copy },
    { label: "Share", icon: <ShareIcon /> },
  ]}
/>`,
        render: () => (
          <div className="flex h-80 items-end justify-center gap-24 pb-2">
            <SpeedDial
              label="Quick actions"
              actions={[
                { label: "Copy", icon: icons.copy, onSelect: () => toast("Copied") },
                { label: "Share", icon: icons.share, onSelect: () => toast("Shared") },
                { label: "Print", icon: icons.print, onSelect: () => toast("Printing…") },
                { label: "Love it", icon: icons.heart, onSelect: () => toast("Loved ♥") },
              ]}
            />
            <SpeedDial
              direction="right"
              label="More actions"
              actions={[
                { label: "Copy", icon: icons.copy },
                { label: "Share", icon: icons.share },
              ]}
            />
          </div>
        ),
      },
    ],
    a11y: [
      "The main button has aria-expanded and controls the action list.",
      "Arrow keys in the fan direction move along the actions; Escape folds it and returns focus.",
      "Labels are always visible, not hover-only tooltips.",
    ],
    props: [
      { name: "label", type: "string", description: "Names the main button." },
      { name: "actions", type: "{ label; icon; onSelect? }[]", description: "3–6 is the sweet spot." },
      { name: "direction", type: `"up" | "down" | "left" | "right"`, default: `"up"`, description: "Which way it fans out." },
      { name: "open / defaultOpen / onOpenChange", type: "boolean", description: "Control it yourself." },
    ],
  },

  "transfer-list": {
    importLine: `import { TransferList } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Pick and move",
        description: "Tick items, then use the arrow buttons. Each side has its own search and select-all.",
        code: `<TransferList
  options={packs}
  value={chosen}
  onValueChange={setChosen}
  labels={{ available: "All packs", chosen: "In my box" }}
/>`,
        render: () => <TransferDemo />,
        align: "start",
      },
    ],
    a11y: ["Each side is a named region with checkboxes and a mixed-state select-all.", "Move buttons are labelled by destination; moves are announced politely."],
    props: [
      { name: "options", type: "{ value; label; text?; disabled? }[]", description: "Everything that can be chosen." },
      { name: "value / defaultValue", type: "string[]", description: "Keys on the chosen side, in order." },
      { name: "searchable", type: "boolean", default: "true", description: "A search box on each side." },
      { name: "labels", type: "object", description: "Rename the sides and translate every string." },
    ],
  },

  "bottom-navigation": {
    importLine: `import { BottomNavigation } from "@yaykit/ui";`,
    sections: [
      {
        id: "phone",
        title: "In a phone frame",
        description: "The current tab peels up off the bar. Add `fixed` to pin it to the bottom of the screen.",
        code: `<BottomNavigation
  fixed
  value={tab}
  onValueChange={setTab}
  items={[
    { value: "home", label: "Home", icon: <HomeIcon />, href: "/" },
    { value: "inbox", label: "Inbox", icon: <ChatIcon />, badge: 3 },
  ]}
/>`,
        render: () => <BottomNavDemo />,
      },
      {
        id: "scrolling",
        title: "Out of the way while reading",
        description: "Scroll the phone. The first bar slides away, the second gets smaller. Both come back on the way up.",
        code: `<BottomNavigation fixed whileScrolling="hide" … />
<BottomNavigation fixed whileScrolling="minimize" labels="active" … />`,
        render: () => <><BottomNavScroll whileScrolling="hide" /><BottomNavScroll whileScrolling="minimize" labels="active" /></>,
      },
    ],
    a11y: ["A nav landmark; the current item has aria-current=\"page\".", "Badges are read out (“Inbox, 3 new”).", "Respects the iPhone home-bar safe area.", "A hidden bar comes back as soon as something in it gets keyboard focus."],
    props: [
      { name: "items", type: "{ value; label; icon; href?; badge? }[]", description: "3–5 tabs." },
      { name: "value", type: "string", description: "The current tab." },
      { name: "onValueChange", type: "(value) => void", description: "Called on press." },
      { name: "fixed", type: "boolean", default: "false", description: "Pin to the bottom edge." },
      { name: "labels", type: `"all" | "active"`, default: `"all"`, description: "Show every label, or only the current tab's. Screen readers get them all." },
      { name: "whileScrolling", type: `"stay" | "hide" | "minimize"`, default: `"stay"`, description: "What it does as people scroll down." },
      { name: "scrollRef", type: "RefObject<HTMLElement>", description: "The scrolling element, when it isn't the page." },
      { name: "renderLink", type: "(item, props) => ReactNode", description: "Use your router's Link." },
    ],
  },

  masonry: {
    importLine: `import { Masonry, MasonryGallery } from "@yaykit/ui";`,
    sections: [
      {
        id: "gallery",
        title: "Gallery with lightbox",
        description: "Click a picture to see it big. ← → step through, Escape closes.",
        code: `<MasonryGallery images={[{ src, alt, width, height, caption }]} columns={{ minWidth: 200 }} />`,
        render: () => <MasonryGallery className="w-full" images={gallery} columns={{ minWidth: 180 }} />,
        align: "start",
      },
    ],
    a11y: ["Columns keep the DOM order, so screen readers and Tab go in a sensible order.", "Each thumbnail is a button named after its picture; the lightbox is a dialog that traps focus."],
    props: [
      { name: "images", type: "{ src; alt; width; height; caption? }[]", description: "Width and height stop layout jumps." },
      { name: "columns", type: "number | { minWidth }", default: "{ minWidth: 220 }", description: "Fixed count or responsive." },
      { name: "gap", type: "number", default: "16", description: "Space in px." },
    ],
  },

  "time-picker": {
    importLine: `import { TimePicker } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Your clock, your way",
        description: "The first box follows your locale; the others force a clock. Type digits or use ↑ ↓ (the first one steps by 15 minutes).",
        code: `<Field label="Pickup">
  <TimePicker value={time} onValueChange={setTime} minuteStep={15} />
</Field>`,
        render: () => <TimeDemo />,
        align: "start",
      },
    ],
    a11y: ["A group of spinbuttons, labelled by its Field.", "Value is always 24-hour “HH:mm”, whatever the display."],
    props: [
      { name: "value / defaultValue", type: `string | null`, description: `"HH:mm", like <input type="time">.` },
      { name: "hourCycle", type: "12 | 24", description: "Default: from the locale." },
      { name: "minuteStep", type: "number", default: "1", description: "Arrow-key step for minutes." },
      { name: "name", type: "string", description: "Adds a hidden input for forms." },
    ],
  },

  "date-range-picker": {
    importLine: `import { DateRangePicker, defaultRangePresets } from "@yaykit/ui";`,
    sections: [
      {
        id: "presets",
        title: "With quick presets",
        description: "Pick two days on the calendar, or tap a preset.",
        code: `<DateRangePicker value={range} onValueChange={setRange} />

// your own presets
<DateRangePicker presets={[{ label: "Next weekend", range: () => ({ from, to }) }]} />`,
        render: () => <RangeDemo />,
      },
    ],
    a11y: ["The calendar is a grid with full keyboard support (see Calendar).", "Presets are toggle buttons; the active one has aria-pressed."],
    props: [
      { name: "value / defaultValue", type: "{ from; to }", description: "The range." },
      { name: "presets", type: "{ label; range() }[]", default: "defaultRangePresets()", description: "Quick picks." },
      { name: "min / max", type: "Date", description: "Limits." },
    ],
  },

  "sortable-list": {
    importLine: `import { SortableList } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Drag or keyboard",
        description: "Drag the grip. Or Tab to a grip, Space to pick up, ↑ ↓ to move, Space to drop, Escape to undo.",
        code: `<SortableList
  label="Launch checklist"
  items={tasks}
  getKey={(t) => t.id}
  getLabel={(t) => t.title}
  onReorder={setTasks}
  renderItem={(t) => t.title}
/>`,
        render: () => <SortDemo />,
      },
    ],
    a11y: ["Grips are toggle buttons (aria-pressed while held).", "Pick-up, every move and the drop are announced with the position (“3 of 4”)."],
    props: [
      { name: "items", type: "T[]", description: "Your list." },
      { name: "getKey / getLabel", type: "(item) => string", description: "Stable id and spoken name." },
      { name: "renderItem", type: "(item, { dragging, index }) => ReactNode", description: "Row content." },
      { name: "onReorder", type: "(items: T[]) => void", description: "The new order." },
      { name: "labels", type: "object", description: "Translate the announcements." },
    ],
  },

  "phone-input": {
    importLine: `import { PhoneInput } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Country + number",
        description: "Pick a country (names in your language), type the number. Pasting “+374 …” picks the country for you.",
        code: `<Field label="Phone number">
  <PhoneInput value={phone} onValueChange={setPhone} />
</Field>`,
        render: () => <PhoneDemo />,
      },
    ],
    a11y: ["The country picker is a button that opens a searchable list; type a name, ISO code or +code. Pass `native` for the browser's own select.", "The number is a tel input with the right keyboard and autocomplete."],
    props: [
      { name: "value / defaultValue", type: "string", description: "E.164, e.g. “+37491234567”." },
      { name: "onValueChange", type: "(e164, { country, national }) => void", description: "Fires on every change." },
      { name: "defaultCountry", type: "string", description: "ISO code; default from the locale." },
      { name: "native", type: "boolean", default: "false", description: "Use the browser's own select for the country instead of the searchable list." },
      { name: "name", type: "string", description: "Adds a hidden input with the E.164 value." },
    ],
  },

  countdown: {
    importLine: `import { Countdown } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "To a date",
        description: "The small one finishes in 15 seconds and swaps to its `completed` content.",
        code: `<Countdown to={launchDate} size="lg" label="Time until the holo drop" />
<Countdown to={soon} units={["minutes", "seconds"]} completed={<p>It's live!</p>} />`,
        render: () => <CountdownDemo />,
      },
    ],
    a11y: ["A timer role; screen readers hear a calm summary once a minute, not every tick.", "Unit names are translated by the browser."],
    props: [
      { name: "to", type: "Date | string | number", description: "The moment." },
      { name: "units", type: `("days" | "hours" | "minutes" | "seconds")[]`, description: "Which boxes to show." },
      { name: "completed", type: "ReactNode", description: "Shown when time is up." },
      { name: "onComplete", type: "() => void", description: "Called once at zero." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Digit size." },
    ],
  },

  banner: {
    importLine: `import { Banner } from "@yaykit/ui";`,
    sections: [
      {
        id: "basic",
        title: "Announcements",
        description: "With `storageKey`, a closed banner stays closed on that device.",
        code: `<Banner dismissible storageKey="holo-week" icon={<SparkIcon />} action={<a href="/packs">See packs →</a>}>
  New: holo packs are back for one week only.
</Banner>
<Banner tone="ink">Free shipping on orders over 20 stickers.</Banner>`,
        render: () => <BannerDemo />,
        align: "start",
      },
    ],
    a11y: ["A region named “Announcement” (rename with `label`).", "The close button is labelled and the dismissal is remembered without breaking if storage is blocked."],
    props: [
      { name: "tone", type: `"sunny" | "tomato" | "mint" | "ink" | "paper"`, default: `"sunny"`, description: "Colour." },
      { name: "icon / action", type: "ReactNode", description: "Optional extras." },
      { name: "dismissible", type: "boolean", default: "false", description: "Adds a close button." },
      { name: "storageKey", type: "string", description: "Remember the close." },
    ],
  },
};
