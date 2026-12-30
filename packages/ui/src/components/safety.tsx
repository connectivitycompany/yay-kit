"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Problem, useSave } from "../lib/use-save";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from "./alert-dialog";
import { Badge } from "./badge";
import { Button, buttonVariants } from "./button";
import { useLocale } from "./i18n";
import { Kbd, KbdGroup } from "./kbd";
import { Portal } from "./utilities";

type Answer = Promise<string | void> | string | void;

/* ---- ShortcutRecorder ----------------------------------------------------- */

const still = () => () => {};
const useApple = () => useSyncExternalStore(still, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false);
const order = ["mod", "ctrl", "alt", "shift"];

/** The keys of an event as text, like "mod+shift+k". mod is ⌘ on a Mac and Ctrl elsewhere. Null while only modifiers are down. */
export const shortcutFrom = (e: Pick<KeyboardEvent, "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">, apple = false): string | null => {
  if (["Meta", "Control", "Alt", "Shift", "Dead", "Process", "Unidentified"].includes(e.key) && !/^(Key|Digit)/.test(e.code)) return null;
  // Alt changes the letter on a Mac, so the physical key decides then
  const key = e.altKey && /^(Key|Digit)/.test(e.code) ? e.code.replace(/Key|Digit/, "") : e.key === " " ? "Space" : e.key === "+" ? "Plus" : e.key;
  const mods = [(apple ? e.metaKey : e.ctrlKey) && "mod", apple && e.ctrlKey && "ctrl", e.altKey && "alt", e.shiftKey && "shift"].filter(Boolean);
  return [...mods, key.length === 1 ? key.toLowerCase() : key].join("+");
};

const names: Record<string, [apple: string, other: string]> = { mod: ["⌘", "Ctrl"], ctrl: ["⌃", "Ctrl"], alt: ["⌥", "Alt"], shift: ["⇧", "Shift"], ArrowUp: ["↑", "↑"], ArrowDown: ["↓", "↓"], ArrowLeft: ["←", "←"], ArrowRight: ["→", "→"], Enter: ["↵", "Enter"], Plus: ["+", "+"] };
const spoken: Record<string, string> = { "⌘": "Command", "⌃": "Control", "⌥": "Option", "⇧": "Shift", "↑": "Up", "↓": "Down", "←": "Left", "→": "Right", "↵": "Enter" };

export interface ShortcutRecorderLabels {
  empty: string;
  press: string;
  change: (action: string) => string;
  now: (keys: string) => string;
  needs: string;
  taken: (keys: string, by: string) => string;
  clear: string;
  clearName: (action: string) => string;
  hint: string;
}

const recorderEnglish: ShortcutRecorderLabels = {
  empty: "Not set",
  press: "Press the keys",
  change: (a) => `Shortcut for ${a}`,
  now: (k) => `Set to ${k}`,
  needs: "Add Ctrl, Alt or ⌘, so typing doesn't set it off.",
  taken: (k, by) => `${k} already does “${by}”.`,
  clear: "Clear",
  clearName: (a) => `Clear the shortcut for ${a}`,
  hint: "Esc cancels",
};

export interface ShortcutRecorderProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** What the shortcut does, like "Open search". */
  action: string;
  /** Like "mod+shift+k". Empty means none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shortcuts in use and what they do: `{ "mod+k": "Open search" }`. */
  taken?: Record<string, string>;
  labels?: Partial<ShortcutRecorderLabels>;
}

