"use client";

import { Fragment, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { CloseIcon } from "../lib/icons";
import { isEmail, Problem, useSave } from "../lib/use-save";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from "./alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { ClipboardButton, ClipboardInput } from "./clipboard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { Field } from "./field";
import { useLocale } from "./i18n";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";
const ring = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";
const initials = (name: string) => name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("");

type Answer = Promise<string | void> | string | void;

export interface AccessRole {
  id: string;
  label: string;
}

/* ---- InvitePeople ------------------------------------------------------------ */

export interface InvitePeopleLabels {
  emails: string;
  hint: string;
  role: string;
  send: (count: number) => string;
  sending: string;
  sent: (count: number) => string;
  remove: (email: string) => string;
  added: string;
  invalid: (email: string) => string;
  known: (email: string) => string;
  none: string;
  full: (max: number) => string;
  failed: string;
}

const inviteEnglish: InvitePeopleLabels = {
  emails: "Email addresses",
  hint: "Paste a whole list if you like.",
  role: "They can",
  send: (n) => (n > 1 ? `Send ${n} invites` : "Send invite"),
  sending: "Sending…",
  sent: (n) => (n === 1 ? "Invite sent." : `${n} invites sent.`),
  remove: (e) => `Remove ${e}`,
  added: "People to invite",
  invalid: (e) => `“${e}” isn't an email address.`,
  known: (e) => `${e} is already here.`,
  none: "Add at least one email address.",
  full: (n) => `You can invite ${n} people at a time.`,
  failed: "The invites weren't sent. Try again.",
};

export interface InvitePeopleProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  roles: AccessRole[];
  defaultRole?: string;
  /** Addresses that already have access. */
  known?: string[];
  max?: number;
  /** Return a message if it didn't work. The addresses stay. */
  onInvite: (emails: string[], role: string) => Answer;
  labels?: Partial<InvitePeopleLabels>;
}

