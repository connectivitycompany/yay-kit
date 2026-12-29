"use client";

import { useState } from "react";
import { Button, ColumnMapper, ConditionBuilder, Dice, DurationInput, Field, Input, Knob, MagnetWords, OpeningHours, Polaroid, PrizeWheel, PullCord, PunchCard, SessionTimeout, ShortcutRecorder, SignedInDevices, SplitFlap, UnsavedBar, durationText, isOpenAt, matchConditions, toast, type ConditionField, type ConditionSet, type DeviceSession, type WeekHours } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const labelsProp = { name: "labels", type: "Partial<…Labels>", description: "Every word it shows, to change or translate." };
const localeProp = { name: "locale", type: "string", description: "For dates and numbers. Defaults to the page's language." };

const orderFields: ConditionField[] = [
  { id: "total", label: "Total", type: "number" },
  { id: "country", label: "Country", type: "choice", options: [{ id: "fi", label: "Finland" }, { id: "pt", label: "Portugal" }, { id: "jp", label: "Japan" }] },
  { id: "customer", label: "Customer", type: "text" },
  { id: "date", label: "Date", type: "date" },
];
const orders = [
  { id: 1042, customer: "Mika Laine", country: "fi", total: 48, date: "2026-12-18" },
  { id: 1043, customer: "Inês Prado", country: "pt", total: 126, date: "2026-12-18" },
  { id: 1044, customer: "Yuki Hara", country: "jp", total: 74, date: "2026-12-19" },
  { id: 1045, customer: "Aino Salo", country: "fi", total: 210, date: "2026-12-20" },
];
const Conditions = () => {
  const [set, setSet] = useState<ConditionSet>({ match: "all", rules: [{ id: "a", field: "total", op: "more", value: "50" }] });
  const found = orders.filter((o) => matchConditions(o, set, orderFields));
  return (
    <div className="flex w-full max-w-3xl flex-col gap-5">
      <ConditionBuilder fields={orderFields} value={set} onValueChange={setSet} />
      <p role="status" className="m-0 font-semibold">{found.length ? found.map((o) => `${o.id}, ${o.customer}, €${o.total}`).join(" · ") : "No orders match"}</p>
    </div>
  );
};

const sheet = {
  columns: ["Full name", "E-mail", "Phone no.", "Notes"],
  rows: [["Mika Laine", "mika@example.com", "+358 40 000 0114", "Likes blue"], ["Inês Prado", "ines@example.com", "", "Gift wrap"], ["Yuki Hara", "yuki@example.com", "+81 90 0000 0114", ""]],
};
const Mapper = () => (
  <ColumnMapper
    {...sheet}
    fields={[{ id: "name", label: "Name", required: true, also: ["customer"] }, { id: "email", label: "Email", required: true, also: ["mail"] }, { id: "phone", label: "Phone", also: ["mobile"] }, { id: "birthday", label: "Birthday" }]}
    onImport={async (rows) => { await pause(700); toast(`${rows.length} people imported`); }}
  />
);

const cafe: WeekHours = { 0: [], 1: [{ from: "08:00", to: "12:00" }, { from: "13:00", to: "17:00" }], 2: [{ from: "08:00", to: "17:00" }], 3: [{ from: "08:00", to: "17:00" }], 4: [{ from: "08:00", to: "17:00" }], 5: [{ from: "08:00", to: "01:00" }], 6: [] };
const Hours = () => {
  const [hours, setHours] = useState(cafe);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <OpeningHours value={hours} onValueChange={setHours} />
      <p className="m-0 font-semibold">On Friday at 23:30 you&apos;d be {isOpenAt(hours, new Date(2026, 4, 1, 23, 30)) ? "open" : "closed"}.</p>
    </div>
  );
};

const Duration = () => {
  const [m, setM] = useState<number | null>(90);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Field label="How long does it take?" hint="Like 1h 30m, 1:30 or 90."><DurationInput value={m} onValueChange={setM} min={5} max={2880} /></Field>
      <p className="m-0 text-fg-muted">{m === null ? "Nothing yet" : `${m} minutes, or ${durationText(m)}`}</p>
    </div>
  );
};

const Shortcuts = () => (
  <div className="flex w-full max-w-md flex-col gap-5">
    {([["Open search", "mod+k"], ["New order", "mod+shift+o"], ["Print a label", ""]] as const).map(([action, keys]) => (
      <div key={action} className="flex flex-col gap-2"><span className="font-display font-bold">{action}</span><ShortcutRecorder action={action} defaultValue={keys} taken={{ "mod+k": "Open search", "mod+shift+o": "New order" }} /></div>
    ))}
  </div>
);