/** ShortcutRecorder — press the keys you want and that's the shortcut. Says so when they're already in use. */
export const ShortcutRecorder = ({ action, value, defaultValue = "", onValueChange, taken = {}, labels, className, ...props }: ShortcutRecorderProps) => {
  const l = { ...recorderEnglish, ...labels };
  const apple = useApple();
  const [own, setOwn] = useState(defaultValue);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");
  const [said, setSaid] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const v = value ?? own;
  const parts = (s: string) => s.split("+").sort((a, b) => (order.indexOf(a) + 1 || 9) - (order.indexOf(b) + 1 || 9)).map((k) => names[k]?.[apple ? 0 : 1] ?? (k.length === 1 ? k.toUpperCase() : k));
  const say = (s: string) => parts(s).map((k) => spoken[k] ?? k).join(" ");
  const set = (next: string) => {
    setOwn(next);
    setError("");
    setSaid(next ? l.now(say(next)) : l.empty);
    onValueChange?.(next);
  };
  return (
    <div data-slot="shortcut-recorder" className={cn("flex w-full max-w-md flex-col gap-2 text-fg", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          ref={button}
          type="button"
          aria-label={`${l.change(action)}: ${on ? l.press : v ? say(v) : l.empty}`}
          aria-describedby={error ? id : undefined}
          data-recording={on || undefined}
          onClick={() => { setOn(!on); setError(""); }}
          onBlur={() => setOn(false)}
          onKeyDown={(e) => {
            if (!on || e.key === "Tab") return;
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "Escape") return setOn(false);
            const next = shortcutFrom(e.nativeEvent, apple);
            if (!next) return;
            if (!/^(mod|ctrl|alt)\+/.test(next) && !/^(shift\+)?F\d+$/.test(next)) return setError(l.needs);
            const by = taken[next];
            if (by && next !== v) return setError(l.taken(say(next), by));
            set(next);
            setOn(false);
          }}
          className="flex min-h-12 min-w-52 flex-1 items-center justify-between gap-3 rounded-sticker border-2 border-line bg-surface px-3.5 text-start outline-none hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus data-recording:border-primary data-recording:bg-primary/10"
        >
          {on ? <><span className="font-semibold">{l.press}</span><span className="text-sm text-fg-muted">{l.hint}</span></> : v ? <KbdGroup>{parts(v).map((k) => <Kbd key={k}>{k}</Kbd>)}</KbdGroup> : <span className="text-fg-muted min-w-0 wrap-anywhere">{l.empty}</span>}
        </button>
        {v && !on ? <Button variant="ghost" aria-label={l.clearName(action)} onClick={() => { set(""); button.current?.focus(); }}>{l.clear}</Button> : null}
      </div>
      {error ? <p id={id} role="alert" className="m-0 text-sm font-semibold text-danger">{error}</p> : null}
      <span role="status" className="sr-only">{said}</span>
    </div>
  );
};

/* ---- UnsavedBar ----------------------------------------------------------- */

export interface UnsavedBarLabels {
  title: string;
  save: string;
  saving: string;
  discard: string;
  failed: string;
  saved: string;
}

const unsavedEnglish: UnsavedBarLabels = { title: "You have unsaved changes", save: "Save", saving: "Saving…", discard: "Undo changes", failed: "Not saved. Try again.", saved: "Saved" };

export interface UnsavedBarProps extends ComponentProps<"div"> {
  /** True while something differs from what's saved. */
  dirty: boolean;
  /** Return a message if it didn't work. */
  onSave: () => Answer;
  onDiscard: () => void;
  /** Ask before the tab is closed or reloaded with changes in it. */
  guard?: boolean;
  /** Sit where it's placed instead of at the bottom of the screen. */
  inline?: boolean;
  labels?: Partial<UnsavedBarLabels>;
}

/** UnsavedBar — slides up when a form has changes, and stands guard if someone closes the tab. */
export const UnsavedBar = ({ dirty, onSave, onDiscard, guard = true, inline = false, labels, className, ...props }: UnsavedBarProps) => {
  const l = { ...unsavedEnglish, ...labels };
  const { busy, error, setError, save } = useSave(l.failed);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!dirty || !guard) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [dirty, guard]);
  const bar = dirty || busy ? (
    <div role="region" aria-label={l.title} data-slot="unsaved-bar" className={cn("yay-unsaved flex w-full max-w-xl flex-wrap items-center gap-x-4 gap-y-3 rounded-card border-(length:--yay-edge-width) border-edge bg-surface py-3 ps-5 pe-3 text-fg shadow-sticker-lift", !inline && "fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto w-auto", className)} {...props}>
      <span className="flex min-w-44 flex-1 flex-col"><span className="font-display font-bold">{l.title}</span><Problem>{error}</Problem></span>
      <span className="flex gap-2 max-sm:w-full max-sm:pe-2 max-sm:[&>button]:flex-1 max-sm:[&>button]:px-3">
        <Button variant="ghost" aria-disabled={busy || undefined} onClick={() => { if (!busy) { setError(""); onDiscard(); } }}>{l.discard}</Button>
        <Button aria-disabled={busy || undefined} aria-busy={busy || undefined} onClick={async () => { setDone(false); setDone(await save(onSave)); }}>{busy ? l.saving : l.save}</Button>
      </span>
    </div>
  ) : null;
  return (
    <>
      {inline ? bar : bar && <Portal>{bar}</Portal>}
      <span role="status" className="sr-only">{dirty && !busy ? l.title : done && !dirty ? l.saved : ""}</span>
    </>
  );
};

