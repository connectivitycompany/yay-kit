"use client";

import { useState } from "react";
import {
  MultiSelect, FilterBar, JsonViewer, EmojiPicker, ModelPicker, WorkspaceSwitcher,
  PricingTable, QuantityStepper, ProductCard, CartSummary,
  PasswordStrength, LoginForm, TwoFactorSetup, ImageCropper, cropImage,
  Field, PasswordInput, Button,
  type FilterValue, type CartLine, type CropArea, type Billing,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

/** A drawn stand-in photo (no image files needed). */
export const art = (bg: string, fg: string, shape: "tote" | "mug" | "cap" | "portrait" = "tote", w = 800, h = 800) => {
  const s = {
    tote: `<path d="M260 330h280l30 330H230z" fill="${fg}"/><path d="M320 330c0-90 160-90 160 0" fill="none" stroke="${fg}" stroke-width="26"/>`,
    mug: `<rect x="250" y="300" width="250" height="300" rx="30" fill="${fg}"/><path d="M500 360h50a60 60 0 0 1 0 120h-50" fill="none" stroke="${fg}" stroke-width="30"/>`,
    cap: `<path d="M220 520a180 180 0 0 1 360 0z" fill="${fg}"/><path d="M560 520h120v30H360z" fill="${fg}"/>`,
    portrait: `<circle cx="${w / 2}" cy="${h * 0.42}" r="${h * 0.16}" fill="${fg}"/><path d="M${w / 2 - h * 0.3} ${h}a${h * 0.3} ${h * 0.3} 0 0 1 ${h * 0.6} 0z" fill="${fg}"/>`,
  }[shape];
  const vw = shape === "portrait" ? w : 800;
  const vh = shape === "portrait" ? h : 800;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}"><rect width="100%" height="100%" fill="${bg}"/><circle cx="${vw * 0.8}" cy="${vh * 0.18}" r="${vh * 0.1}" fill="#fff" opacity=".35"/>${s}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const TAGS = ["Design", "Engineering", "Marketing", "Sales", "Support", "Finance", "Legal", "People"].map((l) => ({ value: l.toLowerCase(), label: l }));

const MultiDemo = () => {
  const [v, setV] = useState(["design", "support"]);
  return <Field label="Teams" hint="Pick up to 4." className="w-full max-w-sm"><MultiSelect options={TAGS} value={v} onValueChange={setV} max={4} /></Field>;
};

const ROWS = [
  { name: "Fix login redirect", status: "open", owner: "ana", tag: "bug" },
  { name: "New pricing page", status: "review", owner: "li", tag: "feature" },
  { name: "Speed up search", status: "open", owner: "li", tag: "perf" },
  { name: "Dark mode charts", status: "done", owner: "sam", tag: "feature" },
  { name: "Export to CSV", status: "open", owner: "sam", tag: "feature" },
  { name: "Typo on invoices", status: "done", owner: "ana", tag: "bug" },
];
const FilterDemo = () => {
  const [v, setV] = useState<FilterValue>({ status: ["open"] });
  const [q, setQ] = useState("");
  const hits = ROWS.filter((r) => (!v.status?.length || v.status.includes(r.status)) && (!v.owner?.length || v.owner.includes(r.owner)) && (!v.tag?.length || v.tag.includes(r.tag)) && r.name.toLowerCase().includes(q.toLowerCase()));
  const count = (k: keyof (typeof ROWS)[number], val: string) => ROWS.filter((r) => r[k] === val).length;
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar search={q} onSearchChange={setQ} value={v} onValueChange={setV} resultCount={hits.length}
        facets={[
          { id: "status", label: "Status", options: ["open", "review", "done"].map((s) => ({ value: s, label: s[0]!.toUpperCase() + s.slice(1), count: count("status", s) })) },
          { id: "owner", label: "Owner", options: [["ana", "Ana"], ["li", "Li"], ["sam", "Sam"]].map(([value, label]) => ({ value: value!, label: label!, count: count("owner", value!) })) },
          { id: "tag", label: "Tag", options: ["bug", "feature", "perf"].map((t) => ({ value: t, label: t, count: count("tag", t) })) },
        ]} />
      <ul className="m-0 flex list-none flex-col divide-y divide-line rounded-card border-2 border-line p-0 text-sm">
        {hits.map((r) => <li key={r.name} className="flex justify-between gap-2 px-3 py-2"><span className="min-w-0 wrap-anywhere font-semibold">{r.name}</span><span className="min-w-0 wrap-break-word text-fg-muted">{r.status} · {r.owner}</span></li>)}
        {hits.length === 0 ? <li className="px-3 py-6 text-center text-fg-muted">Nothing matches these filters.</li> : null}
      </ul>
    </div>
  );
};

