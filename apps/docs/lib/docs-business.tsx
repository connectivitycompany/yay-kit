"use client";

import { useState } from "react";
import { ActivityLog, AddressForm, ApiKeys, Button, CardForm, InvitePeople, PaymentMethods, PlanUsage, RepeatPicker, RolePermissions, ShareDialog, repeatRule, toast, type ActivityEvent, type ApiKey, type PaymentMethod, type RepeatValue, type SharePerson } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const labelsProp = { name: "labels", type: "Partial<…Labels>", description: "Every word it shows, to change or translate." };
const localeProp = { name: "locale", type: "string", description: "For dates and numbers. Defaults to the page's language." };
const failNote = "A message you return, or an error you throw, is read out right away, and nothing typed is lost.";

const Methods = () => {
  const year = new Date().getFullYear();
  const [methods, setMethods] = useState<PaymentMethod[]>([
    { id: "a", brand: "visa", last4: "4242", expires: `${year + 3}-04` },
    { id: "b", brand: "mastercard", last4: "4444", expires: `${year - 1}-09` },
    { id: "c", name: "SEPA debit", last4: "3000" },
  ]);
  const [main, setMain] = useState("a");
  return <PaymentMethods methods={methods} defaultId={main} onDefault={async (id) => { await pause(400); setMain(id); }} onRemove={(id) => setMethods((m) => m.filter((x) => x.id !== id))} onAdd={() => toast("Open your card form here")} />;
};

const roles = [{ id: "view", label: "Can view" }, { id: "comment", label: "Can comment" }, { id: "edit", label: "Can edit" }];

const Share = () => {
  const [people, setPeople] = useState<SharePerson[]>([
    { id: "1", name: "Gor Meshinyan", email: "gor@example.com", role: "edit", owner: true },
    { id: "2", name: "Mika Laine", email: "mika@example.com", role: "edit" },
    { id: "3", name: "Tomás Reyes", email: "tomas@example.com", role: "view", pending: true },
  ]);
  const [link, setLink] = useState<string | null>(null);
  return (
    <ShareDialog
      name="Autumn catalogue"
      you="1"
      people={people}
      roles={roles}
      onInvite={async (emails, role) => { await pause(600); setPeople((p) => [...p, ...emails.map((email) => ({ id: email, name: email.split("@")[0]!, email, role, pending: true }))]); }}
      onRole={(id, role) => setPeople((p) => p.map((x) => (x.id === id ? { ...x, role } : x)))}
      onRemove={(id) => setPeople((p) => p.filter((x) => x.id !== id))}
      link="https://example.com/c/autumn-catalogue"
      linkRole={link}
      onLinkRole={setLink}
    >
      <Button>Share</Button>
    </ShareDialog>
  );
};

const permissionGroups = [
  { title: "Orders", permissions: [{ id: "orders.see", label: "See orders" }, { id: "orders.pack", label: "Pack and ship", needs: "orders.see" }, { id: "orders.refund", label: "Give refunds", description: "Up to the full amount of the order.", needs: "orders.see" }] },
  { title: "Shop", permissions: [{ id: "shop.products", label: "Edit products" }, { id: "shop.prices", label: "Change prices", needs: "shop.products" }, { id: "shop.payouts", label: "See payouts" }] },
];

const Permissions = () => {
  const [value, setValue] = useState<Record<string, string[]>>({ manager: ["orders.see", "orders.pack", "orders.refund", "shop.products"], packer: ["orders.see", "orders.pack"] });
  return <RolePermissions roles={[{ id: "owner", label: "Owner", locked: true }, { id: "manager", label: "Manager" }, { id: "packer", label: "Packer" }]} groups={permissionGroups} value={value} onSave={async (v) => { await pause(600); setValue(v); }} />;
};

const Keys = () => {
  const [now] = useState(() => new Date());
  const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
  const [keys, setKeys] = useState<ApiKey[]>([
    { id: "1", name: "Website", hint: "demo_live_…4f2a", created: ago(140), lastUsed: ago(0.1) },
    { id: "2", name: "Old test server", hint: "demo_test_…9c01", created: ago(420), lastUsed: ago(97) },
  ]);
  return (
    <ApiKeys
      keys={keys}
      now={now}
      onCreate={async (name) => {
        await pause(500);
        const secret = `demo_live_${crypto.randomUUID().replaceAll("-", "")}`;
        setKeys((k) => [{ id: secret, name, hint: `demo_live_…${secret.slice(-4)}`, created: new Date() }, ...k]);
        return secret;
      }}
      onRevoke={(id) => setKeys((k) => k.filter((x) => x.id !== id))}
    />
  );
};