const Unsaved = () => {
  const [saved, setSaved] = useState("Harbour Bikes");
  const [name, setName] = useState(saved);
  return (
    <div className="flex min-h-48 w-full max-w-xl flex-col justify-between gap-6">
      <Field label="Shop name" className="max-w-sm"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <UnsavedBar inline guard={false} dirty={name !== saved} onDiscard={() => setName(saved)} onSave={async () => { await pause(600); if (!name.trim()) return "A shop needs a name."; setSaved(name); }} />
    </div>
  );
};

const Timeout = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Pretend I walked away</Button>
      <SessionTimeout open={open} onOpenChange={setOpen} seconds={60} onStay={() => toast("Good, you're here")} onSignOut={() => toast("You'd be signed out now")} />
    </>
  );
};

const now = new Date("2026-12-20T12:00:00Z");
const Devices = () => {
  const [devices, setDevices] = useState<DeviceSession[]>([
    { id: "a", name: "Firefox on Windows", kind: "computer", place: "Turku", lastActive: now, current: true },
    { id: "b", name: "YaYShop on iPhone", kind: "phone", place: "Turku", lastActive: "2026-12-20T09:00:00Z" },
    { id: "c", name: "Safari on iPad", kind: "tablet", place: "Porto", lastActive: "2026-12-02T09:00:00Z" },
  ]);
  return <SignedInDevices devices={devices} now={now} onSignOut={async (id) => { await pause(400); setDevices((d) => d.filter((x) => x.id !== id)); }} onSignOutOthers={async () => { await pause(400); setDevices((d) => d.filter((x) => x.current)); }} />;
};

const Knobs = () => (
  <div className="flex flex-wrap items-start justify-center gap-x-12 gap-y-8">
    <Knob label="Volume" defaultValue={62} format={(v) => `${v}%`} size={148} />
    <Knob label="Bass" min={-12} max={12} defaultValue={3} format={(v) => `${v > 0 ? "+" : ""}${v} dB`} />
    <Knob label="Oven" min={50} max={250} step={10} defaultValue={180} format={(v) => `${v}°`} />
  </div>
);

const places = ["Lisbon", "Oslo", "Kyoto", "Tbilisi", "Quito"];
const Flaps = () => {
  const [i, setI] = useState(0);
  return (
    <div className="flex flex-col items-center gap-7">
      <SplitFlap text={places[i]!} length={8} className="text-[clamp(1.7rem,8vw,3.5rem)]" />
      <Button onClick={() => setI((i + 1) % places.length)}>Next train</Button>
    </div>
  );
};

const Cord = () => {
  const [on, setOn] = useState(true);
  return (
    <div className="flex w-full max-w-md items-start justify-between rounded-card px-10 pb-10 transition-colors duration-500 motion-reduce:transition-none" style={{ background: on ? "#ffe7a8" : "#23232f", color: on ? "#1c1b1a" : "#f4f1ea" }}>
      <p className="m-0 pt-16 font-display text-3xl font-extrabold tracking-[-0.04em]">{on ? "Lights on" : "Good night"}</p>
      <PullCord label="Lamp" checked={on} onCheckedChange={setOn} className="[--yay-color-fg-muted:#8d8778] [--yay-color-fg:currentColor]" />
    </div>
  );
};

const lunch = [{ id: "ramen", label: "Ramen" }, { id: "falafel", label: "Falafel" }, { id: "pizza", label: "Pizza" }, { id: "soup", label: "Soup" }, { id: "curry", label: "Curry" }, { id: "tacos", label: "Tacos" }];
const Wheel = () => <PrizeWheel label="Lunch wheel" prizes={lunch} resultLabel={(p) => `${p} it is`} />;

const Punch = () => {
  const [n, setN] = useState(6);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <PunchCard title="Corner Coffee" reward="The tenth cup is on us" total={10} punched={n} onClaim={() => { setN(0); toast("Enjoy your coffee"); }} />
      <Button variant="paper" disabled={n >= 10} onClick={() => setN(n + 1)}>Buy a coffee</Button>
    </div>
  );
};