const ORDER = { id: "ord_8F2K", status: "paid", total: 18.4, currency: "EUR", customer: { name: "Test Customer", vip: false }, items: [{ sku: "LAT-OAT", qty: 2, price: 4.2 }, { sku: "BAG-SES", qty: 1, price: 3.5 }], refunds: [], note: null };

const EmojiDemo = () => {
  const [picked, setPicked] = useState<string[]>(["👍", "🎉", "❤️"]);
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="m-0 text-sm">Picked: <span className="text-xl">{picked.join(" ")}</span></p>
      <EmojiPicker recent={picked} onSelect={(e) => setPicked([e.char, ...picked.filter((c) => c !== e.char)].slice(0, 8))} />
    </div>
  );
};

const MODELS = [
  { id: "swift", name: "Swift S", description: "Quick answers, drafts and short chats.", speed: 3 as const, cost: 1 as const, context: 32000 },
  { id: "balanced", name: "Balanced M", description: "Good at most things. A safe default.", speed: 2 as const, cost: 2 as const, context: 128000, badge: "Default" },
  { id: "deep", name: "Deep L", description: "Long documents, careful reasoning and code.", speed: 1 as const, cost: 3 as const, context: 200000 },
];
const ModelDemo = () => {
  const [m, setM] = useState("balanced");
  return <div className="flex flex-col items-start gap-2"><ModelPicker models={MODELS} value={m} onValueChange={setM} locale="en-US" /><p className="m-0 text-sm text-fg-muted">Using <strong className="text-fg">{MODELS.find((x) => x.id === m)?.name}</strong></p></div>;
};

const WorkspaceDemo = () => {
  const [w, setW] = useState("studio");
  const [said, setSaid] = useState("");
  return (
    <div className="flex w-64 flex-col gap-2 rounded-card border-2 border-line bg-sunken p-2">
      <WorkspaceSwitcher value={w} onValueChange={setW} onCreate={() => setSaid("New workspace…")}
        workspaces={[{ id: "studio", name: "Pebble Studio", plan: "Pro plan · 12 people" }, { id: "side", name: "Side Quest", plan: "Free", unread: 3 }, { id: "club", name: "Book Club", plan: "Free" }]}
        user={{ name: "Sam Test", email: "sam@example.com" }}
        actions={[{ id: "p", label: "Profile", icon: "👤", onSelect: () => setSaid("Profile") }, { id: "s", label: "Settings", icon: "⚙️", onSelect: () => setSaid("Settings") }, { id: "o", label: "Sign out", tone: "danger", onSelect: () => setSaid("Signed out") }]} />
      <p className="m-0 px-2 text-xs text-fg-muted" role="status">{said}</p>
    </div>
  );
};