/* ---- SessionTimeout ------------------------------------------------------- */

export interface SessionTimeoutLabels {
  title: string;
  body: string;
  left: (time: string) => string;
  stay: string;
  leave: string;
}

const timeoutEnglish: SessionTimeoutLabels = { title: "Are you still there?", body: "It's been quiet, so we'll sign you out to keep your account safe.", left: (t) => `${t} left`, stay: "Stay signed in", leave: "Sign out now" };

export interface SessionTimeoutProps {
  /** Quiet minutes before it asks. Leave it out and set `open` yourself. */
  after?: number;
  /** Seconds to answer. Accessibility rules ask for at least 20. */
  seconds?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Renew the session here. */
  onStay?: () => void;
  /** Time ran out, or they chose to leave. */
  onSignOut: () => void;
  labels?: Partial<SessionTimeoutLabels>;
}

const activity = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

/** SessionTimeout — asks before it signs someone out, with time to answer. Keeps count even if the computer slept. */
export const SessionTimeout = ({ after, seconds = 60, open: openProp, onOpenChange, onStay, onSignOut, labels }: SessionTimeoutProps) => {
  const l = { ...timeoutEnglish, ...labels };
  const [own, setOwn] = useState(false);
  const open = openProp ?? own;
  const total = Math.max(20, seconds);
  const [left, setLeft] = useState(total);
  const gone = useRef(false);
  const live = useRef({ onSignOut, onOpenChange });
  useEffect(() => { live.current = { onSignOut, onOpenChange }; });
  const setOpen = useCallback((o: boolean) => {
    setOwn(o);
    live.current.onOpenChange?.(o);
  }, []);

  useEffect(() => {
    if (open || !after) return;
    let quiet = Date.now();
    const seen = () => { quiet = Date.now(); };
    const timer = setInterval(() => Date.now() - quiet >= after * 60000 && setOpen(true), 1000);
    activity.forEach((a) => window.addEventListener(a, seen, { passive: true }));
    return () => {
      clearInterval(timer);
      activity.forEach((a) => window.removeEventListener(a, seen));
    };
  }, [open, after, setOpen]);

  useEffect(() => {
    if (!open) return;
    gone.current = false;
    const until = Date.now() + total * 1000;
    const tick = () => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(s);
      if (s > 0 || gone.current) return;
      gone.current = true;
      setOpen(false);
      live.current.onSignOut();
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [open, total, setOpen]);

  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const stay = () => { setOpen(false); onStay?.(); };
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && !gone.current && stay()}>
      <AlertDialogContent tone="warning" data-slot="session-timeout">
        <AlertDialogTitle>{l.title}</AlertDialogTitle>
        <AlertDialogDescription>{l.body}</AlertDialogDescription>
        <div className="col-span-2 mt-3 flex flex-col gap-2">
          <span aria-hidden="true" className="font-display text-4xl font-extrabold tracking-[-0.04em] tabular-nums">{time}</span>
          <span aria-hidden="true" className="h-3 overflow-hidden rounded-pill bg-sunken"><span className="block h-full rounded-pill bg-accent transition-[width] duration-300 ease-linear" style={{ width: `${(left / total) * 100}%` }} /></span>
          {/* spoken at a few moments, not every second */}
          <span role="timer" aria-live="assertive" className="sr-only">{left <= 10 ? l.left("0:10") : left <= 30 ? l.left("0:30") : l.left(`${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`)}</span>
        </div>
        <AlertDialogFooter>
          <AlertDialogAction className={buttonVariants({ variant: "paper" })} onClick={() => { gone.current = true; setOpen(false); onSignOut(); }}>{l.leave}</AlertDialogAction>
          {/* the safe answer gets focus first, and Escape means the same */}
          <AlertDialogCancel className={buttonVariants({ variant: "solid" })}>{l.stay}</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

/* ---- SignedInDevices ------------------------------------------------------ */

export interface DeviceSession {
  id: string;
  /** Like "Firefox on Windows". */
  name: string;
  kind: "computer" | "phone" | "tablet";
  place?: string;
  lastActive: Date | string | number;
  /** The one they're looking at now. */
  current?: boolean;
}

export interface SignedInDevicesLabels {
  list: string;
  current: string;
  now: string;
  active: (when: string) => string;
  out: string;
  outName: (device: string) => string;
  all: string;
  confirmTitle: string;
  confirmBody: string;
  cancel: string;
  done: (device: string) => string;
  allDone: string;
  failed: string;
}

const devicesEnglish: SignedInDevicesLabels = {
  list: "Signed-in devices",
  current: "This device",
  now: "Active now",
  active: (w) => `Active ${w}`,
  out: "Sign out",
  outName: (d) => `Sign out ${d}`,
  all: "Sign out everywhere else",
  confirmTitle: "Sign out everywhere else?",
  confirmBody: "Every other device needs the password again. You stay signed in here.",
  cancel: "Keep them",
  done: (d) => `${d} is signed out`,
  allDone: "Signed out everywhere else",
  failed: "That didn't work. Try again.",
};

export interface SignedInDevicesProps extends ComponentProps<"div"> {
  devices: DeviceSession[];
  /** Return a message if it didn't work. */
  onSignOut: (id: string) => Answer;
  onSignOutOthers?: () => Answer;
  /** For "active 3 days ago". Defaults to the reader's clock. */
  now?: Date;
  labels?: Partial<SignedInDevicesLabels>;
  locale?: string;
}

const devicePath = { computer: "M4 5h16v10H4zM2 19h20", phone: "M7.500 3h9v18h-9zM11 17.500h2", tablet: "M4.500 3h15v18h-15zM11 17.500h2" };

/** SignedInDevices — where the account is open, with a way to close each one, or all the others. */
export const SignedInDevices = ({ devices, onSignOut, onSignOutOthers, now, labels, locale: localeProp, className, ...props }: SignedInDevicesProps) => {
  const l = { ...devicesEnglish, ...labels };
  const locale = useLocale(localeProp);
  const { busy, error, save } = useSave(l.failed);
  const [asking, setAsking] = useState(false);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const ago = (d: DeviceSession["lastActive"]) => {
    const s = Math.round((new Date(d).getTime() - (now ?? new Date()).getTime()) / 1000), f = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    for (const [unit, size] of [["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]] as const) if (Math.abs(s) >= size) return f.format(Math.trunc(s / size), unit);
    return f.format(0, "minute");
  };
  const sorted = [...devices].sort((a, b) => Number(b.current ?? 0) - Number(a.current ?? 0) || new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime());
  return (
    <div data-slot="signed-in-devices" className={cn("flex w-full max-w-xl flex-col items-start gap-4 text-fg", className)} {...props}>
      <ul ref={list} tabIndex={-1} aria-label={l.list} className="m-0 flex w-full list-none flex-col rounded-card border-(length:--yay-edge-width) border-edge bg-surface px-5 py-1 shadow-sticker outline-none">
        {sorted.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b-2 border-dashed border-line py-4 last:border-0">
            <span aria-hidden="true" className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", d.current ? "bg-primary text-on-primary" : "bg-sunken")}><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={devicePath[d.kind]} /></svg></span>
            <span className="flex min-w-36 flex-1 flex-col gap-0.5">
              <span className="font-semibold">{d.name}</span>
              <span className="text-sm text-fg-muted" suppressHydrationWarning>{[d.place, d.current ? l.now : l.active(ago(d.lastActive))].filter(Boolean).join(" · ")}</span>
            </span>
            {d.current ? <Badge variant="mint" className="ms-auto">{l.current}</Badge> : (
              <Button size="sm" variant="paper" className="ms-auto" aria-label={l.outName(d.name)} aria-disabled={busy || undefined} onClick={async () => { if (await save(() => onSignOut(d.id))) { setSaid(l.done(d.name)); list.current?.focus(); } }}>{l.out}</Button>
            )}
          </li>
        ))}
      </ul>
      <Problem>{error}</Problem>
      {onSignOutOthers && devices.some((d) => !d.current) ? <Button variant="ghost" onClick={() => setAsking(true)}>{l.all}</Button> : null}
      <span role="status" className="sr-only">{said}</span>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogTitle>{l.confirmTitle}</AlertDialogTitle>
          <AlertDialogDescription>{l.confirmBody}</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={async () => { if (await save(onSignOutOthers!)) { setSaid(l.allDone); list.current?.focus(); } }}>{l.out}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