const Photo = () => {
  const [film, setFilm] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Polaroid key={film} caption="Kettle Lane, 18:40" seconds={7}>
        <svg viewBox="0 0 200 200" role="img" aria-label="A row of houses by the water at sunset">
          <defs><linearGradient id="dusk" x2="0" y2="1"><stop offset="0" stopColor="#3f5f8c" /><stop offset="0.6" stopColor="#f0a267" /><stop offset="1" stopColor="#ffd98a" /></linearGradient></defs>
          <rect width="200" height="200" fill="url(#dusk)" /><circle cx="142" cy="96" r="20" fill="#fff1c2" />
          <path d="M8 132V84l20-18 20 18v48z" fill="#c4513a" /><path d="M48 132V68h36v64z" fill="#2f6b6b" /><path d="M84 132V92l17-20 17 20v40z" fill="#e2b13e" /><path d="M118 132v-28h52v28z" fill="#6b4a63" />
          <path d="M18 92h8v11h-8zM31 92h8v11h-8zM55 78h8v11h-8zM69 78h8v11h-8zM55 100h8v11h-8zM97 98h8v12h-8zM128 112h9v9h-9zM150 112h9v9h-9z" fill="#ffe9a8" />
          <rect y="132" width="200" height="68" fill="#35577a" /><path d="M20 148h38M76 156h54M118 144h46M30 172h60M112 176h66" stroke="#f6c587" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        </svg>
      </Polaroid>
      <Button variant="ghost" size="sm" onClick={() => setFilm(film + 1)}>Take another</Button>
    </div>
  );
};

const Magnets = () => <MagnetWords words={["the", "moon", "soup", "slow", "sings", "my", "small", "under", "kettle", "loud", "tomorrow", "and", "forgets", "sea"]} />;