const PricingDemo = () => {
  const [b, setB] = useState<Billing>("year");
  const [chosen, setChosen] = useState("");
  return (
    <div className="flex w-full flex-col gap-2">
      <PricingTable billing={b} onBillingChange={setB} onSelect={(id, bb) => setChosen(`${id} · ${bb}ly`)} yearlyNote="2 months free" current="free" currency="USD" locale="en-US"
        plans={[
          { id: "free", name: "Free", description: "For trying things out.", price: { month: 0, year: 0 }, highlights: ["3 projects", "1 GB storage", "Community help"] },
          { id: "pro", name: "Pro", description: "For small teams shipping often.", price: { month: 12, year: 10 }, featured: true, badge: "Most popular", highlights: ["Unlimited projects", "100 GB storage", "Email help in a day"] },
          { id: "biz", name: "Business", description: "For bigger teams and rules.", price: null, highlights: ["SSO and audit log", "Custom contracts", "A named contact"] },
        ]}
        features={[
          { label: "Projects", values: { free: "3", pro: "Unlimited", biz: "Unlimited" } },
          { label: "Storage", values: { free: "1 GB", pro: "100 GB", biz: "1 TB" } },
          { label: "Version history", values: { free: "7 days", pro: "1 year", biz: "Forever" } },
          { label: "Two-step sign-in", group: "Security", values: { free: true, pro: true, biz: true } },
          { label: "Single sign-on (SSO)", group: "Security", values: { biz: true } },
          { label: "Audit log", group: "Security", values: { pro: false, biz: true } },
        ]} />
      {chosen ? <p className="m-0 text-sm" role="status">Chose: {chosen}</p> : null}
    </div>
  );
};

const StepperDemo = () => {
  const [n, setN] = useState(2);
  const [gone, setGone] = useState(false);
  return gone ? <Button variant="paper" size="sm" onClick={() => { setGone(false); setN(1); }}>Add it back</Button> : (
    <div className="flex items-center gap-4">
      <QuantityStepper label="Quantity of Oat latte" value={n} onValueChange={setN} max={9} onRemove={() => setGone(true)} />
      <QuantityStepper size="sm" label="Small stepper" value={n} onValueChange={setN} max={9} />
    </div>
  );
};

const ProductDemo = () => {
  const [wish, setWish] = useState<Record<string, boolean>>({ mug: true });
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [col, setCol] = useState("Sand");
  const tones: Record<string, [string, string]> = { Sand: ["#f1e6d0", "#c9a66b"], Ink: ["#dfe3ea", "#2b3445"], Tomato: ["#ffe1d9", "#e5533d"] };
  return (
    <div className="grid w-full gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" }}>
      <ProductCard name="Canvas tote" href="#" image={art(...tones[col]!, "tote")} price={24} compareAt={32} currency="EUR" locale="en-IE" rating={4.5} reviews={128}
        swatches={Object.keys(tones).map((n) => ({ name: n, color: tones[n]![1] }))} swatch={col} onSwatchChange={setCol}
        wished={!!wish.tote} onWishedChange={(x) => setWish({ ...wish, tote: x })} added={added.tote} onAdd={() => setAdded({ ...added, tote: true })} />
      <ProductCard name="Stoneware mug" href="#" image={art("#e3efe4", "#3e8e5a", "mug")} price={16} currency="EUR" locale="en-IE" rating={5} reviews={42} badge="New"
        wished={!!wish.mug} onWishedChange={(x) => setWish({ ...wish, mug: x })} added={added.mug} onAdd={() => setAdded({ ...added, mug: true })} />
      <ProductCard name="Six-panel cap" href="#" image={art("#e6e4f7", "#5a4fc4", "cap")} price={22} currency="EUR" locale="en-IE" rating={4} reviews={9} soldOut onAdd={() => {}} />
    </div>
  );
};

const CartDemo = () => {
  const [lines, setLines] = useState<CartLine[]>([
    { id: "tote", name: "Canvas tote", options: "Sand", price: 24, qty: 1, image: art("#f1e6d0", "#c9a66b", "tote", 200, 200) },
    { id: "mug", name: "Stoneware mug", options: "Green", price: 16, qty: 2, image: art("#e3efe4", "#3e8e5a", "mug", 200, 200), max: 5 },
  ]);
  const [done, setDone] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <CartSummary lines={lines} currency="EUR" locale="en-IE" shipping={4.9} freeShippingAt={75} taxRate={0}
        onQtyChange={(id, q) => setLines(lines.map((l) => (l.id === id ? { ...l, qty: q } : l)))}
        onRemove={(id) => setLines(lines.filter((l) => l.id !== id))}
        onApplyCoupon={(c) => (c.toUpperCase() === "HELLO10" ? { discount: 10, label: "−€10 welcome" } : "That code isn't valid. Try HELLO10.")}
        onCheckout={() => setDone(true)} />
      {done ? <p role="status" className="m-0 text-sm">Checkout pressed (demo).</p> : null}
    </div>
  );
};