const events: ActivityEvent[] = [
  { id: "1", actor: "Mika Laine", action: "refunded", target: "order 1042", date: "2026-12-18T15:42:00Z", kind: "Orders", details: { Amount: "€48.00", Reason: "Arrived broken" } },
  { id: "2", actor: "Gor Meshinyan", action: "changed the price of", target: "Enamel mug", date: "2026-12-18T11:05:00Z", kind: "Products", details: { Before: "€18.00", After: "€21.00" } },
  { id: "3", actor: "Gor Meshinyan", action: "invited", target: "tomas@example.com", date: "2026-12-18T09:20:00Z", kind: "Team" },
  { id: "4", actor: "Mika Laine", action: "signed in from a new device", date: "2026-12-17T08:01:00Z", kind: "Security", details: { Device: "Firefox on Windows", Place: "Turku, Finland" } },
  { id: "5", actor: "Shop robot", action: "sent the weekly report", date: "2026-12-14T06:00:00Z", kind: "Reports" },
];
const older = [{ id: "6", actor: "Mika Laine", action: "added", target: "Linen apron", date: "2026-12-11T13:30:00Z", kind: "Products" }, { id: "7", actor: "Gor Meshinyan", action: "opened the shop", date: "2026-12-02T09:00:00Z", kind: "Team" }];

const Log = () => {
  const [all, setAll] = useState(events);
  return <ActivityLog events={all} timeZone="UTC" onMore={all.length > events.length ? undefined : async () => { await pause(600); setAll([...events, ...older]); }} />;
};

const start = new Date(2026, 0, 13);
const Repeat = () => {
  const [value, setValue] = useState<RepeatValue>({ every: 2, unit: "week", days: [2, 4], monthly: "date" });
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <RepeatPicker start={start} value={value} onValueChange={setValue} />
      <p className="m-0 text-sm text-fg-muted">As a calendar rule: <code className="break-all font-mono text-fg">{repeatRule(value, start)}</code></p>
    </div>
  );
};