export const moreDocs: Record<string, ComponentDoc> = {
  "condition-builder": {
    importLine: `import { ConditionBuilder, matchConditions } from "@yaykit/ui";`,
    sections: [
      {
        id: "rules",
        title: "Filter orders",
        description: "Change a rule and the list under it follows. matchConditions does the checking, in the browser or on your server.",
        code: `const [set, setSet] = useState({ match: "all", rules: [] });

<ConditionBuilder
  fields={[
    { id: "total", label: "Total", type: "number" },
    { id: "country", label: "Country", type: "choice", options: countries },
    { id: "date", label: "Date", type: "date" },
  ]}
  value={set}
  onValueChange={setSet}
/>

orders.filter((order) => matchConditions(order, set, fields))`,
        render: () => <Conditions />,
        align: "start",
      },
    ],
    a11y: ["Each box says which condition it belongs to and what it's for.", "A new condition gets focus. Removing one moves focus to its neighbour.", "Rules you haven't finished are skipped, so the list never empties while you type."],
    props: [
      { name: "fields", type: "ConditionField[]", description: "id, label and a type: text, number, date or choice." },
      { name: "value / defaultValue", type: "ConditionSet", description: "match: \"all\" or \"any\", and the rules." },
      { name: "onValueChange", type: "(value) => void", description: "After every change. Plain data, ready to save." },
      { name: "max", type: "number", default: "10", description: "The most conditions." },
      labelsProp,
    ],
  },
  "column-mapper": {
    importLine: `import { ColumnMapper, guessColumns } from "@yaykit/ui";`,
    sections: [
      {
        id: "import",
        title: "Import people from a spreadsheet",
        description: "It guessed three columns from their names. You check, choose what's missing and import.",
        code: `<ColumnMapper
  columns={["Full name", "E-mail", "Phone no.", "Notes"]}
  rows={rows}
  fields={[
    { id: "name", label: "Name", required: true },
    { id: "email", label: "Email", required: true, also: ["mail"] },
    { id: "phone", label: "Phone" },
  ]}
  onImport={(people) => api.addPeople(people)}
/>`,
        render: () => <Mapper />,
        align: "start",
      },
    ],
    a11y: ["Every menu is named after the field it fills, and its example rows are read with it.", "A missing or doubled column is explained, and focus goes to its menu.", "Columns you don't use are listed, so nothing is lost quietly."],
    props: [
      { name: "columns / rows", type: "string[] / string[][]", description: "The headings and rows, from any CSV reader." },
      { name: "fields", type: "ImportField[]", description: "What you need. also lists other names for a column." },
      { name: "onImport", type: "(rows, mapping) => string | void | Promise", description: "Rows keyed by your ids. Return a message if it didn't work." },
      { name: "samples", type: "number", default: "3", description: "How many example rows to show." },
      labelsProp,
    ],
  },
  "opening-hours": {
    importLine: `import { OpeningHours, isOpenAt } from "@yaykit/ui";`,
    sections: [
      {
        id: "week",
        title: "A café's week",
        description: "Monday has a lunch break and Friday closes after midnight.",
        code: `const [hours, setHours] = useState({
  1: [{ from: "08:00", to: "12:00" }, { from: "13:00", to: "17:00" }],
  5: [{ from: "08:00", to: "01:00" }],
});

<OpeningHours value={hours} onValueChange={setHours} />

isOpenAt(hours, new Date())`,
        render: () => <Hours />,
        align: "start",
      },
    ],
    a11y: ["Every switch and time says which day it's for.", "Type a time any way you like (9, 930, 9:30 pm) or pick it from the list.", "Overlapping hours are read out straight away.", "Copying a day to the others is announced."],
    props: [
      { name: "value / defaultValue", type: "WeekHours", description: "Lists of from and to for each weekday. 0 is Sunday." },
      { name: "onValueChange", type: "(value) => void", description: "After every change." },
      { name: "weekStartsOn", type: "0 | 1 | 6", default: "1", description: "1 is Monday." },
      labelsProp,
      localeProp,
    ],
  },
  "duration-input": {
    importLine: `import { DurationInput, parseDuration, durationText } from "@yaykit/ui";`,
    sections: [
      {
        id: "type",
        title: "Type it your way",
        description: "Try 1:30, 90, 1.5h or 2 days. The arrow keys go up and down by 15 minutes.",
        code: `<Field label="How long does it take?">
  <DurationInput value={minutes} onValueChange={setMinutes} min={5} />
</Field>`,
        render: () => <Duration />,
      },
    ],
    a11y: ["Text it can't read stays in the box, with a hint read out under it.", "Up and Down change the time.", "Works inside a Field, with its label and hint."],
    props: [
      { name: "value / defaultValue", type: "number | null", description: "In minutes." },
      { name: "onValueChange", type: "(minutes) => void", description: "When you leave the box, press Enter or use the arrows." },
      { name: "min / max / step", type: "number", default: "0 / a year / 15", description: "In minutes." },
      { name: "unclear", type: "string", description: "The hint for text it can't read." },
      { name: "units", type: "{ d, h, m }", description: "Short names for days, hours and minutes." },
    ],
  },
  "shortcut-recorder": {
    importLine: `import { ShortcutRecorder } from "@yaykit/ui";`,
    sections: [
      {
        id: "keys",
        title: "Choose your own keys",
        description: "Press a box, then the keys. Two of these are taken, so try giving one to the other.",
        code: `<ShortcutRecorder
  action="Open search"
  defaultValue="mod+k"
  taken={{ "mod+shift+o": "New order" }}
  onValueChange={saveShortcut}
/>`,
        render: () => <Shortcuts />,
      },
    ],
    a11y: ["Plain letters are refused, so typing never sets something off.", "Tab always leaves the box and Escape cancels, so nobody gets stuck.", "Keys are spoken as words, like Command Shift O."],
    props: [
      { name: "action", type: "string", description: "What the shortcut does. Names the box." },
      { name: "value / defaultValue", type: "string", description: "Like \"mod+shift+k\". mod is ⌘ on a Mac and Ctrl elsewhere." },
      { name: "taken", type: "Record<string, string>", description: "Shortcuts in use and what they do." },
      { name: "onValueChange", type: "(value) => void", description: "Empty when it's cleared." },
      labelsProp,
    ],
  },
  "unsaved-bar": {
    importLine: `import { UnsavedBar } from "@yaykit/ui";`,
    sections: [
      {
        id: "form",
        title: "Change the name",
        description: "The bar comes up as soon as something differs. An empty name can't be saved.",
        code: `<UnsavedBar
  dirty={name !== saved}
  onSave={() => api.save(name)}
  onDiscard={() => setName(saved)}
/>`,
        render: () => <Unsaved />,
      },
    ],
    a11y: ["Read out when it appears and when the save is done.", "It doesn't take focus away from what you're typing.", "Closing the tab with changes asks first."],
    props: [
      { name: "dirty", type: "boolean", description: "True while something isn't saved." },
      { name: "onSave", type: "() => string | void | Promise", description: "Return a message if it didn't work." },
      { name: "onDiscard", type: "() => void", description: "Put the old values back." },
      { name: "guard", type: "boolean", default: "true", description: "Ask before the tab closes." },
      { name: "inline", type: "boolean", default: "false", description: "Stay in place instead of at the bottom of the screen." },
      labelsProp,
    ],
  },
  "session-timeout": {
    importLine: `import { SessionTimeout } from "@yaykit/ui";`,
    sections: [
      {
        id: "ask",
        title: "Ask before signing out",
        code: `<SessionTimeout
  after={15}
  seconds={60}
  onStay={() => api.renew()}
  onSignOut={() => signOut()}
/>`,
        render: () => <Timeout />,
      },
    ],
    a11y: ["Meets the WCAG timing rule: a warning, at least 20 seconds, and one key to stay.", "“Stay signed in” has focus, and Escape does the same.", "The time left is read out a few times, not every second."],
    props: [
      { name: "after", type: "number", description: "Quiet minutes before it asks. Leave out to open it yourself." },
      { name: "seconds", type: "number", default: "60", description: "Time to answer, never under 20." },
      { name: "onStay / onSignOut", type: "() => void", description: "Renew the session, or end it." },
      { name: "open / onOpenChange", type: "boolean / (open) => void", description: "To open it yourself." },
      labelsProp,
    ],
  },
  "signed-in-devices": {
    importLine: `import { SignedInDevices } from "@yaykit/ui";`,
    sections: [
      {
        id: "devices",
        title: "Where you're signed in",
        code: `<SignedInDevices
  devices={[{ id: "a", name: "Firefox on Windows", kind: "computer", place: "Turku", lastActive, current: true }]}
  onSignOut={(id) => api.endSession(id)}
  onSignOutOthers={() => api.endOthers()}
/>`,
        render: () => <Devices />,
      },
    ],
    a11y: ["Each button names the device it signs out.", "Signing out everywhere else asks first.", "The result is read out and focus goes back to the list."],
    props: [
      { name: "devices", type: "DeviceSession[]", description: "id, name, kind, place, lastActive, and current for this one." },
      { name: "onSignOut", type: "(id) => string | void | Promise", description: "Return a message if it didn't work." },
      { name: "onSignOutOthers", type: "() => string | void | Promise", description: "Leave out to hide the button." },
      labelsProp,
      localeProp,
    ],
  },
  knob: {
    importLine: `import { Knob } from "@yaykit/ui";`,
    sections: [
      {
        id: "turn",
        title: "Turn it",
        description: "Drag around it, or use the arrow keys.",
        code: `<Knob
  label="Bass"
  min={-12}
  max={12}
  defaultValue={3}
  format={(v) => \`\${v} dB\`}
/>`,
        render: () => <Knobs />,
      },
    ],
    a11y: ["A slider to a screen reader, with your words for the value.", "Arrows go one step, Page Up and Down a tenth, Home and End to the ends."],
    props: [
      { name: "label", type: "string", description: "Its name, also shown under it." },
      { name: "value / defaultValue", type: "number", description: "Where it points." },
      { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "How far it goes, and how finely." },
      { name: "format", type: "(value) => string", description: "The value as words." },
      { name: "size", type: "number", default: "112", description: "Across, in px." },
    ],
  },
  "split-flap": {
    importLine: `import { SplitFlap } from "@yaykit/ui";`,
    sections: [
      {
        id: "board",
        title: "Next train",
        code: `<SplitFlap text={place} length={8} className="text-6xl" />`,
        render: () => <Flaps />,
      },
    ],
    a11y: ["The text is read once, not letter by letter.", "With reduced motion the new text is simply there."],
    props: [
      { name: "text", type: "string", description: "Letters, numbers and simple signs." },
      { name: "length", type: "number", description: "How many cards. Defaults to the text." },
      { name: "align", type: "\"start\" | \"end\"", default: "\"start\"", description: "Which side a short text sits on." },
      { name: "announce", type: "boolean", default: "true", description: "Turn off for clocks and counters." },
    ],
  },
  "pull-cord": {
    importLine: `import { PullCord } from "@yaykit/ui";`,
    sections: [
      {
        id: "lamp",
        title: "Bathroom light",
        description: "Pull it down and let go. A click works too.",
        code: `<PullCord label="Lamp" checked={on} onCheckedChange={setOn} />`,
        render: () => <Cord />,
      },
    ],
    a11y: ["A switch to a screen reader, on or off.", "A click, Space or Enter does the same as a pull."],
    props: [
      { name: "label", type: "string", description: "What it turns on." },
      { name: "checked / defaultChecked", type: "boolean", description: "On or off." },
      { name: "onCheckedChange", type: "(checked) => void", description: "After a pull or a click." },
      { name: "length", type: "number", default: "120", description: "Cord length in px." },
    ],
  },
  "prize-wheel": {
    importLine: `import { PrizeWheel } from "@yaykit/ui";`,
    sections: [
      {
        id: "lunch",
        title: "Where's lunch?",
        description: "For a real prize, decide on your server with pick. The wheel only shows it.",
        code: `<PrizeWheel
  prizes={[{ id: "ramen", label: "Ramen" }, { id: "soup", label: "Soup" }]}
  pick={() => api.spin()}
  spins={1}
  onResult={(prize) => save(prize)}
/>`,
        render: () => <Wheel />,
      },
    ],
    a11y: ["The result is read out when the wheel stops.", "With reduced motion it goes straight to the result.", "If your server fails, the spin isn't used up."],
    props: [
      { name: "prizes", type: "{ id, label, weight? }[]", description: "Two or more. weight makes one more likely." },
      { name: "pick", type: "() => string | Promise<string>", description: "Returns the winning id. Without it the browser picks." },
      { name: "spins", type: "number", description: "How many turns someone gets." },
      { name: "onResult", type: "(prize) => void", description: "When it stops." },
      { name: "spinLabel / resultLabel", type: "string / (prize) => string", description: "The words." },
    ],
  },
  "punch-card": {
    importLine: `import { PunchCard } from "@yaykit/ui";`,
    sections: [
      {
        id: "coffee",
        title: "Ten coffees",
        description: "The holes are real: what's behind the card shows through.",
        code: `<PunchCard
  title="Corner Coffee"
  reward="The tenth cup is on us"
  total={10}
  punched={6}
  onClaim={claim}
/>`,
        render: () => <Punch />,
      },
    ],
    a11y: ["The count is written out, and read when it changes.", "The reward button only comes when the card is full."],
    props: [
      { name: "title / reward", type: "string", description: "Whose card it is and what a full one gets." },
      { name: "total / punched", type: "number", description: "Holes on the card, and how many are punched." },
      { name: "onClaim", type: "() => void", description: "Shows a button on a full card." },
      { name: "countLabel / leftLabel", type: "functions", description: "The words for the count." },
    ],
  },
  polaroid: {
    importLine: `import { Polaroid } from "@yaykit/ui";`,
    sections: [
      {
        id: "photo",
        title: "Wait for it",
        code: `<Polaroid caption="Kettle Lane, 18:40" seconds={7}>
  <img src="/houses.jpg" alt="A row of houses by the water at sunset" />
</Polaroid>`,
        render: () => <Photo />,
      },
    ],
    a11y: ["The picture's description is there from the start.", "With reduced motion it's already developed."],
    props: [
      { name: "caption", type: "string", description: "Written on the white edge." },
      { name: "seconds", type: "number", default: "6", description: "Until the picture is all there." },
      { name: "shakeLabel", type: "string | null", default: "\"Shake it\"", description: "null hides the button." },
      { name: "onDeveloped", type: "() => void", description: "When it's done." },
    ],
  },
  dice: {
    importLine: `import { Dice } from "@yaykit/ui";`,
    sections: [
      {
        id: "roll",
        title: "Roll two",
        code: `<Dice count={2} onRoll={(values) => move(values)} />`,
        render: () => <Dice />,
      },
    ],
    a11y: ["The numbers and their sum are read out when they land.", "With reduced motion they land at once."],
    props: [
      { name: "count", type: "number", default: "2", description: "1 to 6 dice." },
      { name: "defaultValue", type: "number[]", description: "What they show before the first roll." },
      { name: "onRoll", type: "(values) => void", description: "When they've landed." },
      { name: "size", type: "number", default: "72", description: "One die, in px." },
      { name: "rollLabel / resultLabel", type: "string / (values, sum) => string", description: "The words." },
    ],
  },
  "magnet-words": {
    importLine: `import { MagnetWords } from "@yaykit/ui";`,
    sections: [
      {
        id: "poem",
        title: "Fridge poetry",
        code: `<MagnetWords
  words={["the", "moon", "soup", "sings", "slow"]}
  onPoemChange={(lines) => save(lines)}
/>`,
        render: () => <Magnets />,
      },
    ],
    a11y: ["Every word is a button: Enter puts it on the door, arrow keys nudge it.", "The poem is read line by line as it grows."],
    props: [
      { name: "words", type: "string[]", description: "The words in the tray." },
      { name: "onPoemChange", type: "(lines) => void", description: "The poem, one string for each line." },
      { name: "label / help / emptyLabel / clearLabel", type: "string", description: "The words around the words." },
    ],
  },
};
