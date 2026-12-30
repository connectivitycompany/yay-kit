"use client";

import { useCallback, useEffect, useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { isTouchDevice } from "../lib/input-modality";
import { Button } from "./button";
import { Field } from "./field";
import { Input } from "./input";
import { PasswordInput } from "./password-input";
import { PinInput } from "./pin-input";
import { QrCode } from "./qr-code";
import { ClipboardButton } from "./clipboard";
import { Checkbox } from "./checkbox";
import { Slider } from "./slider";

/* ==========================================================================
   Password strength
   ========================================================================== */

export interface PasswordCheck { id: string; label: string; met: boolean }
export interface PasswordScore { score: 0 | 1 | 2 | 3 | 4; label: string; checks: PasswordCheck[]; warning?: string }

const COMMON = ["password", "123456", "12345678", "qwerty", "letmein", "welcome", "iloveyou", "admin", "monkey", "dragon", "abc123", "football", "sunshine", "princess", "passw0rd"];
const LABELS = ["Very weak", "Weak", "Okay", "Strong", "Very strong"] as const;

/**
 * Scores a password 0–4 without a big dictionary: length counts most, then
 * variety; common passwords, repeats, runs and the person's own name or
 * email cap the score. Good enough for a hint — always check on the server.
 */
export const passwordScore = (pw: string, personal: string[] = []): PasswordScore => {
  const lower = pw.toLowerCase();
  const checks: PasswordCheck[] = [
    { id: "length", label: "At least 12 characters", met: pw.length >= 12 },
    { id: "case", label: "Upper and lower case", met: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { id: "number", label: "A number", met: /\d/.test(pw) },
    { id: "symbol", label: "A symbol", met: /[^A-Za-z0-9]/.test(pw) },
  ];
  let warning: string | undefined;
  let s = Math.min(2, Math.floor(pw.length / 6)) + checks.slice(1).filter((c) => c.met).length * 0.75;
  if (pw.length >= 16) s += 1;
  const words = personal.flatMap((p) => p.toLowerCase().split(/[^a-z0-9]+/)).filter((w) => w.length >= 3);
  if (COMMON.some((c) => lower.includes(c))) { warning = "This is a very common password."; s = Math.min(s, 1); }
  else if (words.some((w) => lower.includes(w))) { warning = "Don't use your name or email."; s = Math.min(s, 2); }
  else if (/(.)\1{2,}/.test(pw)) { warning = "Avoid repeated characters like “aaa”."; s -= 1; }
  else if (/(?:abc|bcd|cde|123|234|345|456|567|678|789|qwe|wer|asd)/i.test(pw)) { warning = "Avoid runs like “abc” or “123”."; s -= 0.5; }
  if (!pw) s = 0;
  const score = Math.max(0, Math.min(4, Math.floor(s))) as PasswordScore["score"];
  return { score, label: LABELS[score], checks, warning };
};

export interface PasswordStrengthProps extends ComponentProps<"div"> {
  value: string;
  /** Name, email… — using them lowers the score. */
  personal?: string[];
  /** Show the checklist under the bar. */
  showChecks?: boolean;
}

/**
 * PasswordStrength — a four-part bar plus the level in words (“Strong”),
 * a short checklist, and a warning when the password is common or uses
 * your name. The level is a role=meter and changes are said politely.
 */
export const PasswordStrength = ({ value, personal, showChecks = true, className, ...props }: PasswordStrengthProps) => {
  const r = passwordScore(value, personal);
  const tone = ["bg-danger", "bg-danger", "bg-[var(--yay-color-warning,var(--yay-color-accent))]", "bg-success", "bg-success"][r.score];
  return (
    <div data-slot="password-strength" className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex items-center gap-3">
        <div role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={r.score} aria-valuetext={value ? r.label : "No password yet"} className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1.5 flex-1 rounded-pill transition-colors duration-300 motion-reduce:transition-none", value && (r.score >= i || (i === 1 && value)) ? tone : "bg-sunken")} />)}
        </div>
        <span aria-live="polite" className="w-24 text-end text-xs font-bold">{value ? r.label : ""}</span>
      </div>
      {value && r.warning ? <p className="m-0 text-xs font-semibold text-danger">{r.warning}</p> : null}
      {showChecks ? (
        <ul aria-label="Password tips" className="m-0 grid list-none gap-x-4 gap-y-1 p-0 text-xs sm:grid-cols-2">
          {r.checks.map((c) => (
            <li key={c.id} className={cn("flex items-center gap-1.5 min-w-0 wrap-anywhere", c.met ? "text-fg" : "text-fg-muted")}>
              <span aria-hidden="true" className={cn("grid size-4 place-items-center rounded-full text-[10px] font-bold", c.met ? "bg-success text-on-success" : "border border-line")}>{c.met ? "✓" : ""}</span>
              {c.label}<span className="sr-only">{c.met ? " — done" : " — not yet"}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

/* ==========================================================================
   LoginForm — sign in / sign up
   ========================================================================== */

export interface AuthProvider { id: string; label: string; icon?: ReactNode }
export interface AuthValues { email: string; password: string; name?: string; remember: boolean }

export interface LoginFormProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  mode?: "sign-in" | "sign-up";
  onModeChange?: (mode: "sign-in" | "sign-up") => void;
  /** Resolve with an error message to show, or nothing on success. */
  onSubmit: (values: AuthValues) => Promise<string | void> | string | void;
  providers?: AuthProvider[];
  onProvider?: (id: string) => void;
  onForgot?: () => void;
  title?: string;
  /** Shown under the button, e.g. links to terms. */
  footer?: ReactNode;
}

/**
 * LoginForm — email and password with the right autocomplete hints (so
 * password managers work), show/hide, “Remember me”, a strength meter when
 * signing up, other sign-in buttons, and errors that are announced and move
 * focus to the first field to fix. The button says it's busy while waiting.
 */
export const LoginForm = ({ mode = "sign-in", onModeChange, onSubmit, providers = [], onProvider, onForgot, title, footer, className, ...props }: LoginFormProps) => {
  const up = mode === "sign-up";
  const [v, setV] = useState<AuthValues>({ email: "", password: "", name: "", remember: true });
  const [errs, setErrs] = useState<Partial<Record<"name" | "email" | "password", string>>>({});
  const [formErr, setFormErr] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errs = {};
    if (up && !v.name?.trim()) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) next.email = "Enter an email like name@example.com.";
    if (!v.password) next.password = "Enter your password.";
    else if (up && passwordScore(v.password, [v.name ?? "", v.email]).score < 2) next.password = "Pick a stronger password.";
    setErrs(next);
    setFormErr("");
    const first = (["name", "email", "password"] as const).find((k) => next[k]);
    if (first) { formRef.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus(); return; }
    setBusy(true);
    try {
      const r = await onSubmit({ ...v, name: up ? v.name : undefined });
      if (r) setFormErr(r);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={formRef} noValidate aria-labelledby={id} onSubmit={submit} data-slot="login-form" className={cn("flex w-full max-w-sm flex-col gap-4", className)} {...props}>
      <h2 id={id} className="m-0 font-display text-2xl font-extrabold">{title ?? (up ? "Create your account" : "Welcome back")}</h2>
      {formErr ? <p role="alert" className="m-0 rounded-[12px] border-2 border-danger bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">{formErr}</p> : null}
      {providers.length ? (
        <>
          <div className="flex flex-col gap-2">
            {providers.map((p) => (
              <Button key={p.id} type="button" variant="paper" onClick={() => onProvider?.(p.id)} className="w-full">
                {p.icon ? <span aria-hidden="true">{p.icon}</span> : null}Continue with {p.label}
              </Button>
            ))}
          </div>
          <p className="m-0 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.1em] text-fg-muted before:h-0.5 before:flex-1 before:bg-line after:h-0.5 after:flex-1 after:bg-line">or</p>
        </>
      ) : null}
      {up ? (
        <Field label="Name" error={errs.name}>
          <Input name="name" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
      ) : null}
      <Field label="Email" error={errs.email}>
        <Input name="email" type="email" autoComplete={up ? "email" : "username"} inputMode="email" spellCheck={false} autoCapitalize="none" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
      </Field>
      <div className="flex flex-col gap-2">
        <Field label="Password" error={errs.password}>
          <PasswordInput name="password" autoComplete={up ? "new-password" : "current-password"} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />
        </Field>
        {up ? <PasswordStrength value={v.password} personal={[v.name ?? "", v.email]} /> : null}
      </div>
      {!up ? (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`${id}-rem`} className="flex items-center gap-2 text-sm font-medium min-w-0 wrap-anywhere">
            <Checkbox id={`${id}-rem`} checked={v.remember} onCheckedChange={(c) => setV({ ...v, remember: c === true })} className="size-5" />
            Remember me
          </label>
          {onForgot ? <button type="button" onClick={onForgot} className="text-sm font-semibold underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">Forgot password?</button> : null}
        </div>
      ) : null}
      <Button type="submit" size="lg" aria-busy={busy || undefined} disabled={busy}>
        {busy ? (up ? "Creating account…" : "Signing in…") : up ? "Create account" : "Sign in"}
      </Button>
      {onModeChange ? (
        <p className="m-0 text-center text-sm text-fg-muted">
          {up ? "Already have an account?" : "New here?"}{" "}
          <button type="button" onClick={() => { onModeChange(up ? "sign-in" : "sign-up"); setErrs({}); setFormErr(""); }} className="font-bold text-fg underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus">
            {up ? "Sign in" : "Create an account"}
          </button>
        </p>
      ) : null}
      {footer}
    </form>
  );
};

/* ==========================================================================
   TwoFactorSetup — scan, confirm, save backup codes
   ========================================================================== */

export interface TwoFactorSetupProps extends ComponentProps<"section"> {
  /** Base32 secret from your server. */
  secret: string;
  issuer: string;
  account: string;
  /** Resolve true if the 6-digit code is right. */
  onVerify: (code: string) => Promise<boolean> | boolean;
  backupCodes: string[];
  onDone: () => void;
  onCancel?: () => void;
}

/** otpauth:// link that authenticator apps read from the QR code. */
export const otpauthUri = (secret: string, issuer: string, account: string) =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`;

/**
 * TwoFactorSetup — three steps: scan the QR code (or type the key), enter
 * the 6-digit code to prove it works, then save the backup codes. Each step
 * moves focus to its heading so screen-reader users know where they are.
 */
export const TwoFactorSetup = ({ secret, issuer, account, onVerify, backupCodes, onDone, onCancel, className, ...props }: TwoFactorSetupProps) => {
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const uid = useId();
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (step !== 1) head.current?.focus(); }, [step]);

  const verify = async (c = code) => {
    if (c.length < 6) { setErr("Enter all 6 digits."); return; }
    setBusy(true);
    const ok = await onVerify(c);
    setBusy(false);
    if (ok) { setErr(""); setStep(2); } else { setErr("That code didn't work. Codes change every 30 seconds — try the newest one."); setCode(""); }
  };
  useEffect(() => { if (err && !code) pins.current?.querySelector("input")?.focus(); }, [err, code]);
  const titles = ["Scan the code", "Enter the 6-digit code", "Save your backup codes"];
  const grouped = secret.replace(/(.{4})/g, "$1 ").trim();

  return (
    <section aria-labelledby={`${uid}-h`} data-slot="two-factor-setup" className={cn("flex w-full max-w-md flex-col gap-4 rounded-card border-2 border-line bg-surface p-5", className)} {...props}>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">Step {step + 1} of 3</p>
        <ol aria-hidden="true" className="m-0 flex list-none gap-1 p-0">{[0, 1, 2].map((i) => <li key={i} className={cn("h-1.5 flex-1 rounded-pill", i <= step ? "bg-primary" : "bg-sunken")} />)}</ol>
        <h2 id={`${uid}-h`} ref={head} tabIndex={-1} className="m-0 font-display text-xl font-extrabold outline-none">{titles[step]}</h2>
      </div>
      {step === 0 ? (
        <>
          <p className="m-0 text-sm text-fg-muted">Open an authenticator app and scan this code to add {issuer}.</p>
          <QrCode value={otpauthUri(secret, issuer, account)} label={`QR code to add ${issuer} to your authenticator app`} size={168} className="self-center" />
          <details className="rounded-[12px] bg-sunken px-3 py-2 text-sm">
            <summary className="cursor-pointer font-semibold">Can't scan? Type the key instead</summary>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="font-mono text-sm font-bold tracking-wider">{grouped}</code>
              <ClipboardButton value={secret} copyLabel="Copy key" />
            </div>
          </details>
          <div className="flex justify-end gap-2">
            {onCancel ? <Button variant="ghost" onClick={onCancel}>Cancel</Button> : null}
            <Button onClick={() => setStep(1)}>Next</Button>
          </div>
        </>
      ) : step === 1 ? (
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void verify(); }}>
          <p id={`${uid}-hint`} className="m-0 text-sm text-fg-muted">Type the code your app shows for {issuer}.</p>
          <div ref={pins}><PinInput length={6} groupSize={3} value={code} onValueChange={(c) => { setCode(c); setErr(""); }} onComplete={(c) => void verify(c)} autoFocus={!isTouchDevice()} aria-describedby={err ? `${uid}-h ${uid}-hint ${uid}-err` : `${uid}-h ${uid}-hint`} /></div>
          {err ? <p id={`${uid}-err`} role="alert" className="m-0 text-sm font-semibold text-danger">{err}</p> : null}
          <div className="flex justify-between gap-2">
            <Button type="button" variant="ghost" onClick={() => setStep(0)}>Back</Button>
            <Button type="submit" disabled={busy} aria-busy={busy || undefined}>{busy ? "Checking…" : "Verify"}</Button>
          </div>
        </form>
      ) : (
        <>
          <p className="m-0 text-sm text-fg-muted">If you lose your phone, each of these codes lets you in once. Keep them somewhere safe.</p>
          <ul aria-label="Backup codes" className="m-0 grid list-none grid-cols-2 gap-1.5 rounded-[12px] bg-sunken p-3 font-mono text-sm font-bold">
            {backupCodes.map((c) => <li key={c} className="rounded-[8px] bg-surface px-2 py-1 text-center tracking-wider">{c}</li>)}
          </ul>
          <div className="flex flex-wrap gap-2">
            <ClipboardButton value={backupCodes.join("\n")} copyLabel="Copy codes" />
            <Button size="sm" variant="paper" onClick={() => {
              const url = URL.createObjectURL(new Blob([`${issuer} backup codes for ${account}\n\n${backupCodes.join("\n")}\n`], { type: "text/plain" }));
              const a = document.createElement("a"); a.href = url; a.download = `${issuer.toLowerCase().replace(/\W+/g, "-")}-backup-codes.txt`; a.click(); URL.revokeObjectURL(url);
            }}>Download .txt</Button>
          </div>
          <label htmlFor={`${uid}-saved`} className="flex items-center gap-2 text-sm font-medium min-w-0 wrap-anywhere">
            <Checkbox id={`${uid}-saved`} checked={saved} onCheckedChange={(c) => setSaved(c === true)} className="size-5" />
            I've saved my backup codes
          </label>
          <Button disabled={!saved} onClick={onDone}>Turn on two-step sign-in</Button>
        </>
      )}
    </section>
  );
};

/* ==========================================================================
   ImageCropper — drag, zoom, keyboard; gives the crop in image pixels
   ========================================================================== */

export interface CropArea { x: number; y: number; width: number; height: number }

export interface ImageCropperProps extends Omit<ComponentProps<"div">, "onChange"> {
  src: string;
  /** width / height of the crop. 1 for avatars. */
  aspect?: number;
  shape?: "circle" | "rect";
  /** Called with the crop in the image's own pixels. */
  onCropChange?: (area: CropArea) => void;
  maxZoom?: number;
  label?: string;
}

/**
 * Draws the crop to a canvas and returns a data URL (PNG by default).
 * Use it on “Save”: `await cropImage(src, area, 256)`.
 */
export const cropImage = async (src: string, area: CropArea, outWidth = 512, type = "image/png"): Promise<string> => {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = outWidth;
  c.height = Math.round(outWidth * (area.height / area.width));
  c.getContext("2d")!.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, c.width, c.height);
  return c.toDataURL(type);
};

/**
 * ImageCropper — drag the photo to place it and zoom with the slider, the
 * wheel or + / −. The frame itself takes arrow keys (Shift for bigger
 * steps), so it works without a mouse. Reports the crop in image pixels.
 */
export const ImageCropper = ({ src, aspect = 1, shape = "circle", onCropChange, maxZoom = 4, label = "Crop photo", className, ...props }: ImageCropperProps) => {
  const frame = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 280, h: 280 / aspect });
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [c, setC] = useState<{ x: number; y: number } | null>(null); // centre, in image px
  const drag = useRef<{ px: number; py: number; cx: number; cy: number } | null>(null);
  const id = useId();
  const lastSrc = useRef(src);
  useEffect(() => {
    if (lastSrc.current === src) return;
    lastSrc.current = src;
    setNat(null); setC(null); setZoom(1);
  }, [src]);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth || 280, h: el.clientHeight || 280 / aspect });
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect]);

  const scale = nat ? Math.max(box.w / nat.w, box.h / nat.h) * zoom : 1;
  const clampC = useCallback((p: { x: number; y: number }, s: number) => {
    if (!nat) return p;
    const hw = box.w / 2 / s;
    const hh = box.h / 2 / s;
    return { x: Math.min(nat.w - hw, Math.max(hw, p.x)), y: Math.min(nat.h - hh, Math.max(hh, p.y)) };
  }, [nat, box]);
  const centre = nat ? clampC(c ?? { x: nat.w / 2, y: nat.h / 2 }, scale) : null;

  useEffect(() => {
    if (!nat || !centre || !onCropChange) return;
    const w = box.w / scale;
    const h = box.h / scale;
    onCropChange({ x: Math.round(centre.x - w / 2), y: Math.round(centre.y - h / 2), width: Math.round(w), height: Math.round(h) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centre?.x, centre?.y, scale, nat, box.w, box.h]);

  const fit = (z: number) => Math.max(1, Math.min(maxZoom, Math.round(z * 100) / 100));
  const setZ = (z: number) => setZoom(fit(z));
  const zoomBy = (d: number) => setZoom((z) => fit(z + d));
  const nudge = (dx: number, dy: number) => centre && setC(clampC({ x: centre.x + dx / scale, y: centre.y + dy / scale }, scale));

  return (
    <div data-slot="image-cropper" className={cn("flex w-full max-w-sm flex-col gap-3", className)} {...props}>
      <div
        ref={frame}
        role="group"
        aria-roledescription="crop area"
        aria-label={`${label}. Arrow keys move the photo, plus and minus zoom.`}
        aria-describedby={`${id}-z`}
        tabIndex={0}
        onPointerDown={(e) => { if (!centre) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, cx: centre.x, cy: centre.y }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; setC(clampC({ x: d.cx - (e.clientX - d.px) / scale, y: d.cy - (e.clientY - d.py) / scale }, scale)); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onWheel={(e) => zoomBy(-e.deltaY * 0.002)}
        onKeyDown={(e) => {
          const st = e.shiftKey ? 40 : 10;
          const k: Record<string, [number, number]> = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] };
          if (k[e.key]) { e.preventDefault(); nudge(...k[e.key]!); }
          if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(0.1); }
          if (e.key === "-") { e.preventDefault(); zoomBy(-0.1); }
        }}
        className="relative w-full cursor-grab touch-none select-none overflow-hidden rounded-card border-2 border-edge bg-[repeating-conic-gradient(var(--yay-color-sunken)_0_25%,transparent_0_50%)] bg-[length:16px_16px] outline-none active:cursor-grabbing focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus"
        style={{ aspectRatio: String(aspect) }}
      >
        <img
          ref={(el) => { if (el?.complete && el.naturalWidth && (!nat || nat.w !== el.naturalWidth)) setNat({ w: el.naturalWidth, h: el.naturalHeight }); }}
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left"
          style={nat && centre ? { width: nat.w, height: nat.h, transform: `translate(${box.w / 2 - centre.x * scale}px, ${box.h / 2 - centre.y * scale}px) scale(${scale})` } : { opacity: 0 }}
        />
        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 shadow-[0_0_0_9999px_rgb(0_0_0/0.45)]", shape === "circle" ? "rounded-full" : "rounded-[4px]")} />
        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 border-2 border-white/80", shape === "circle" ? "rounded-full" : "rounded-[4px]")} />
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Zoom out" onClick={() => zoomBy(-0.25)} disabled={zoom <= 1} className="grid size-8 place-items-center rounded-full text-lg font-bold outline-none hover:bg-sunken disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-focus">−</button>
        <Slider aria-label="Zoom" value={[zoom]} min={1} max={maxZoom} step={0.01} onValueChange={([z]) => setZ(z!)} getValueText={(z) => `${Math.round(z * 100)}%`} className="flex-1" />
        <button type="button" aria-label="Zoom in" onClick={() => zoomBy(0.25)} disabled={zoom >= maxZoom} className="grid size-8 place-items-center rounded-full text-lg font-bold outline-none hover:bg-sunken disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-focus">+</button>
      </div>
      <p id={`${id}-z`} className="sr-only">Zoom {Math.round(zoom * 100)}%</p>
      <button type="button" onClick={() => { setZoom(1); setC(null); }} className="self-start text-sm font-semibold underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus min-w-0 wrap-anywhere">Reset</button>
    </div>
  );
};
