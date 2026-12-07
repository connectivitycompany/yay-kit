"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Avatar,
  AvatarFallback,
  Button,
  CheckboxMatrix,
  ClientOnly,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  NativeSelect,
  PasswordInput,
  PlanPicker,
  Skeleton,
  Switch,
  Textarea,
  toast,
} from "@yaykit/ui";
import { apiKeys as seedKeys, audit, defaultGrants, invoices, me, members as seedMembers, permissions, plans, roles, workspace, type ApiKey, type Member, type Role } from "./_lib/data";

const SECTIONS = [
  { id: "profile", name: "Profile", icon: "🙂" },
  { id: "security", name: "Password & security", icon: "🔐" },
  { id: "notifications", name: "Notifications", icon: "🔔" },
  { id: "team", name: "Team", icon: "👥" },
  { id: "roles", name: "Roles & permissions", icon: "🛡️" },
  { id: "billing", name: "Plan & billing", icon: "💳" },
  { id: "keys", name: "API keys", icon: "🔑" },
  { id: "audit", name: "Audit log", icon: "📜" },
  { id: "danger", name: "Delete workspace", icon: "⚠️" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby="section-title" className="flex flex-col gap-5">
      <div>
        <h1 id="section-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{title}</h1>
        {description ? <p className="m-0 mt-1 text-fg-muted">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

const card = "flex flex-col gap-4 rounded-card border-2 border-line bg-surface p-5";

function Settings() {
  const [section, setSection] = useState<SectionId>("team");
  const [members, setMembers] = useState<Member[]>(seedMembers);
  const [grants, setGrants] = useState(defaultGrants);
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const [plan, setPlan] = useState("team");
  const [currentPlan, setCurrentPlan] = useState("team");
  const [keys, setKeys] = useState<ApiKey[]>(seedKeys);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState({ email: "", role: "editor" as Role });
  const [newKey, setNewKey] = useState<{ name: string; secret?: string } | null>(null);
  const [revoke, setRevoke] = useState<ApiKey | null>(null);
  const [remove, setRemove] = useState<Member | null>(null);
  const [confirmName, setConfirmName] = useState("");
  const [twoStep, setTwoStep] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, string[]>>({ mentions: ["inapp", "email", "push"], assigned: ["inapp", "email"], comments: ["inapp"], billing: ["email"], product: [] });
  const [auditFilter, setAuditFilter] = useState("all");

  const content: Record<SectionId, React.ReactNode> = {
    profile: (
      <Section title="Profile" description="How people see you in the workspace.">
        <form className={card} onSubmit={(e) => { e.preventDefault(); toast.success("Profile saved"); }}>
          <div className="flex items-center gap-4">
            <Avatar size="lg"><AvatarFallback tone={me.tone}>{me.initials}</AvatarFallback></Avatar>
            <Button type="button" size="sm" variant="paper" onClick={() => toast("Photo upload opens here")}>Change photo</Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><Input defaultValue={me.name} autoComplete="name" /></Field>
            <Field label="Email" hint="We'll send a link to confirm a new address."><Input type="email" defaultValue={me.email} autoComplete="email" /></Field>
          </div>
          <Field label="About you" hint="Shown on your profile card."><Textarea rows={3} defaultValue="Designer at Lemon Studio. Stickers, type and too much coffee." /></Field>
          <Field label="Language">
            <NativeSelect defaultValue="en"><option value="en">English</option><option value="hy">Հայերեն</option><option value="ru">Русский</option><option value="ar">العربية</option></NativeSelect>
          </Field>
          <Button type="submit" className="self-start">Save profile</Button>
        </form>
      </Section>
    ),
    security: (
      <Section title="Password & security" description="Keep your account safe.">
        <form className={card} onSubmit={(e) => { e.preventDefault(); toast.success("Password changed"); (e.target as HTMLFormElement).reset(); }}>
          <h2 className="m-0 text-base font-bold">Change password</h2>
          <Field label="Current password"><PasswordInput autoComplete="current-password" required /></Field>
          <Field label="New password" hint="At least 12 characters. A short sentence works well."><PasswordInput autoComplete="new-password" minLength={12} required /></Field>
          <Button type="submit" className="self-start">Change password</Button>
        </form>
        <div className={card}>
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h2 className="m-0 text-base font-bold" id="two-step">Two-step sign-in</h2>
              <p className="m-0 text-sm text-fg-muted">Ask for a code from your phone when signing in on a new device.</p>
            </div>
            <Switch aria-labelledby="two-step" checked={twoStep} onCheckedChange={(v) => { setTwoStep(v); toast.success(v ? "Two-step sign-in is on" : "Two-step sign-in is off"); }} />
          </div>
          <h2 className="m-0 text-base font-bold">Where you're signed in</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {[["💻", "Chrome on Mac · Yerevan", "This device"], ["📱", "Safari on iPhone · Yerevan", "2 hours ago"]].map(([i, d, t]) => (
              <li key={d} className="flex items-center gap-3 rounded-[12px] bg-sunken px-3 py-2"><span aria-hidden="true">{i}</span><span className="flex-1">{d}</span><span className="text-fg-muted">{t}</span></li>
            ))}
          </ul>
          <Button size="sm" variant="paper" className="self-start" onClick={() => toast.success("Signed out everywhere else")}>Sign out of other devices</Button>
        </div>
      </Section>
    ),
    notifications: (
      <Section title="Notifications" description="Choose what reaches you, and where.">
        <CheckboxMatrix
          caption="Notification settings"
          rowHeader="Tell me about"
          rows={[
            { id: "mentions", label: "Mentions", description: "Someone @mentions you" },
            { id: "assigned", label: "Assigned to me", description: "Tasks and reviews" },
            { id: "comments", label: "Comments", description: "On things you follow" },
            { id: "billing", label: "Billing", description: "Receipts and payment problems" },
            { id: "product", label: "Product news", description: "New features, now and then" },
          ]}
          columns={[{ id: "inapp", label: "In app" }, { id: "email", label: "Email" }, { id: "push", label: "Phone" }]}
          value={prefs}
          onValueChange={setPrefs}
          isLocked={(r, c) => r === "billing" && c === "email"}
        />
        <p className="m-0 text-sm text-fg-muted">🔒 Billing emails stay on so you never miss a failed payment.</p>
      </Section>
    ),
    team: (
      <Section title="Team" description={`${members.filter((m) => !m.pending).length} members and ${members.filter((m) => m.pending).length} pending invite in ${workspace.name}.`}>
        <div className="flex justify-end"><Button onClick={() => setInviteOpen(true)}>+ Invite people</Button></div>
        <div className="relative overflow-x-auto rounded-card border-2 border-line bg-surface">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <caption className="sr-only">Members</caption>
            <thead><tr className="border-b-2 border-line text-start"><th scope="col" className="px-4 py-3 text-start">Name</th><th scope="col" className="px-4 py-3 text-start">Role</th><th scope="col" className="px-4 py-3 text-start">Last active</th><th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3 text-start font-normal">
                    <span className="flex items-center gap-3">
                      <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={m.tone}>{m.initials}</AvatarFallback></Avatar>
                      <span className="min-w-0"><span className="block font-semibold">{m.name}{m.id === "ani" ? " (you)" : ""}</span><span className="block text-xs text-fg-muted">{m.email}</span></span>
                    </span>
                  </th>
                  <td className="px-4 py-3">
                    {m.role === "owner" ? <span className="font-semibold">Owner</span> : (
                      <NativeSelect aria-label={`Role for ${m.name}`} value={m.role} onChange={(e) => { setMembers((ms) => ms.map((x) => (x.id === m.id ? { ...x, role: e.target.value as Role } : x))); toast.success(`${m.name} is now ${e.target.value}`); }} className="w-32">
                        {roles.filter((r) => r.id !== "owner").map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                      </NativeSelect>
                    )}
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{m.pending ? <span className="rounded-pill bg-sunken px-2 py-0.5 text-xs font-semibold text-fg">Pending</span> : null} {m.lastActive}</td>
                  <td className="px-4 py-3 text-end">
                    {m.role !== "owner" ? <Button size="sm" variant="ghost" onClick={() => setRemove(m)}>{m.pending ? "Cancel invite" : "Remove"}<span className="sr-only"> {m.name}</span></Button> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    ),
    roles: (
      <Section title="Roles & permissions" description="Owners can always do everything.">
        <CheckboxMatrix
          caption="What each role can do"
          rowHeader="Permission"
          rows={permissions}
          columns={roles.map((r) => ({ id: r.id, label: r.label }))}
          value={grants}
          onValueChange={(v) => { setGrants(v); toast.success("Permissions saved"); }}
          isLocked={(_, c) => c === "owner"}
        />
      </Section>
    ),
    billing: (
      <Section title="Plan & billing" description={`You're on the ${plans.find((p) => p.id === currentPlan)!.name} plan · ${members.filter((m) => !m.pending).length} seats.`}>
        <PlanPicker plans={plans} value={plan} onValueChange={setPlan} interval={interval} onIntervalChange={setInterval} current={currentPlan} />
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={plan === currentPlan} onClick={() => { setCurrentPlan(plan); toast.success(`You're on ${plans.find((p) => p.id === plan)!.name} now`); }}>
            {plan === currentPlan ? "This is your plan" : `Switch to ${plans.find((p) => p.id === plan)!.name}`}
          </Button>
          <span className="text-sm text-fg-muted">Changes apply now; we'll adjust your next invoice.</span>
        </div>
        <div className={card}>
          <h2 className="m-0 text-base font-bold">Payment method</h2>
          <p className="m-0 flex items-center gap-3"><span aria-hidden="true" className="rounded-[6px] bg-fg px-2 py-1 text-xs font-bold text-surface">VISA</span>Visa ending 4242 · expires 08/28 <span className="text-xs text-fg-muted">(demo)</span></p>
          <Button size="sm" variant="paper" className="self-start" onClick={() => toast("Your payment provider's form opens here")}>Update card</Button>
        </div>
        <div className={card}>
          <h2 className="m-0 text-base font-bold">Invoices</h2>
          <ul className="m-0 flex list-none flex-col p-0 text-sm">
            {invoices.map((i) => (
              <li key={i.id} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                <span className="font-mono">{i.id}</span><span className="flex-1 text-fg-muted">{i.date}</span><span className="tabular-nums">{i.amount}</span>
                <span className="rounded-pill bg-success px-2 text-xs font-bold text-on-success"><span aria-hidden="true">✓ </span>{i.status}</span>
                <Button size="sm" variant="ghost" onClick={() => toast("PDF download starts here")}>PDF<span className="sr-only"> for {i.id}</span></Button>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    ),
    keys: (
      <Section title="API keys" description="Keys let your other tools talk to this workspace. Treat them like passwords.">
        <div className="flex justify-end"><Button onClick={() => setNewKey({ name: "" })}>+ Create key</Button></div>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {keys.map((k) => (
            <li key={k.id} className={`${card} flex-row flex-wrap items-center !gap-3 !py-3`}>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{k.name}</span>
                <span className="block font-mono text-xs text-fg-muted">{k.prefix}••••••••••••</span>
              </span>
              <span className="text-xs text-fg-muted">Created {k.created} · used {k.lastUsed}</span>
              <Button size="sm" variant="ghost" onClick={() => setRevoke(k)}>Revoke<span className="sr-only"> {k.name}</span></Button>
            </li>
          ))}
          {keys.length === 0 ? <li className="text-fg-muted">No keys yet.</li> : null}
        </ul>
      </Section>
    ),
    audit: (
      <Section title="Audit log" description="Who changed what, and when.">
        <div className="flex items-center gap-2">
          <label htmlFor="audit-filter" className="text-sm font-semibold">Show</label>
          <NativeSelect id="audit-filter" value={auditFilter} onChange={(e) => setAuditFilter(e.target.value)} className="w-44">
            <option value="all">Everything</option><option value="people">People</option><option value="security">Security</option><option value="billing">Billing</option>
          </NativeSelect>
        </div>
        <ol className="m-0 flex list-none flex-col p-0">
          {audit.filter((a) => auditFilter === "all" || a.kind === auditFilter).map((a) => (
            <li key={a.id} className="flex gap-3 border-s-2 border-line pb-4 ps-4 last:pb-0">
              <span className="min-w-0 flex-1 text-sm"><strong>{a.who}</strong> {a.what}</span>
              <span className="shrink-0 text-xs text-fg-muted">{a.when}</span>
            </li>
          ))}
        </ol>
      </Section>
    ),
    danger: (
      <Section title="Delete workspace" description="This removes every project, file and member. It can't be undone.">
        <form className={`${card} border-danger`} onSubmit={(e) => { e.preventDefault(); toast("Demo: nothing was deleted 🙂"); setConfirmName(""); }}>
          <Field label={`Type “${workspace.name}” to confirm`}>
            <Input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" />
          </Field>
          <Button type="submit" variant="solid" className="self-start bg-danger text-on-danger" disabled={confirmName !== workspace.name}>Delete {workspace.name} forever</Button>
        </form>
      </Section>
    ),
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:gap-10 md:px-8">
      <aside className="md:w-60 md:shrink-0">
        <p className="m-0 mb-4 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">L</span>{workspace.name}</p>
        <label htmlFor="section-pick" className="sr-only">Settings section</label>
        <NativeSelect id="section-pick" value={section} onChange={(e) => setSection(e.target.value as SectionId)} className="md:hidden">
          {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </NativeSelect>
        <nav aria-label="Settings" className="hidden md:block">
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {SECTIONS.map((s, i) => (
              <li key={s.id} className={i === 3 || i === 8 ? "mt-3 border-t border-line pt-3" : ""}>
                <button type="button" aria-current={section === s.id ? "page" : undefined} onClick={() => setSection(s.id)} className={`flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-start text-sm outline-none hover:bg-sunken aria-[current=page]:bg-sunken aria-[current=page]:font-semibold focus-visible:outline-2 focus-visible:outline-focus ${s.id === "danger" ? "text-danger" : ""}`}>
                  <span aria-hidden="true">{s.icon}</span>{s.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="min-w-0 flex-1">{content[section]}</main>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite people</DialogTitle>
            <DialogDescription>They'll get an email with a link to join {workspace.name}.</DialogDescription>
          </DialogHeader>
          <form
            id="invite-form"
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/\S+@\S+\.\S+/.test(invite.email)) { toast.danger("Add a valid email address"); return; }
              setMembers((ms) => [...ms, { id: `i${Date.now()}`, name: invite.email, email: invite.email, initials: invite.email.slice(0, 2).toUpperCase(), tone: "sunny", role: invite.role, lastActive: "Invite sent just now", pending: true }]);
              setInvite({ email: "", role: "editor" });
              setInviteOpen(false);
              toast.success("Invite sent");
            }}
          >
            <Field label="Email"><Input type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} placeholder="name@example.com" /></Field>
            <Field label="Role">
              <NativeSelect value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as Role })}>
                {roles.filter((r) => r.id !== "owner").map((r) => <option key={r.id} value={r.id}>{r.label} — {r.description}</option>)}
              </NativeSelect>
            </Field>
          </form>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit" form="invite-form">Send invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!newKey} onOpenChange={(o) => !o && setNewKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{newKey?.secret ? "Copy your new key" : "Create an API key"}</DialogTitle>
            <DialogDescription>{newKey?.secret ? "This is the only time you'll see the whole key. Store it somewhere safe." : "Name it after where you'll use it."}</DialogDescription>
          </DialogHeader>
          {newKey?.secret ? (
            <div className="flex flex-col gap-3">
              <code className="break-all rounded-[12px] bg-sunken p-3 font-mono text-sm">{newKey.secret}</code>
              <Button variant="paper" onClick={() => { navigator.clipboard?.writeText(newKey.secret!); toast.success("Key copied"); }}>Copy key</Button>
            </div>
          ) : (
            <form
              id="key-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newKey?.name.trim()) return;
                // demo only: a real key comes from your server
                const secret = `lmn_live_${Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")}`;
                setKeys((ks) => [...ks, { id: `k${Date.now()}`, name: newKey.name.trim(), prefix: secret.slice(0, 13), created: "Today", lastUsed: "Never" }]);
                setNewKey({ name: newKey.name, secret });
              }}
            >
              <Field label="Key name"><Input value={newKey?.name ?? ""} onChange={(e) => setNewKey({ name: e.target.value })} placeholder="e.g. Website" /></Field>
            </form>
          )}
          <DialogFooter>
            {newKey?.secret ? <Button onClick={() => setNewKey(null)}>I've saved it</Button> : <><Button variant="ghost" onClick={() => setNewKey(null)}>Cancel</Button><Button type="submit" form="key-form" disabled={!newKey?.name.trim()}>Create key</Button></>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!revoke} onOpenChange={(o) => !o && setRevoke(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Revoke “{revoke?.name}”?</AlertDialogTitle>
          <AlertDialogDescription>Anything using this key stops working right away.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setKeys((ks) => ks.filter((k) => k.id !== revoke!.id)); toast.success("Key revoked"); }}>Revoke key</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!remove} onOpenChange={(o) => !o && setRemove(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>{remove?.pending ? "Cancel this invite?" : `Remove ${remove?.name}?`}</AlertDialogTitle>
          <AlertDialogDescription>{remove?.pending ? "The invite link stops working." : "They lose access right away. Their work stays in the workspace."}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setMembers((ms) => ms.filter((m) => m.id !== remove!.id)); toast.success(remove!.pending ? "Invite cancelled" : "Member removed"); }}>{remove?.pending ? "Cancel invite" : "Remove"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function SettingsPage() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-6xl rounded-card" />}><Settings /></ClientOnly>;
}