const StrengthDemo = () => {
  const [pw, setPw] = useState("");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="New password"><PasswordInput autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
      <PasswordStrength value={pw} personal={["Sam Test", "sam@example.com"]} />
    </div>
  );
};

const LoginDemo = () => {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [ok, setOk] = useState("");
  return ok ? (
    <div className="flex flex-col items-center gap-2"><p className="m-0 font-bold" role="status">{ok}</p><Button size="sm" variant="paper" onClick={() => setOk("")}>Back</Button></div>
  ) : (
    <LoginForm mode={mode} onModeChange={setMode} onForgot={() => setOk("A reset link would be sent (demo).")}
      providers={[{ id: "a", label: "Passkey", icon: "🔑" }]} onProvider={() => setOk("Passkey sign-in (demo).")}
      footer={<p className="m-0 text-center text-xs text-fg-muted">Demo: any email works; the password “demo-pass-1” signs in.</p>}
      onSubmit={async (v) => { await new Promise((r) => setTimeout(r, 600)); if (mode === "sign-in" && v.password !== "demo-pass-1") return "That email and password don't match."; setOk(mode === "sign-in" ? "Signed in (demo)." : `Account made for ${v.name} (demo).`); }} />
  );
};

const TwoFactorDemo = () => {
  const [done, setDone] = useState(false);
  const [key, setKey] = useState(0);
  return done ? (
    <div className="flex flex-col items-center gap-2"><p className="m-0 font-bold" role="status">✓ Two-step sign-in is on.</p><Button size="sm" variant="paper" onClick={() => { setDone(false); setKey(key + 1); }}>Start again</Button></div>
  ) : (
    <div className="flex w-full flex-col items-center gap-2">
      <TwoFactorSetup key={key} secret="JBSWY3DPEHPK3PXP" issuer="Yay Demo" account="sam@example.com" backupCodes={["4f7k-2m9q", "8h3d-6t1x", "2r5w-9b4n", "7c1p-3v8z", "5j6g-1y2e", "9a4s-8u7l"]}
        onVerify={async (c) => { await new Promise((r) => setTimeout(r, 400)); return c === "123456"; }} onDone={() => setDone(true)} />
      <p className="m-0 text-xs text-fg-muted">Demo: the code 123456 works.</p>
    </div>
  );
};

const CropDemo = () => {
  const src = art("#ffd9c7", "#e5533d", "portrait", 900, 700);
  const [area, setArea] = useState<CropArea | null>(null);
  const [out, setOut] = useState("");
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      <ImageCropper src={src} onCropChange={setArea} className="w-72" />
      <div className="flex flex-col items-center gap-2">
        <Button size="sm" onClick={async () => area && setOut(await cropImage(src, area, 160))}>Save photo</Button>
        {out ? <img src={out} alt="Cropped preview" className="size-24 rounded-full border-2 border-edge" /> : <span className="grid min-h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-dashed border-line p-2 text-center text-xs wrap-anywhere text-fg-muted">Preview</span>}
        {area ? <code className="text-[11px] text-fg-muted">{area.width}×{area.height} at {area.x},{area.y}</code> : null}
      </div>
    </div>
  );
};