export const businessDocs: Record<string, ComponentDoc> = {
  "card-form": {
    importLine: `import { CardForm } from "@yaykit/ui";`,
    sections: [
      {
        id: "card",
        title: "Take a card",
        description: "Try 4242 4242 4242 4242. In a live shop, use your payment provider's own card fields, or pass these details straight to the provider. Never send them to your own server or logs.",
        code: `<CardForm
  onSave={async (card) => {
    const result = await provider.createToken(card);
    if (result.error) return "Your bank said no. Try another card.";
  }}
/>`,
        render: () => <CardForm onSave={async (card) => { await pause(700); toast.success(`Card ending ${card.number.slice(-4)} checked. Nothing was sent.`); }} />,
      },
    ],
    a11y: ["Each problem is written under its field, and the first one gets the focus.", "The browser can fill in a saved card.", "Fixing a digit in the middle keeps the cursor where it is.", failNote],
    props: [
      { name: "onSave", type: "(card: CardDetails) => string | void | Promise", description: "Gets number, month, year, code and name once they all check out." },
      labelsProp,
      { name: "isCardNumber() / cardBrand()", type: "helpers", description: "The digit check and the network, on their own." },
    ],
  },
  "payment-methods": {
    importLine: `import { PaymentMethods } from "@yaykit/ui";`,
    sections: [
      {
        id: "methods",
        title: "Saved ways to pay",
        description: "An expired card can't be chosen, and the one you're charging can't be removed while there are others.",
        code: `<PaymentMethods
  methods={[
    { id: "a", brand: "visa", last4: "4242", expires: "2029-04" },
    { id: "c", name: "SEPA debit", last4: "3000" },
  ]}
  defaultId="a"
  onDefault={(id) => api.setDefault(id)}
  onRemove={(id) => api.remove(id)}
  onAdd={openCardForm}
/>`,
        render: () => <Methods />,
      },
    ],
    a11y: ["A group of radio buttons, each named by its card and with its expiry date as the description.", "“Expired” and “Expires soon” are said in words.", "Removing asks first."],
    props: [
      { name: "methods", type: "PaymentMethod[]", description: "id, brand or name, last4 and expires (“2029-04”)." },
      { name: "defaultId", type: "string", description: "The one you charge." },
      { name: "onDefault / onRemove", type: "(id) => string | void | Promise", description: "Leave one out to hide what it does." },
      { name: "onAdd", type: "() => void", description: "Shows the button for a new one." },
      labelsProp, localeProp,
    ],
  },
  "plan-usage": {
    importLine: `import { PlanUsage } from "@yaykit/ui";`,
    sections: [
      {
        id: "usage",
        title: "What's left this month",
        code: `<PlanUsage
  title="Studio plan"
  resets="2027-01-01"
  action={<Button size="sm">Get more room</Button>}
  meters={[
    { id: "orders", label: "Orders", used: 312, limit: 500 },
    { id: "storage", label: "Photos", used: 9.2, limit: 10, unit: "GB" },
    { id: "team", label: "Team", used: 5, limit: 5 },
    { id: "visitors", label: "Visitors", used: 18400 },
  ]}
/>`,
        render: () => <PlanUsage title="Studio plan" resets="2027-01-01T12:00:00" action={<Button size="sm" onClick={() => toast("Open your plans here")}>Get more room</Button>} meters={[{ id: "orders", label: "Orders", used: 312, limit: 500 }, { id: "storage", label: "Photos", used: 9.2, limit: 10, unit: "GB" }, { id: "team", label: "Team", used: 5, limit: 5 }, { id: "visitors", label: "Visitors", used: 18400 }]} />,
      },
    ],
    a11y: ["Each bar is a meter that reads the amount and what it means, like “9.2 of 10 GB. Almost full”.", "Nothing depends on the bar's colour."],
    props: [
      { name: "meters", type: "UsageMeter[]", description: "label, used, limit and unit. Without a limit it says so." },
      { name: "warnAt", type: "number", default: "0.8", description: "From this share on it says “Almost full”." },
      { name: "resets", type: "Date | string", description: "When counting starts again." },
      { name: "action", type: "ReactNode", description: "Usually the way to a bigger plan." },
      labelsProp, localeProp,
    ],
  },
  "address-form": {
    importLine: `import { AddressForm } from "@yaykit/ui";`,
    sections: [
      {
        id: "address",
        title: "Fields that follow the country",
        description: "Switch between the United States, Germany and Japan: names, order and the postcode check all change.",
        code: `<AddressForm
  defaultValue={{ country: "US" }}
  onSave={(address) => api.saveAddress(address)}
/>`,
        render: () => <AddressForm defaultValue={{ country: "US" }} onSave={async () => { await pause(600); toast.success("Address checked. Nothing was sent."); }} />,
      },
    ],
    a11y: ["The browser can fill in a saved address.", "A wrong postcode gets an example of a right one.", failNote],
    props: [
      { name: "onSave", type: "(address: Address) => string | void | Promise", description: "Trimmed, with the postcode in capitals." },
      { name: "countries", type: "string[]", default: "addressCountries", description: "Two-letter codes. Ones it doesn't know work without a postcode check." },
      { name: "defaultValue", type: "Partial<Address>", description: "What to start with." },
      { name: "kind", type: `"shipping" | "billing"`, default: `"shipping"`, description: "Which saved address the browser offers." },
      labelsProp, localeProp,
    ],
  },
  "invite-people": {
    importLine: `import { InvitePeople } from "@yaykit/ui";`,
    sections: [
      {
        id: "invite",
        title: "Paste a whole list",
        description: "Try pasting: Mika Laine <mika@example.com>, tom@example.com; oops",
        code: `<InvitePeople
  roles={[{ id: "view", label: "Can view" }, { id: "edit", label: "Can edit" }]}
  known={team.map((p) => p.email)}
  onInvite={(emails, role) => api.invite(emails, role)}
/>`,
        render: () => <InvitePeople roles={roles} known={["gor@example.com"]} onInvite={() => pause(700)} />,
      },
    ],
    a11y: ["What isn't an address stays in the field with the reason under it.", "Every address has its own Remove button, and Backspace in the empty field takes the last one off.", failNote],
    props: [
      { name: "onInvite", type: "(emails, role) => string | void | Promise", description: "Send the invites." },
      { name: "roles / defaultRole", type: "{ id, label }[] / string", description: "What they can do." },
      { name: "known", type: "string[]", description: "Addresses that already have access." },
      { name: "max", type: "number", default: "20", description: "How many at a time." },
      labelsProp,
    ],
  },
  "share-dialog": {
    importLine: `import { ShareDialog } from "@yaykit/ui";`,
    sections: [
      {
        id: "share",
        title: "People and a link",
        code: `<ShareDialog
  name="Autumn catalogue"
  people={people}
  roles={roles}
  you={me.id}
  onInvite={invite}
  onRole={changeRole}
  onRemove={remove}
  link={url}
  linkRole={linkRole}
  onLinkRole={setLinkRole}
>
  <Button>Share</Button>
</ShareDialog>`,
        render: () => <Share />,
      },
    ],
    a11y: ["A dialog named after what you're sharing.", "Each person's menu says whose access it changes.", "The owner has plain text instead of a menu, so nobody locks themselves out."],
    props: [
      { name: "people", type: "SharePerson[]", description: "id, name, email, role, and owner or pending." },
      { name: "onInvite / onRole / onRemove", type: "functions", description: "Return a message if it didn't work." },
      { name: "link / linkRole / onLinkRole", type: "string / string | null / (role) => …", description: "Leave these out for no link." },
      { name: "open / onOpenChange", type: "boolean / (open) => void", description: "To open it yourself." },
      labelsProp,
    ],
  },
  "role-permissions": {
    importLine: `import { RolePermissions } from "@yaykit/ui";`,
    sections: [
      {
        id: "roles",
        title: "Who may do what",
        description: "Tick “Give refunds” for the packer and “See orders” stays on with it. Nothing is saved until you say so.",
        code: `<RolePermissions
  roles={[{ id: "owner", label: "Owner", locked: true }, { id: "manager", label: "Manager" }]}
  groups={[{ title: "Orders", permissions: [
    { id: "orders.see", label: "See orders" },
    { id: "orders.refund", label: "Give refunds", needs: "orders.see" },
  ] }]}
  value={{ manager: ["orders.see"] }}
  onSave={(value) => api.saveRoles(value)}
/>`,
        render: () => <Permissions />,
        align: "start",
      },
    ],
    a11y: ["A real table: each tick is named by its role and permission.", "The number of unsaved changes is read out.", "On a narrow screen the table scrolls sideways, also with the keyboard."],
    props: [
      { name: "roles", type: "PermissionRole[]", description: "A locked one has everything and can't be changed." },
      { name: "groups", type: "PermissionGroup[]", description: "Permissions under a title. needs ties one to another." },
      { name: "value", type: "Record<string, string[]>", description: "Permission ids for each role." },
      { name: "onSave", type: "(value) => string | void | Promise", description: "Gets every role at once." },
      labelsProp,
    ],
  },
  "api-keys": {
    importLine: `import { ApiKeys } from "@yaykit/ui";`,
    sections: [
      {
        id: "keys",
        title: "Create, copy once, revoke",
        description: "The keys here are made up.",
        code: `<ApiKeys
  keys={[{ id: "1", name: "Website", hint: "sk_…4f2a", created: "2026-08-01", lastUsed: "2026-12-17" }]}
  onCreate={(name) => api.createKey(name)} // returns the whole key, once
  onRevoke={(id) => api.revokeKey(id)}
/>`,
        render: () => <Keys />,
        align: "start",
      },
    ],
    a11y: ["The new key opens in a dialog that only its button closes, so nobody loses it by accident.", "Revoking asks first and says what will stop working.", failNote],
    props: [
      { name: "keys", type: "ApiKey[]", description: "id, name, hint, created and lastUsed. Never the whole key." },
      { name: "onCreate", type: "(name) => string | Promise<string>", description: "Make it on your server and return it. Throw if it didn't work." },
      { name: "onRevoke", type: "(id) => string | void | Promise", description: "Switch it off." },
      labelsProp, localeProp,
    ],
  },
  "activity-log": {
    importLine: `import { ActivityLog } from "@yaykit/ui";`,
    sections: [
      {
        id: "log",
        title: "Who did what",
        code: `<ActivityLog
  events={[
    { id: "1", actor: "Mika Laine", action: "refunded", target: "order 1042",
      date: "2026-12-18T15:42:00Z", kind: "Orders", details: { Amount: "€48.00" } },
  ]}
  onMore={loadOlder}
/>`,
        render: () => <Log />,
        align: "start",
      },
    ],
    a11y: ["Days are headings, so a screen reader can jump between them.", "The number of matches is read out as you filter.", "Details are plain disclosure buttons."],
    props: [
      { name: "events", type: "ActivityEvent[]", description: "actor, action, target, date, kind and details. Any order." },
      { name: "onMore", type: "() => string | void | Promise", description: "Load older ones. Leave it out when there are none." },
      { name: "timeZone", type: "string", description: "Which clock the days follow." },
      labelsProp, localeProp,
    ],
  },
  "repeat-picker": {
    importLine: `import { RepeatPicker, repeatDates, repeatRule } from "@yaykit/ui";`,
    sections: [
      {
        id: "repeat",
        title: "Every second Tuesday and Thursday",
        description: "Pick months and it offers the same date or the same weekday, like the second Tuesday.",
        code: `const [value, setValue] = useState<RepeatValue>({ every: 2, unit: "week", days: [2, 4], monthly: "date" });

<RepeatPicker start={start} value={value} onValueChange={setValue} />

repeatRule(value, start)      // "FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,TH"
repeatDates(value, start, 10) // the first ten dates`,
        render: () => <Repeat />,
        align: "start",
      },
    ],
    a11y: ["Weekdays are toggle buttons with their full names.", "The coming dates are read out when they change.", "At least one weekday stays on."],
    props: [
      { name: "start", type: "Date", description: "The first day; the rest follows from it." },
      { name: "value / defaultValue / onValueChange", type: "RepeatValue", description: "every, unit, days, monthly, and until or times." },
      { name: "preview", type: "number", default: "4", description: "How many coming dates to show. 0 hides them." },
      { name: "weekStartsOn", type: "0 | 1 | 6", default: "1", description: "Sunday, Monday or Saturday." },
      labelsProp, localeProp,
    ],
  },
};