/** InvitePeople — type or paste many addresses at once, pick what they can do, send. */
export const InvitePeople = ({ roles, defaultRole, known = [], max = 20, onInvite, labels, className, ...props }: InvitePeopleProps) => {
  const l = { ...inviteEnglish, ...labels };
  const [emails, setEmails] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState("");
  const [done, setDone] = useState("");
  const [role, setRole] = useState(defaultRole ?? roles[0]?.id ?? "");
  const { busy, error, setError, save } = useSave(l.failed);
  const input = useRef<HTMLInputElement>(null);
  const taken = known.map((k) => k.toLowerCase());

  /** Moves whole addresses out of the text. Whatever isn't one stays in the field, so nothing gets lost. */
  const take = (raw: string) => {
    const next = [...emails], left: string[] = [];
    let problem = "";
    for (const part of raw.split(/[\s,;]+/).filter(Boolean)) {
      // "Mika Laine <mika@example.com>" is how mail apps copy people
      const email = part.replace(/^[<("']+|[>)"']+$/g, "").toLowerCase();
      if (next.includes(email)) continue;
      if (taken.includes(email)) problem ||= l.known(email);
      else if (!isEmail(email)) {
        if (/[<>]/.test(raw)) continue;
        left.push(part);
        problem ||= l.invalid(part);
      } else if (next.length >= max) {
        left.push(part);
        problem ||= l.full(max);
      } else next.push(email);
    }
    setEmails(next);
    setText(left.join(" "));
    setWrong(problem);
    return { next, problem };
  };

  return (
    <form
      noValidate
      data-slot="invite-people"
      className={cn("@container flex w-full max-w-lg flex-col gap-3 text-fg", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        const { next, problem } = take(text);
        if (problem || !next.length) {
          setWrong(problem || l.none);
          input.current?.focus();
          return;
        }
        if (await save(() => onInvite(next, role))) {
          setEmails([]);
          setDone(l.sent(next.length));
        }
      }}
      {...props}
    >
      <div className="grid gap-3 @md:grid-cols-[1fr_9.5rem]">
        <Field label={l.emails} hint={wrong ? undefined : l.hint} error={wrong || undefined}>
          <Input
            ref={input}
            type="text"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={text}
            onChange={(e) => { setText(e.target.value); setWrong(""); setDone(""); setError(""); }}
            onKeyDown={(e) => {
              if ((e.key === "," || e.key === ";" || e.key === " ") && text.trim()) { e.preventDefault(); take(text); }
              else if (e.key === "Enter" && text.trim() && !e.nativeEvent.isComposing) { e.preventDefault(); take(text); }
              else if (e.key === "Backspace" && !text) setEmails(emails.slice(0, -1));
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text");
              if (!/[\s,;]/.test(pasted.trim())) return;
              e.preventDefault();
              take(`${text} ${pasted}`);
            }}
          />
        </Field>
        <Field label={l.role}>
          <NativeSelect value={role} onChange={(e) => setRole(e.target.value)}>{roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</NativeSelect>
        </Field>
      </div>
      {emails.length ? (
        <ul aria-label={l.added} className="m-0 flex list-none flex-wrap gap-2 p-0">
          {emails.map((email) => (
            <li key={email} className="flex max-w-full items-center gap-1 rounded-[min(var(--yay-radius-pill),1rem)] bg-sunken ps-3 pe-1 text-sm font-semibold">
              <span className="truncate py-1.5">{email}</span>
              <button type="button" aria-label={l.remove(email)} onClick={() => { setEmails(emails.filter((x) => x !== email)); input.current?.focus(); }} className={cn("grid size-7 shrink-0 place-items-center rounded-full hover:bg-fg/10", ring)}><CloseIcon className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      ) : null}
      <Problem>{error}</Problem>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.sending : l.send(emails.length + (isEmail(text.trim()) ? 1 : 0))}</Button>
        <span role="status" className="text-sm font-semibold">{done}</span>
      </div>
    </form>
  );
};

/* ---- ShareDialog ------------------------------------------------------------- */

export interface SharePerson {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  /** The owner's role can't be changed here. */
  owner?: boolean;
  /** Invited, but hasn't joined yet. */
  pending?: boolean;
}

export interface ShareDialogLabels {
  title: (name: string) => string;
  people: string;
  owner: string;
  pending: string;
  you: string;
  roleOf: (name: string) => string;
  remove: string;
  link: string;
  linkOff: string;
  linkRole: (role: string) => string;
  linkField: string;
  failed: string;
}

const shareEnglish: ShareDialogLabels = {
  title: (name) => `Share “${name}”`,
  people: "People with access",
  owner: "Owner",
  pending: "Invited",
  you: "you",
  roleOf: (name) => `What ${name} can do`,
  remove: "Remove access",
  link: "Anyone with the link",
  linkOff: "Has no access",
  linkRole: (role) => role,
  linkField: "Link to share",
  failed: "That didn't work. Try again.",
};

export interface ShareDialogProps {
  /** What is being shared, e.g. the document's name. */
  name: string;
  people: SharePerson[];
  roles: AccessRole[];
  /** The signed-in person's id. */
  you?: string;
  onInvite: (emails: string[], role: string) => Answer;
  onRole: (id: string, role: string) => Answer;
  onRemove: (id: string) => Answer;
  link?: string;
  /** What the link allows, or null when it's off. */
  linkRole?: string | null;
  onLinkRole?: (role: string | null) => Answer;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The button that opens it. */
  children?: ReactNode;
  labels?: Partial<ShareDialogLabels>;
  inviteLabels?: Partial<InvitePeopleLabels>;
  className?: string;
}

/** ShareDialog — invite people, change what they can do, and decide what the link opens. */
export const ShareDialog = ({ name, people, roles, you, onInvite, onRole, onRemove, link, linkRole = null, onLinkRole, open, onOpenChange, children, labels, inviteLabels, className }: ShareDialogProps) => {
  const l = { ...shareEnglish, ...labels };
  const { busy, error, save } = useSave(l.failed);
  const id = useId();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContent data-slot="share-dialog" aria-describedby={undefined} className={cn("max-w-xl", className)}>
        <DialogHeader><DialogTitle>{l.title(name)}</DialogTitle></DialogHeader>
        <InvitePeople roles={roles} known={people.map((p) => p.email)} onInvite={onInvite} labels={inviteLabels} className="max-w-none" />
        <section aria-labelledby={`${id}-p`} className="flex flex-col gap-1">
          <h3 id={`${id}-p`} className="m-0 font-display text-base font-bold">{l.people}</h3>
          <ul className="m-0 flex list-none flex-col p-0">
            {people.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b-2 border-dashed border-line py-3 last:border-0">
                <Avatar aria-hidden="true" className="max-[24rem]:hidden">{p.avatar ? <AvatarImage src={p.avatar} alt="" /> : null}<AvatarFallback>{initials(p.name)}</AvatarFallback></Avatar>
                <span className="flex min-w-32 flex-1 flex-col">
                  <span className="font-semibold leading-snug">{p.name}{p.id === you ? <span className="font-normal text-fg-muted"> ({l.you})</span> : null}</span>
                  <span className="break-all text-sm text-fg-muted">{p.pending ? `${l.pending} · ` : ""}{p.email}</span>
                </span>
                {p.owner ? <span className="px-3 text-sm font-semibold text-fg-muted">{l.owner}</span> : (
                  <NativeSelect aria-label={l.roleOf(p.name)} className="w-40" value={p.role} disabled={busy} onChange={(e) => { const v = e.target.value; void save(() => (v === "" ? onRemove(p.id) : onRole(p.id, v))); }}>
                    {roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                    <option value="">{l.remove}</option>
                  </NativeSelect>
                )}
              </li>
            ))}
          </ul>
        </section>
        <Problem>{error}</Problem>
        {link && onLinkRole ? (
          <div className="flex flex-col gap-3 rounded-[14px] bg-sunken p-4">
            <label className="flex flex-wrap items-center justify-between gap-3 font-semibold min-w-0 wrap-anywhere">
              {l.link}
              <NativeSelect className="w-52 font-normal" value={linkRole ?? ""} disabled={busy} onChange={(e) => { const v = e.target.value || null; void save(() => onLinkRole(v)); }}>
                <option value="">{l.linkOff}</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{l.linkRole(r.label)}</option>)}
              </NativeSelect>
            </label>
            {linkRole ? <ClipboardInput value={link} label={l.linkField} /> : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

/* ---- RolePermissions --------------------------------------------------------- */

export interface Permission {
  id: string;
  label: string;
  description?: string;
  /** Another permission this one can't work without. Ticking this ticks that one too. */
  needs?: string;
}

export interface PermissionGroup {
  title: string;
  permissions: Permission[];
}

export interface PermissionRole extends AccessRole {
  /** Has everything and can't be changed, like an owner. */
  locked?: boolean;
}

export interface RolePermissionsLabels {
  permission: string;
  cell: (permission: string, role: string) => string;
  save: string;
  saving: string;
  undo: string;
  changes: (count: number) => string;
  saved: string;
  failed: string;
}

const rolesEnglish: RolePermissionsLabels = {
  permission: "Permission",
  cell: (p, r) => `${r}: ${p}`,
  save: "Save changes",
  saving: "Saving…",
  undo: "Undo",
  changes: (n) => (n === 1 ? "1 change not saved" : `${n} changes not saved`),
  saved: "Saved.",
  failed: "The changes weren't saved. Try again.",
};

export interface RolePermissionsProps extends Omit<ComponentProps<"div">, "onChange"> {
  roles: PermissionRole[];
  groups: PermissionGroup[];
  /** Permission ids for each role id. */
  value: Record<string, string[]>;
  /** Return a message if it didn't work. The ticks stay as they are. */
  onSave: (value: Record<string, string[]>) => Answer;
  labels?: Partial<RolePermissionsLabels>;
}

/** RolePermissions — who may do what, one column per role. Nothing changes until it's saved. */
export const RolePermissions = ({ roles, groups, value, onSave, labels, className, ...props }: RolePermissionsProps) => {
  const l = { ...rolesEnglish, ...labels };
  const [draft, setDraft] = useState(value);
  const [from, setFrom] = useState(value);
  const [saved, setSaved] = useState(false);
  const { busy, error, setError, save } = useSave(l.failed);
  if (from !== value) {
    setFrom(value);
    setDraft(value);
  }
  const all = groups.flatMap((g) => g.permissions);
  const has = (state: Record<string, string[]>, role: string, id: string) => state[role]?.includes(id) ?? false;
  const changes = roles.filter((r) => !r.locked).reduce((n, r) => n + all.filter((p) => has(draft, r.id, p.id) !== has(value, r.id, p.id)).length, 0);

  const toggle = (role: string, id: string, on: boolean) => {
    const set = new Set(draft[role] ?? []);
    if (on) for (let p = all.find((x) => x.id === id); p && !set.has(p.id); p = all.find((x) => x.id === p!.needs)) set.add(p.id);
    else {
      const drop = [id];
      while (drop.length) {
        const gone = drop.pop()!;
        set.delete(gone);
        drop.push(...all.filter((p) => p.needs === gone && set.has(p.id)).map((p) => p.id));
      }
    }
    setDraft({ ...draft, [role]: all.filter((p) => set.has(p.id)).map((p) => p.id) });
    setSaved(false);
    setError("");
  };

  return (
    <div data-slot="role-permissions" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      <Table className="text-base">
        <TableHeader>
          <TableRow>
            <TableHead>{l.permission}</TableHead>
            {roles.map((r) => <TableHead key={r.id} className="text-center">{r.label}</TableHead>)}
          </TableRow>
        </TableHeader>
        {groups.map((g) => (
          <TableBody key={g.title}>
            <TableRow className="hover:bg-transparent!"><th scope="rowgroup" colSpan={roles.length + 1} className="px-4 pb-1 pt-5 text-start font-display text-lg font-extrabold">{g.title}</th></TableRow>
            {g.permissions.map((p) => (
              <TableRow key={p.id}>
                <th scope="row" className="min-w-44 px-4 py-3 text-start font-normal"><span className="block font-semibold">{p.label}</span>{p.description ? <span className="block text-sm text-fg-muted">{p.description}</span> : null}</th>
                {roles.map((r) => (
                  <TableCell key={r.id} className="w-24! px-4! text-center">
                    <Checkbox className="mx-auto" aria-label={l.cell(p.label, r.label)} checked={r.locked || has(draft, r.id, p.id)} disabled={r.locked} onCheckedChange={(on) => toggle(r.id, p.id, on === true)} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        ))}
      </Table>
      <Problem>{error}</Problem>
      <div className="flex min-h-11 flex-wrap items-center gap-3">
        <span role="status" className="font-semibold">{changes ? l.changes(changes) : saved ? l.saved : ""}</span>
        {changes ? (
          <>
            <Button className="ms-auto" variant="ghost" onClick={() => setDraft(value)}>{l.undo}</Button>
            <Button aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={async () => setSaved(await save(() => onSave(draft)))}>{busy ? l.saving : l.save}</Button>
          </>
        ) : null}
      </div>
    </div>
  );
};

/* ---- ApiKeys ----------------------------------------------------------------- */

export interface ApiKey {
  id: string;
  name: string;
  /** What people recognise it by, e.g. "sk_live_…4f2a". Never the whole key. */
  hint: string;
  created: Date | string | number;
  lastUsed?: Date | string | number | null;
}

export interface ApiKeysLabels {
  name: string;
  nameHint: string;
  nameError: string;
  create: string;
  creating: string;
  onceTitle: (name: string) => string;
  onceBody: string;
  onceField: string;
  onceDone: string;
  created: (date: string) => string;
  used: (when: string) => string;
  never: string;
  revoke: string;
  revokeName: (name: string) => string;
  confirmTitle: (name: string) => string;
  confirmBody: string;
  cancel: string;
  empty: string;
  list: string;
  failed: string;
}

const keysEnglish: ApiKeysLabels = {
  name: "Name of the new key",
  nameHint: "Where you'll use it, like “Website” or “Test server”.",
  nameError: "Give the key a name first.",
  create: "Create key",
  creating: "Creating…",
  onceTitle: (n) => `Copy the key for “${n}” now`,
  onceBody: "You can't see it again after you close this. Keep it somewhere safe, not in your code.",
  onceField: "New key",
  onceDone: "I've saved it",
  created: (d) => `Created ${d}`,
  used: (w) => `Last used ${w}`,
  never: "Never used",
  revoke: "Revoke",
  revokeName: (n) => `Revoke ${n}`,
  confirmTitle: (n) => `Revoke “${n}”?`,
  confirmBody: "Anything that still uses this key stops working right away. This can't be undone.",
  cancel: "Keep it",
  empty: "No keys yet.",
  list: "Keys",
  failed: "That didn't work. Try again.",
};

/** "3 days ago" in the reader's language. */
const ago = (date: Date, now: Date, locale: string) => {
  const s = Math.round((date.getTime() - now.getTime()) / 1000), f = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]] as const) if (Math.abs(s) >= size) return f.format(Math.trunc(s / size), unit);
  return f.format(0, "second");
};

export interface ApiKeysProps extends ComponentProps<"div"> {
  keys: ApiKey[];
  /** Make the key on your server and return it whole. It's shown once. Throw if it didn't work. */
  onCreate: (name: string) => Promise<string> | string;
  /** Return a message if it didn't work. */
  onRevoke: (id: string) => Answer;
  /** For "last used 3 days ago". Defaults to the reader's clock. */
  now?: Date;
  labels?: Partial<ApiKeysLabels>;
  locale?: string;
}

/** ApiKeys — create a key, show it once, see when each was last used, and revoke it. */
export const ApiKeys = ({ keys, onCreate, onRevoke, now, labels, locale: localeProp, className, ...props }: ApiKeysProps) => {
  const l = { ...keysEnglish, ...labels };
  const locale = useLocale(localeProp);
  const [name, setName] = useState("");
  const [wrong, setWrong] = useState(false);
  const [fresh, setFresh] = useState<{ name: string; key: string } | null>(null);
  const [asking, setAsking] = useState<ApiKey | null>(null);
  const { busy, error, save } = useSave(l.failed);
  const input = useRef<HTMLInputElement>(null);
  const day = (d: ApiKey["created"]) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
  return (
    <div data-slot="api-keys" className={cn("@container flex w-full max-w-2xl flex-col gap-5 text-fg", className)} {...props}>
      <form
        noValidate
        className="grid gap-3 @md:grid-cols-[1fr_auto]"
        onSubmit={async (e) => {
          e.preventDefault();
          const title = name.trim();
          if (!title) {
            setWrong(true);
            input.current?.focus();
            return;
          }
          await save(async () => {
            const key = await onCreate(title);
            setFresh({ name: title, key });
            setName("");
          });
        }}
      >
        <Field label={l.name} hint={wrong ? undefined : l.nameHint} error={wrong ? l.nameError : undefined}>
          <Input ref={input} maxLength={60} autoComplete="off" value={name} onChange={(e) => { setName(e.target.value); setWrong(false); }} />
        </Field>
        <Button type="submit" className="@md:mt-[1.48rem]" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? l.creating : l.create}</Button>
      </form>
      <Problem>{error}</Problem>
      {keys.length ? (
        <ul aria-label={l.list} className={cn(panel, "m-0 flex list-none flex-col px-5 py-1")}>
          {keys.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b-2 border-dashed border-line py-4 last:border-0">
              <span className="flex min-w-40 flex-1 flex-col gap-0.5">
                <span className="font-semibold">{k.name}</span>
                <code dir="ltr" className="text-start font-mono text-sm text-fg-muted">{k.hint}</code>
              </span>
              <span className="flex flex-col text-sm text-fg-muted wrap-anywhere" suppressHydrationWarning>
                <span>{k.lastUsed ? l.used(ago(new Date(k.lastUsed), now ?? new Date(), locale)) : l.never}</span>
                <span>{l.created(day(k.created))}</span>
              </span>
              <Button size="sm" variant="paper" aria-label={l.revokeName(k.name)} onClick={() => setAsking(k)}>{l.revoke}</Button>
            </li>
          ))}
        </ul>
      ) : <p className={cn(panel, "m-0 px-5 py-6 text-fg-muted")}>{l.empty}</p>}
      {/* closes only with the button, so nobody loses the key by clicking beside the box */}
      <AlertDialog open={fresh !== null}>
        {fresh ? (
          <AlertDialogContent tone="warning" onEscapeKeyDown={(e) => e.preventDefault()}>
            <AlertDialogTitle>{l.onceTitle(fresh.name)}</AlertDialogTitle>
            <AlertDialogDescription>{l.onceBody}</AlertDialogDescription>
            <div className="col-span-2 mt-3 flex flex-col gap-3">
              <code dir="ltr" aria-label={l.onceField} className="break-all rounded-[12px] bg-sunken p-4 font-mono text-sm">{fresh.key}</code>
              <ClipboardButton value={fresh.key} size="md" />
            </div>
            <AlertDialogFooter className="mt-1"><AlertDialogAction className="sm:w-full" onClick={() => setFresh(null)}>{l.onceDone}</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
      <AlertDialog open={asking !== null} onOpenChange={(open) => !open && setAsking(null)}>
        {asking ? (
          <AlertDialogContent>
            <AlertDialogTitle>{l.confirmTitle(asking.name)}</AlertDialogTitle>
            <AlertDialogDescription>{l.confirmBody}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
              <AlertDialogAction onClick={() => void save(() => onRevoke(asking.id))}>{l.revoke}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
    </div>
  );
};

/* ---- ActivityLog ------------------------------------------------------------- */

export interface ActivityEvent {
  id: string;
  /** Who did it. */
  actor: string;
  /** What they did, e.g. "changed the price of". */
  action: string;
  target?: string;
  date: Date | string | number;
  /** For the filter, e.g. "Billing". */
  kind?: string;
  /** Before and after, IP address and so on. Shown when the row is opened. */
  details?: Record<string, string>;
}

export interface ActivityLogLabels {
  search: string;
  person: string;
  everyone: string;
  kind: string;
  everything: string;
  details: string;
  empty: string;
  clear: string;
  count: (n: number) => string;
  more: string;
  loading: string;
  failed: string;
}

const activityEnglish: ActivityLogLabels = {
  search: "Search the log",
  person: "Person",
  everyone: "Everyone",
  kind: "Type",
  everything: "Everything",
  details: "Details",
  empty: "Nothing matches.",
  clear: "Clear filters",
  count: (n) => (n === 1 ? "1 event" : `${n} events`),
  more: "Load older",
  loading: "Loading…",
  failed: "Older events didn't load. Try again.",
};

export interface ActivityLogProps extends ComponentProps<"section"> {
  /** Any order; the newest is shown first. */
  events: ActivityEvent[];
  /** Load older ones. Leave it out when there are none left. */
  onMore?: () => Answer;
  timeZone?: string;
  labels?: Partial<ActivityLogLabels>;
  locale?: string;
}

/** ActivityLog — who did what and when, by day, with filters and the details one click away. */
export const ActivityLog = ({ events, onMore, timeZone, labels, locale: localeProp, className, ...props }: ActivityLogProps) => {
  const l = { ...activityEnglish, ...labels };
  const locale = useLocale(localeProp);
  const [query, setQuery] = useState("");
  const [person, setPerson] = useState("");
  const [kind, setKind] = useState("");
  const { busy, error, save } = useSave(l.failed);
  const people = [...new Set(events.map((e) => e.actor))].sort((a, b) => a.localeCompare(b, locale));
  const kinds = [...new Set(events.flatMap((e) => (e.kind ? [e.kind] : [])))].sort((a, b) => a.localeCompare(b, locale));
  const words = query.trim().toLowerCase();
  const shown = events
    .filter((e) => (!person || e.actor === person) && (!kind || e.kind === kind))
    .filter((e) => !words || [e.actor, e.action, e.target, e.kind, ...Object.values(e.details ?? {})].join(" ").toLowerCase().includes(words))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const dayName = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone });
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone });
  const days = new Map<string, ActivityEvent[]>();
  for (const e of shown) {
    const d = dayName.format(new Date(e.date));
    days.set(d, [...(days.get(d) ?? []), e]);
  }
  const filtered = Boolean(words || person || kind);
  return (
    <section data-slot="activity-log" className={cn("@container flex w-full max-w-3xl flex-col gap-5 text-fg", className)} {...props}>
      <div className="grid gap-3 @lg:grid-cols-[1fr_10rem_10rem]">
        <Field label={l.search}><Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></Field>
        <Field label={l.person}><NativeSelect value={person} onChange={(e) => setPerson(e.target.value)}><option value="">{l.everyone}</option>{people.map((p) => <option key={p}>{p}</option>)}</NativeSelect></Field>
        {kinds.length > 1 ? <Field label={l.kind}><NativeSelect value={kind} onChange={(e) => setKind(e.target.value)}><option value="">{l.everything}</option>{kinds.map((k) => <option key={k}>{k}</option>)}</NativeSelect></Field> : null}
      </div>
      <p role="status" className="m-0 flex min-h-9 items-center gap-3 text-sm text-fg-muted">
        {shown.length ? l.count(shown.length) : l.empty}
        {filtered ? <Button size="sm" variant="ghost" onClick={() => { setQuery(""); setPerson(""); setKind(""); }}>{l.clear}</Button> : null}
      </p>
      {[...days].map(([day, list]) => (
        <div key={day} className="flex flex-col gap-2">
          <h3 className="m-0 font-display text-base font-bold" suppressHydrationWarning>{day}</h3>
          <ol className={cn(panel, "m-0 flex list-none flex-col px-5 py-1")}>
            {list.map((e) => (
              <li key={e.id} className="grid grid-cols-[auto_1fr] items-start gap-x-3.5 border-b-2 border-dashed border-line py-3.5 last:border-0">
                <Avatar aria-hidden="true" size="sm"><AvatarFallback>{initials(e.actor)}</AvatarFallback></Avatar>
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-4 leading-snug">
                    <span><strong>{e.actor}</strong> {e.action}{e.target ? <> <strong className="font-semibold">{e.target}</strong></> : null}</span>
                    <time dateTime={new Date(e.date).toISOString()} className="text-sm tabular-nums text-fg-muted" suppressHydrationWarning>{time.format(new Date(e.date))}</time>
                  </p>
                  {e.details ? (
                    <details>
                      <summary className={cn("w-fit cursor-pointer rounded-[6px] text-sm font-semibold text-fg-muted hover:text-fg", ring)}>{l.details}</summary>
                      <dl className="m-0 mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-[12px] bg-sunken p-3.5 text-sm">
                        {Object.entries(e.details).map(([k, v]) => <Fragment key={k}><dt className="text-fg-muted">{k}</dt><dd className="m-0 break-words font-semibold min-w-0 wrap-anywhere">{v}</dd></Fragment>)}
                      </dl>
                    </details>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <Problem>{error}</Problem>
      {onMore ? <Button variant="paper" className="self-center" aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={() => void save(onMore)}>{busy ? l.loading : l.more}</Button> : null}
    </section>
  );
};