export const top12Docs: Record<string, ComponentDoc> = {
  "multi-select": {
    importLine: `import { MultiSelect } from "@yaykit/ui";`,
    sections: [{ id: "teams", title: "Pick several", code: `<Field label="Teams"><MultiSelect options={teams} value={picked} onValueChange={setPicked} max={4} /></Field>`, render: () => <MultiDemo />, align: "start" }],
    a11y: [
      "A combobox with a listbox marked aria-multiselectable; focus stays in the text box.",
      "Enter toggles the highlighted option and the list stays open; Escape closes it.",
      "Backspace in an empty box removes the last chip; every chip has its own “Remove …” button.",
      "Adds, removes and the count are announced (“Soy added. 3 selected.”).",
    ],
    props: [
      { name: "options", type: "{ value, label, disabled?, keywords? }[]", description: "What can be picked." },
      { name: "value / defaultValue", type: "string[]", description: "Picked values." },
      { name: "onValueChange", type: "(value: string[]) => void", description: "Called on every change." },
      { name: "max", type: "number", description: "Most that can be picked." },
    ],
  },
  "filter-bar": {
    importLine: `import { FilterBar, type FilterValue } from "@yaykit/ui";`,
    sections: [{ id: "issues", title: "Filter a list", code: `<FilterBar facets={facets} value={filters} onValueChange={setFilters} search={q} onSearchChange={setQ} resultCount={rows.length} />`, render: () => <FilterDemo />, align: "start" }],
    a11y: [
      "The whole bar is a search landmark named “Filters”.",
      "Each facet button says how many are on (“Status, 1 selected”) and opens a list of real checkboxes in a fieldset.",
      "Active filters are a list of chips, each with a named remove button; “Clear all” resets everything.",
      "The result count is a status, so it's read out as filters change.",
    ],
    props: [
      { name: "facets", type: "{ id, label, options: { value, label, count? }[] }[]", description: "One menu per facet. A search box appears past 7 options." },
      { name: "value / onValueChange", type: "Record<string, string[]>", description: "What's on, per facet." },
      { name: "search / onSearchChange", type: "string", description: "Optional free-text search." },
      { name: "resultCount", type: "number", description: "Shown and announced." },
    ],
  },
  "json-viewer": {
    importLine: `import { JsonViewer } from "@yaykit/ui";`,
    sections: [{ id: "order", title: "An API response", code: `<JsonViewer label="GET /orders/ord_8F2K" data={order} defaultExpandDepth={1} />`, render: () => <JsonViewer className="w-full max-w-lg" label="GET /orders/ord_8F2K" data={ORDER} />, align: "start" }],
    a11y: [
      "Each object or array is a button with aria-expanded — no custom tree widget to learn.",
      "Closed branches say their size (“2 items”, “6 keys”).",
      "Types are coloured and also shown the JSON way (quotes for strings, null, true), so colour isn't the only clue.",
      "Expand all, Collapse all and Copy JSON are plain buttons.",
    ],
    props: [
      { name: "data", type: "unknown", description: "Anything JSON-like." },
      { name: "label", type: "string", default: '"JSON"', description: "Heading." },
      { name: "defaultExpandDepth", type: "number", default: "1", description: "Levels open at first." },
      { name: "copyable", type: "boolean", default: "true", description: "Show Copy JSON." },
    ],
  },
  "emoji-picker": {
    importLine: `import { EmojiPicker, EMOJI_CATEGORIES } from "@yaykit/ui";`,
    sections: [{ id: "pick", title: "Pick an emoji", code: `<EmojiPicker recent={recent} onSelect={(e) => insert(e.char)} />`, render: () => <EmojiDemo />, align: "center" }],
    a11y: [
      "Every emoji is a button named in words (“thumbs up”), so it isn't read as a symbol code.",
      "The grid is one Tab stop; arrow keys, Home and End move inside it (flipped for right-to-left).",
      "Search matches names; category buttons jump to their heading.",
      "The bottom line shows the focused emoji's name for sighted keyboard users.",
    ],
    props: [
      { name: "onSelect", type: "(e: { char, name }) => void", description: "Called on pick." },
      { name: "recent", type: "string[]", description: "Shown first, newest first." },
      { name: "categories", type: "EmojiCategory[]", default: "EMOJI_CATEGORIES", description: "Bring your own set." },
      { name: "columns", type: "number", default: "8", description: "Grid width." },
    ],
  },
  "model-picker": {
    importLine: `import { ModelPicker } from "@yaykit/ui";`,
    sections: [{ id: "models", title: "Pick a model", code: `<ModelPicker models={models} value={model} onValueChange={setModel} />`, render: () => <ModelDemo />, align: "start" }],
    a11y: [
      "A menu of radio items, so the chosen model is announced as checked.",
      "Speed and cost are dots for the eye and words for everyone (“Fast”, “High cost”).",
      "The trigger says both what it is and the current choice (“Model: Balanced M”).",
    ],
    props: [
      { name: "models", type: "{ id, name, description?, speed?, cost?, context?, badge?, disabled? }[]", description: "speed and cost are 1–3." },
      { name: "value / onValueChange", type: "string", description: "The model id." },
      { name: "label", type: "string", default: '"Model"', description: "Menu heading and trigger name." },
    ],
  },
  "workspace-switcher": {
    importLine: `import { WorkspaceSwitcher } from "@yaykit/ui";`,
    sections: [{ id: "sidebar", title: "Top of a sidebar", code: `<WorkspaceSwitcher workspaces={list} value={current} onValueChange={switchTo} onCreate={newWorkspace} user={me} actions={[{ id: "out", label: "Sign out", tone: "danger", onSelect: signOut }]} />`, render: () => <WorkspaceDemo />, align: "center" }],
    a11y: [
      "A menu button; workspaces are radio items so the current one is announced.",
      "Unread counts are part of the name (“Side Quest, 3 unread”).",
      "Use compact in a collapsed sidebar: the square stays, and the button is named “Workspace: …”.",
    ],
    props: [
      { name: "workspaces", type: "{ id, name, plan?, color?, unread? }[]", description: "The list." },
      { name: "value / onValueChange", type: "string", description: "Current workspace id." },
      { name: "onCreate", type: "() => void", description: "Shows “New workspace”." },
      { name: "user / actions", type: "{ name, email? } / { id, label, icon?, onSelect, tone? }[]", description: "The account part of the menu." },
      { name: "compact", type: "boolean", description: "Only the square." },
    ],
  },
  "pricing-table": {
    importLine: `import { PricingTable } from "@yaykit/ui";`,
    sections: [{ id: "plans", title: "Plans and comparison", code: `<PricingTable plans={plans} features={features} billing={billing} onBillingChange={setBilling} onSelect={(id, billing) => checkout(id, billing)} yearlyNote="2 months free" current="free" />`, render: () => <PricingDemo />, align: "start" }],
    a11y: [
      "Monthly / Yearly is a radio group with arrow keys.",
      "Each plan is a list item with its own heading; prices say “/ month, billed yearly”.",
      "The comparison is a real table with row and column headers; ✓ and — are also said as “Included” / “Not included”.",
      "The current plan's button is disabled and named “… — your current plan”.",
    ],
    props: [
      { name: "plans", type: "{ id, name, description?, price: { month, year } | null, highlights?, featured?, badge?, cta? }[]", description: "price is per month; null shows “Custom”." },
      { name: "features", type: "{ label, group?, values: Record<planId, boolean | string> }[]", description: "Optional comparison table." },
      { name: "billing / onBillingChange", type: '"month" | "year"', description: "The switch." },
      { name: "onSelect", type: "(planId, billing) => void", description: "A plan's button." },
      { name: "currency / locale", type: "string", default: '"USD"', description: "Money format." },
    ],
  },
  "product-card": {
    importLine: `import { ProductCard } from "@yaykit/ui";`,
    sections: [{ id: "grid", title: "A product grid", code: `<ProductCard name="Canvas tote" href="/p/tote" image={src} price={24} compareAt={32} currency="EUR" rating={4.5} reviews={128} swatches={colours} swatch={colour} onSwatchChange={setColour} wished={saved} onWishedChange={setSaved} onAdd={add} />`, render: () => <ProductDemo />, align: "start" }],
    a11y: [
      "An article with the name as a heading link; the card isn't one big link, so the heart and Add stay reachable.",
      "Sales are said in words: “Now €24.00, was €32.00”.",
      "Colours are a radio group; the heart is a toggle named “Save …”.",
      "Sold out disables Add and says so in its name.",
    ],
    props: [
      { name: "name / href / image", type: "string / string / string | ReactNode", description: "Basics." },
      { name: "price / compareAt", type: "number", description: "compareAt shows a sale and the % off." },
      { name: "rating / reviews", type: "number", description: "Stars out of 5." },
      { name: "swatches / swatch / onSwatchChange", type: "{ name, color }[]", description: "Colour choice." },
      { name: "onAdd / added / soldOut", type: "() => void / boolean / boolean", description: "The button's states." },
      { name: "wished / onWishedChange", type: "boolean", description: "The heart." },
    ],
  },
  "quantity-stepper": {
    importLine: `import { QuantityStepper } from "@yaykit/ui";`,
    sections: [{ id: "qty", title: "Sizes and the bin", code: `<QuantityStepper label="Quantity of Oat latte" value={qty} onValueChange={setQty} max={9} onRemove={remove} />`, render: () => <StepperDemo />, align: "center" }],
    a11y: [
      "The number is a spinbutton: arrow keys, Home / End, or type a number.",
      "Name it after the item (“Quantity of Oat latte”) so a list of steppers makes sense.",
      "With onRemove, − at the minimum becomes a bin button named “Remove”.",
    ],
    props: [
      { name: "value / onValueChange", type: "number", description: "The count." },
      { name: "min / max", type: "number", default: "1 / 99", description: "Limits." },
      { name: "label", type: "string", default: '"Quantity"', description: "Accessible name." },
      { name: "onRemove", type: "() => void", description: "Turns − into a bin at the minimum." },
      { name: "size", type: '"sm" | "md"', default: '"md"', description: "Size." },
    ],
  },
  "cart-summary": {
    importLine: `import { CartSummary, cartTotals } from "@yaykit/ui";`,
    sections: [{ id: "cart", title: "Cart", description: "Try the code HELLO10.", code: `<CartSummary lines={lines} currency="EUR" shipping={4.9} freeShippingAt={75} onQtyChange={setQty} onRemove={remove} onApplyCoupon={check} onCheckout={pay} />`, render: () => <CartDemo />, align: "center" }],
    a11y: [
      "A section with a heading and item count; each line has a named stepper and Remove.",
      "Changes are announced with the new total (“Stoneware mug removed. Total €51.90.”).",
      "A wrong code is an alert tied to the field with aria-describedby.",
      "Totals are a description list; the free-shipping goal is a progress bar that says how much is left.",
      "cartTotals() gives the same sums for your server or tests.",
    ],
    props: [
      { name: "lines", type: "{ id, name, price, qty, image?, options?, max? }[]", description: "Cart lines." },
      { name: "onQtyChange / onRemove", type: "(id, qty?) => void", description: "Line changes." },
      { name: "shipping / freeShippingAt / taxRate", type: "number", description: "Sums." },
      { name: "onApplyCoupon", type: "(code) => { discount, label? } | string", description: "Return an error message or a discount." },
      { name: "onCheckout", type: "() => void", description: "The big button." },
    ],
  },
  "password-strength": {
    importLine: `import { PasswordStrength, passwordScore } from "@yaykit/ui";`,
    sections: [{ id: "new", title: "New password", description: "Try “password1”, your name, or three random words.", code: `<PasswordInput value={pw} onChange={…} />\n<PasswordStrength value={pw} personal={[name, email]} />`, render: () => <StrengthDemo />, align: "center" }],
    a11y: [
      "The bar is a role=meter with the level in words (“Strong”), not colour alone.",
      "The level is spoken politely as it changes; the checklist says “done” / “not yet”.",
      "Common passwords and your own name or email get a plain warning.",
      "passwordScore() is a quick hint — always check on the server too.",
    ],
    props: [
      { name: "value", type: "string", description: "The password." },
      { name: "personal", type: "string[]", description: "Name, email… using them lowers the score." },
      { name: "showChecks", type: "boolean", default: "true", description: "The checklist." },
    ],
  },
  "login-form": {
    importLine: `import { LoginForm } from "@yaykit/ui";`,
    sections: [{ id: "auth", title: "Sign in / sign up", code: `<LoginForm mode={mode} onModeChange={setMode} onSubmit={async (v) => { const err = await signIn(v); return err; }} onForgot={reset} providers={[{ id: "passkey", label: "Passkey", icon: "🔑" }]} onProvider={startPasskey} />`, render: () => <LoginDemo />, align: "center" }],
    a11y: [
      "Fields use autocomplete username / current-password / new-password, so password managers fill them.",
      "On a bad submit, focus moves to the first field to fix and its error is linked and announced.",
      "Server errors (returned from onSubmit) show as an alert above the form.",
      "The button says “Signing in…” and is aria-busy while waiting.",
      "Sign up adds a name field and the PasswordStrength meter.",
    ],
    props: [
      { name: "mode / onModeChange", type: '"sign-in" | "sign-up"', description: "Which form; the switch link needs onModeChange." },
      { name: "onSubmit", type: "(v: { email, password, name?, remember }) => Promise<string | void>", description: "Return an error message to show it." },
      { name: "providers / onProvider", type: "{ id, label, icon? }[]", description: "Other sign-in buttons." },
      { name: "onForgot", type: "() => void", description: "Shows “Forgot password?”." },
      { name: "title / footer", type: "string / ReactNode", description: "Heading and extra text." },
    ],
  },
  "two-factor-setup": {
    importLine: `import { TwoFactorSetup, otpauthUri } from "@yaykit/ui";`,
    sections: [{ id: "setup", title: "Turn on two-step sign-in", code: `<TwoFactorSetup secret={secret} issuer="Acme" account={email} onVerify={(code) => api.verify(code)} backupCodes={codes} onDone={finish} />`, render: () => <TwoFactorDemo />, align: "center" }],
    a11y: [
      "“Step 2 of 3” is in words; headings take focus between steps (the code step focuses the first box).",
      "The QR code has a text alternative and the key can be typed and copied instead.",
      "A wrong code is announced, the boxes clear and focus goes back to the first one.",
      "Finishing needs a checked “I've saved my backup codes”, so nobody skips them by accident.",
    ],
    props: [
      { name: "secret / issuer / account", type: "string", description: "Builds the otpauth:// link (otpauthUri)." },
      { name: "onVerify", type: "(code) => Promise<boolean> | boolean", description: "Check the 6-digit code on your server." },
      { name: "backupCodes", type: "string[]", description: "Shown on the last step, with Copy and Download." },
      { name: "onDone / onCancel", type: "() => void", description: "Finish or leave." },
    ],
  },
  "image-cropper": {
    importLine: `import { ImageCropper, cropImage } from "@yaykit/ui";`,
    sections: [{ id: "avatar", title: "Avatar photo", description: "Drag, scroll or use + / −. Tab to the frame and use the arrow keys.", code: `<ImageCropper src={file} onCropChange={setArea} />\n// on save\nconst url = await cropImage(file, area, 256);`, render: () => <CropDemo />, align: "center" }],
    a11y: [
      "The frame is focusable: arrow keys move the photo (Shift for big steps), + and − zoom.",
      "Zoom is also a labelled slider with − / + buttons, and the level is said in percent.",
      "Pointer drag works with mouse, pen and touch.",
      "cropImage() turns the area into a data URL in the size you ask for.",
    ],
    props: [
      { name: "src", type: "string", description: "Image URL (same origin or CORS-enabled for cropImage)." },
      { name: "aspect", type: "number", default: "1", description: "Width ÷ height of the crop." },
      { name: "shape", type: '"circle" | "rect"', default: '"circle"', description: "The guide shape." },
      { name: "onCropChange", type: "(area: { x, y, width, height }) => void", description: "The crop in image pixels." },
      { name: "maxZoom", type: "number", default: "4", description: "Zoom limit." },
    ],
  },
};
