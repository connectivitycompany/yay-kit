"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/play";
import { Button } from "./button";
import { isCalm, useInView } from "./motion/hooks";
import { Switch } from "./switch";

/* What goes around a model: how it listens, plans, shows its work and owns up to a guess. Bring your own model. */

const panel = "rounded-card border-(length:--yay-edge-width) border-edge bg-surface text-fg shadow-sticker";
const quiet = cn("grid size-9 shrink-0 place-items-center rounded-[10px] text-fg-muted transition-colors hover:bg-sunken hover:text-fg aria-pressed:bg-primary aria-pressed:text-on-primary disabled:opacity-40 [&_svg]:size-[1.15rem]", focusRing);
/** For a field that opens because someone asked for it. */
const focusIt = (el: HTMLElement | null) => el?.focus();
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const icons = {
  tick: "M5 12.5l4.5 4.5L19 7.5", cross: "M7 7l10 10M17 7L7 17", up: "M7 11v9H4v-9zM7 11l4-7c2 0 3 1.5 2.5 3.5L13 10h5.5c1.5 0 2.3 1.2 2 2.5l-1.3 6c-.3 1-1 1.5-2 1.5H7", copy: "M9 9h10v11H9zM5 15V4h10",
  again: "M20 6v5h-5M19.5 11A8 8 0 1 0 20 14", back: "M14 6l-6 6 6 6", on: "M10 6l6 6-6 6", mic: "M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21", pen: "M4 20l1-4L16 5l3 3L8 19z", bin: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
} as const;
const Icon = ({ of, className }: { of: keyof typeof icons; className?: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={icons[of]} /></svg>;

/* ---- VoiceOrb ---------------------------------------------------------------- */

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking";

const orbWords: Record<VoiceOrbState, string> = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };
const layers = [{ className: "fill-accent", r: 82, waves: 7, turn: 0.22 }, { className: "fill-success", r: 66, waves: 6, turn: -0.3 }, { className: "fill-primary", r: 49, waves: 5, turn: 0.4 }];

const scallop = (r: number, waves: number, depth: number, turn: number) =>
  `M${Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, R = r * (1 + depth * Math.sin(a * waves + turn * 3)); return `${(100 + R * Math.cos(a + turn)).toFixed(1)} ${(100 + R * Math.sin(a + turn)).toFixed(1)}`; }).join("L")}Z`;

export interface VoiceOrbProps extends Omit<ComponentProps<"div">, "children"> {
  state?: VoiceOrbState;
  /** How loud it is right now, from 0 to 1. */
  level?: number;
  /** Pixels across. */
  size?: number;
  labels?: Partial<Record<VoiceOrbState, string>>;
}

/** VoiceOrb — three paper shapes that breathe, listen, think and talk. Feed it the loudness of the voice. */
export const VoiceOrb = ({ state = "idle", level = 0, size = 180, labels, className, style, ...props }: VoiceOrbProps) => {
  const root = useRef<HTMLDivElement>(null), now = useRef({ state, level }), seen = useInView(root, { once: false, margin: "0px" });
  useEffect(() => { now.current = { state, level }; }, [state, level]);
  useEffect(() => {
    const el = root.current;
    if (!el || !seen) return;
    const paths = [...el.querySelectorAll("path")];
    let frame = 0, last = 0, turn = 0, loud = 0, speed = 0.2;
    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000), { state: s, level: v } = now.current, still = isCalm(el);
      last = t;
      const want = s === "thinking" ? 0.35 : s === "idle" ? 0.08 + 0.05 * Math.sin(t / 900) : 0.15 + clamp(v) * 0.85;
      loud += (want - loud) * Math.min(1, dt * 12);
      speed += ((s === "thinking" ? 2.6 : s === "idle" ? 0.25 : 0.7) - speed) * Math.min(1, dt * 4);
      if (!still) turn += dt * speed;
      layers.forEach((l, i) => paths[i]?.setAttribute("d", scallop(l.r * (still ? 1 : 0.94 + loud * 0.12), l.waves, still ? 0.07 : 0.03 + loud * 0.13, turn * l.turn * 2)));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [seen]);
  return (
    <div ref={root} role="img" aria-label={{ ...orbWords, ...labels }[state]} data-slot="voice-orb" data-state={state} className={cn("aspect-square max-w-full", className)} style={{ width: size, ...style }} {...props}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full overflow-visible">
        {layers.map((l) => <path key={l.r} d={scallop(l.r, l.waves, 0.07, 0)} className={cn(l.className, "drop-shadow-[0_3px_3px_rgb(0_0_0/0.18)]")} />)}
      </svg>
    </div>
  );
};

/* ---- DictationBar ------------------------------------------------------------ */

const dictationWords = { start: "Speak", stop: "Stop and use it", cancel: "Throw it away", listening: "Listening", idle: "Press and say it out loud" };

export interface DictationBarProps extends Omit<ComponentProps<"div">, "children"> {
  listening: boolean;
  /** How loud it is right now, from 0 to 1. */
  level?: number;
  /** The words so far. */
  text?: string;
  onStart: () => void;
  onStop: () => void;
  onCancel?: () => void;
  labels?: Partial<typeof dictationWords>;
}

/** DictationBar — talk instead of typing: a live waveform, the time, and the words as they come in. */
export const DictationBar = ({ listening, level = 0, text, onStart, onStop, onCancel, labels, className, ...props }: DictationBarProps) => {
  const l = { ...dictationWords, ...labels }, loud = useRef(level);
  const [bars, setBars] = useState<number[]>([]), [seconds, setSeconds] = useState(0);
  useEffect(() => { loud.current = level; }, [level]);
  useEffect(() => {
    if (!listening) return;
    setBars([]);
    setSeconds(0);
    const from = Date.now();
    const id = setInterval(() => { setBars((b) => [...b.slice(-47), clamp(loud.current)]); setSeconds(Math.floor((Date.now() - from) / 1000)); }, 90);
    return () => clearInterval(id);
  }, [listening]);
  return (
    <div data-slot="dictation-bar" className={cn(panel, "flex w-full max-w-lg flex-col gap-2 p-3", className)} {...props}>
      <div className="flex items-center gap-3">
        <button type="button" onClick={listening ? onStop : onStart} aria-label={listening ? l.stop : l.start} className={cn("grid size-12 shrink-0 place-items-center rounded-full transition-colors [&_svg]:size-6", listening ? "bg-danger text-on-danger" : "bg-primary text-on-primary hover:bg-primary-hover", focusRing)}>{listening ? <Icon of="tick" /> : <Icon of="mic" />}</button>
        {listening ? (
          <>
            <div aria-hidden="true" className="flex h-10 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden">{bars.map((b, i) => <span key={i} className="w-[3px] shrink-0 rounded-full bg-primary" style={{ height: `${10 + b * 90}%` }} />)}</div>
            <span aria-hidden="true" className="shrink-0 font-mono text-sm font-semibold tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
            {onCancel ? <button type="button" onClick={onCancel} aria-label={l.cancel} className={quiet}><Icon of="bin" /></button> : null}
          </>
        ) : <span className="text-fg-muted min-w-0 wrap-anywhere">{l.idle}</span>}
        <span role="status" className="sr-only">{listening ? l.listening : ""}</span>
      </div>
      {text ? <p className="m-0 px-1 pb-1 leading-relaxed">{text}</p> : null}
    </div>
  );
};

/* ---- AgentPlan --------------------------------------------------------------- */

export type PlanStatus = "todo" | "doing" | "done" | "failed" | "skipped";
export interface PlanStep { id: string; title: string; detail?: ReactNode; status?: PlanStatus }

const planWords = { start: (n: number) => (n === 1 ? "Do this one step" : `Do these ${n} steps`), stop: "Stop", progress: (done: number, all: number) => `${done} of ${all} done`, todo: "Not started", doing: "Doing it now", done: "Done", failed: "Didn't work", skipped: "Left out" };

export interface AgentPlanProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  steps: PlanStep[];
  /** Before it starts, steps can be left out. After, they show how it's going. */
  started?: boolean;
  /** Gets the ids of the steps that stay in. */
  onStart?: (ids: string[]) => void;
  onStop?: () => void;
  labels?: Partial<typeof planWords>;
}

/** AgentPlan — what an agent is about to do, before it does it. Leave steps out, press go, watch them get done. */
export const AgentPlan = ({ title, steps, started = false, onStart, onStop, labels, className, ...props }: AgentPlanProps) => {
  const l = { ...planWords, ...labels }, id = useId();
  const [out, setOut] = useState<string[]>([]);
  const kept = steps.filter((s) => !out.includes(s.id)), counted = started ? steps.filter((s) => s.status !== "skipped") : kept, done = steps.filter((s) => s.status === "done").length;
  const running = started && steps.some((s) => s.status === "doing");
  return (
    <section aria-labelledby={id} data-slot="agent-plan" className={cn(panel, "flex w-full max-w-lg flex-col gap-3 p-5", className)} {...props}>
      <header className="flex flex-wrap items-baseline justify-between gap-2"><h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3><span role="status" className="text-sm font-semibold text-fg-muted tabular-nums min-w-0 wrap-anywhere">{started ? l.progress(done, counted.length) : ""}</span></header>
      <ol className="m-0 flex list-none flex-col p-0">
        {steps.map((s, i) => {
          const status = started ? (s.status ?? "todo") : "todo", left = !started && out.includes(s.id);
          const body = <span className="flex min-w-0 flex-1 flex-col pb-4"><span className={cn("font-semibold transition-colors", (left || status === "skipped") && "text-fg-muted line-through")}>{s.title}</span>{s.detail ? <span className="text-sm text-fg-muted">{s.detail}</span> : null}</span>;
          return (
            <li key={s.id} aria-current={status === "doing" ? "step" : undefined} className="relative flex gap-3">
              {i < steps.length - 1 ? <span aria-hidden="true" className={cn("absolute bottom-0 start-[13px] top-7 w-0.5 transition-colors", status === "done" ? "bg-success" : "bg-line")} /> : null}
              {started ? (
                <><span aria-hidden="true" className={cn("relative grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold tabular-nums transition-colors [&_svg]:size-4", { todo: "border-line bg-surface text-fg-muted", skipped: "border-dashed border-line bg-surface text-fg-muted", doing: "border-primary bg-surface text-fg", done: "border-success bg-success text-on-success", failed: "border-danger bg-danger text-on-danger" }[status])}>{status === "done" ? <Icon of="tick" /> : status === "failed" ? <Icon of="cross" /> : status === "doing" ? <span className="size-3 animate-yay-breathe rounded-full bg-primary motion-reduce:animate-none" /> : i + 1}</span>{body}<span className={cn("shrink-0 pt-0.5 text-xs font-semibold text-fg-muted", (status === "todo") && "sr-only")}>{l[status]}</span></>
              ) : (
                <label className="flex w-full cursor-pointer gap-3"><input type="checkbox" checked={!left} onChange={() => setOut((o) => (left ? o.filter((x) => x !== s.id) : [...o, s.id]))} className={cn("relative m-0 size-7 shrink-0 cursor-pointer accent-primary", focusRing, "rounded-[6px] focus-visible:outline-offset-1")} />{body}</label>
              )}
            </li>
          );
        })}
      </ol>
      {!started && onStart ? <Button className="self-start" aria-disabled={!kept.length || undefined} onClick={() => kept.length && onStart(kept.map((s) => s.id))}>{l.start(kept.length)}</Button> : running && onStop ? <Button variant="paper" className="self-start" onClick={onStop}>{l.stop}</Button> : null}
    </section>
  );
};

/* ---- AgentCrew --------------------------------------------------------------- */

export type CrewStatus = "working" | "waiting" | "done" | "stuck";
export interface CrewAgent { id: string; name: string; /** What it's on. */ job: ReactNode; status: CrewStatus; /** 0 to 100, if you know. */ progress?: number; /** What it needs from you, or what went wrong. */ note?: ReactNode }

const crewWords = { working: "Working", waiting: "Waiting for you", done: "Finished", stuck: "Stuck", open: "Open", answer: "Answer", summary: (working: number, waiting: number) => `${working} working, ${waiting} waiting for you` };

export interface AgentCrewProps extends Omit<ComponentProps<"section">, "children"> {
  agents: CrewAgent[];
  /** Open one of them. The ones that need you come first. */
  onOpen?: (id: string) => void;
  label?: string;
  labels?: Partial<typeof crewWords>;
}

const crewOrder: Record<CrewStatus, number> = { waiting: 0, stuck: 1, working: 2, done: 3 };

/** AgentCrew — several agents at work at once, with the ones that need you on top. */
export const AgentCrew = ({ agents, onOpen, label = "Agents", labels, className, ...props }: AgentCrewProps) => {
  const l = { ...crewWords, ...labels }, count = (s: CrewStatus) => agents.filter((a) => a.status === s).length;
  return (
    <section aria-label={label} data-slot="agent-crew" className={cn("@container flex w-full max-w-2xl flex-col gap-3 text-fg", className)} {...props}>
      <p role="status" className="m-0 text-sm font-semibold text-fg-muted">{l.summary(count("working"), count("waiting") + count("stuck"))}</p>
      <ul className="m-0 grid list-none gap-3 p-0 @lg:grid-cols-2">
        {[...agents].sort((a, b) => crewOrder[a.status] - crewOrder[b.status]).map((a) => {
          const needs = a.status === "waiting" || a.status === "stuck";
          return (
            <li key={a.id} className={cn("flex min-w-0 flex-col gap-3 rounded-card border-2 bg-surface p-4 transition-colors", needs ? "border-primary" : "border-line")}>
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-[12px] font-display text-lg font-extrabold", { working: "bg-accent text-on-accent", waiting: "bg-primary text-on-primary", stuck: "bg-danger text-on-danger", done: "bg-success text-on-success" }[a.status])}>{a.status === "done" ? <Icon of="tick" className="size-5" /> : a.name.slice(0, 1)}</span>
                <span className="flex min-w-0 flex-1 flex-col"><strong className="truncate font-display font-extrabold">{a.name}</strong><span className="text-sm text-fg-muted">{a.job}</span></span>
              </div>
              {a.note ? <p className="m-0 rounded-[12px] bg-sunken px-3 py-2 text-sm">{a.note}</p> : null}
              {a.status === "working" && a.progress !== undefined ? <div role="progressbar" aria-label={a.name} aria-valuenow={Math.round(a.progress)} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${clamp(a.progress, 0, 100)}%` }} /></div> : null}
              <div className="mt-auto flex items-center justify-between gap-2"><span className="text-sm font-semibold min-w-0 wrap-anywhere">{l[a.status]}</span>{onOpen ? <Button size="sm" variant={needs ? "solid" : "paper"} aria-label={`${needs ? l.answer : l.open}: ${a.name}`} onClick={() => onOpen(a.id)}>{needs ? l.answer : l.open}</Button> : null}</div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/* ---- PictureMaker ------------------------------------------------------------ */

const makerWords = { making: (n: number) => `Making it, ${n}%`, ready: (n: number) => (n === 1 ? "Your picture is ready" : `${n} pictures are ready. Pick one.`), again: "Try again", stop: "Stop", picture: (n: number) => `Picture ${n}` };
// the same order on the server and in the browser, and different for every picture
const scatter = (cell: number, seed: number) => ((Math.imul(cell + 1, 2654435761) ^ Math.imul(seed + 7, 1597334677)) >>> 0) % 97 / 97;
const paints = ["bg-primary", "bg-accent", "bg-success", "bg-sunken"];

export interface PictureMakerProps extends Omit<ComponentProps<"section">, "onSelect"> {
  /** What was asked for. */
  prompt: ReactNode;
  /** 0 to 100. At 100 the pictures can be picked. */
  progress: number;
  /** One to four. They can arrive before it's done: they show through as it goes. */
  pictures: { id: string; picture: ReactNode; label?: string }[];
  /** How many to leave room for. */
  count?: number;
  value?: string;
  onPick?: (id: string) => void;
  onAgain?: () => void;
  onStop?: () => void;
  /** Width over height. */
  ratio?: number;
  labels?: Partial<typeof makerWords>;
}

/** PictureMaker — pictures being made: they come through a patchwork, square by square, and then you pick one. */
export const PictureMaker = ({ prompt, progress, pictures, count = pictures.length || 1, value, onPick, onAgain, onStop, ratio = 1, labels, className, ...props }: PictureMakerProps) => {
  const l = { ...makerWords, ...labels }, done = progress >= 100, across = 10, down = Math.max(2, Math.round(across / ratio));
  return (
    <section data-slot="picture-maker" aria-busy={!done || undefined} className={cn(panel, "flex w-full max-w-lg flex-col gap-4 p-4", className)} {...props}>
      <p className="m-0 font-semibold">{prompt}</p>
      <div className={cn("grid gap-3", count > 1 && "grid-cols-2")}>
        {Array.from({ length: count }, (_, n) => {
          const p = pictures[n], name = p?.label ?? l.picture(n + 1), shown = clamp((progress - 8) / 90);
          const inner = (
            <>
              {p ? <span className="block size-full [&>*]:block [&>*]:size-full [&>*]:object-cover">{p.picture}</span> : null}
              <span aria-hidden="true" className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${across}, 1fr)` }}>
                {Array.from({ length: across * down }, (_, c) => <span key={c} className={cn("-m-px transition-opacity duration-500 motion-reduce:transition-none", paints[Math.floor(scatter(c, n + 40) * 4)])} style={{ opacity: p && (done || scatter(c, n) < shown) ? 0 : 1 }} />)}
              </span>
            </>
          );
          const frame = "relative block w-full overflow-hidden rounded-[14px] bg-sunken";
          return p && done && onPick ? (
            <button key={n} type="button" aria-pressed={value === p.id} aria-label={name} onClick={() => onPick(p.id)} style={{ aspectRatio: ratio }} className={cn(frame, "cursor-pointer border-[3px] border-transparent transition-[border-color,opacity] hover:border-line aria-pressed:border-primary", value && value !== p.id && "opacity-60", focusRing)}>
              {inner}{value === p.id ? <span aria-hidden="true" className="absolute end-2 top-2 grid size-7 place-items-center rounded-full bg-primary text-on-primary"><Icon of="tick" className="size-4" /></span> : null}
            </button>
          ) : <div key={n} style={{ aspectRatio: ratio }} className={cn(frame, "border-[3px] border-transparent")} aria-hidden={!done || undefined}>{inner}</div>;
        })}
      </div>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-fg-muted tabular-nums min-w-0 wrap-anywhere">{done ? l.ready(pictures.length) : l.making(Math.round(progress))}</span>
        <span role="status" className="sr-only">{done ? l.ready(pictures.length) : ""}</span>
        {done ? onAgain ? <Button size="sm" variant="paper" onClick={onAgain}><Icon of="again" />{l.again}</Button> : null : onStop ? <Button size="sm" variant="paper" onClick={onStop}>{l.stop}</Button> : null}
      </div>
    </section>
  );
};

/* ---- SourceList -------------------------------------------------------------- */

export interface AnswerSource { id: string; title: string; /** Where it's from, like "nature.com". */ site: string; href?: string; /** The line that was used. */ quote?: string }

export interface SourceListProps extends Omit<ComponentProps<"details">, "children"> {
  sources: AnswerSource[];
  /** On the closed strip. */
  label?: (count: number) => string;
  newTab?: string;
}

const discs = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-fg text-canvas"];

/** SourceList — where an answer came from: a small stack that opens into the full list, with the lines that were used. */
export const SourceList = ({ sources, label = (n) => (n === 1 ? "1 source" : `${n} sources`), newTab = "(opens in a new tab)", className, ...props }: SourceListProps) => (
  <details data-slot="source-list" className={cn("group w-full max-w-lg text-fg", className)} {...props}>
    <summary className={cn("inline-flex cursor-pointer list-none items-center gap-2.5 rounded-[min(var(--yay-radius-pill),1rem)] border-2 border-line bg-surface py-1 pe-3 ps-1.5 text-sm font-semibold transition-colors hover:bg-sunken [&::-webkit-details-marker]:hidden", focusRing)}>
      <span aria-hidden="true" className="flex -space-x-2 rtl:space-x-reverse">{sources.slice(0, 4).map((s, i) => <span key={s.id} className={cn("grid size-7 place-items-center rounded-full border-2 border-surface text-xs font-extrabold uppercase", discs[i % 4])}>{s.site.slice(0, 1)}</span>)}</span>
      {label(sources.length)}
      <Icon of="on" className="size-4 rotate-90 transition-transform group-open:-rotate-90" />
    </summary>
    <ol className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
      {sources.map((s, i) => (
        <li key={s.id} className="flex gap-3 rounded-[14px] border-2 border-line bg-surface p-3">
          <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-extrabold tabular-nums", discs[i % 4])}>{i + 1}</span>
          <span className="flex min-w-0 flex-col gap-0.5">
            {s.href ? <a href={s.href} target="_blank" rel="noopener noreferrer" className={cn("rounded-[4px] font-semibold underline decoration-line decoration-2 underline-offset-4 transition-colors hover:decoration-primary", focusRing)}>{s.title}<span className="sr-only"> {newTab}</span></a> : <span className="font-semibold">{s.title}</span>}
            <span className="text-xs text-fg-muted">{s.site}</span>
            {s.quote ? <q className="mt-1 text-sm leading-relaxed text-fg-muted">{s.quote}</q> : null}
          </span>
        </li>
      ))}
    </ol>
  </details>
);

/* ---- AnswerActions ----------------------------------------------------------- */

const answerWords = { copy: "Copy", copied: "Copied", good: "Good answer", bad: "Bad answer", again: "Write it again", previous: "Previous version", next: "Next version", version: (n: number, all: number) => `${n} of ${all}`, why: "What was wrong with it?", thanks: "Thanks, noted.", reasons: ["Not true", "Didn't answer it", "Too long", "Wrong tone"] };

export interface AnswerActionsProps extends Omit<ComponentProps<"div">, "children"> {
  /** What Copy puts on the clipboard. */
  text: string;
  /** "good", or "bad" with the reason once one is picked. */
  onVote?: (vote: "good" | "bad" | null, reason?: string) => void;
  onAgain?: () => void;
  /** Which version is showing, from 1. */
  version?: number;
  versions?: number;
  onVersionChange?: (version: number) => void;
  labels?: Partial<typeof answerWords>;
}

/** AnswerActions — the row under an answer: copy it, rate it, ask again, and step back through the versions. */
export const AnswerActions = ({ text, onVote, onAgain, version = 1, versions = 1, onVersionChange, labels, className, ...props }: AnswerActionsProps) => {
  const l = { ...answerWords, ...labels };
  const [vote, setVote] = useState<"good" | "bad" | null>(null), [reason, setReason] = useState(""), [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 1600); return () => clearTimeout(id); }, [copied]);
  const cast = (v: "good" | "bad") => { const next = vote === v ? null : v; setVote(next); setReason(""); onVote?.(next); };
  return (
    <div data-slot="answer-actions" className={cn("flex flex-col gap-2 text-fg", className)} {...props}>
      <div className="flex flex-wrap items-center gap-1">
        <button type="button" aria-label={l.copy} className={quiet} onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch { /* the browser said no */ } }}><Icon of={copied ? "tick" : "copy"} /></button>
        {onVote ? <><button type="button" aria-label={l.good} aria-pressed={vote === "good"} className={quiet} onClick={() => cast("good")}><Icon of="up" /></button><button type="button" aria-label={l.bad} aria-pressed={vote === "bad"} className={quiet} onClick={() => cast("bad")}><Icon of="up" className="rotate-180" /></button></> : null}
        {onAgain ? <button type="button" aria-label={l.again} className={quiet} onClick={onAgain}><Icon of="again" /></button> : null}
        {versions > 1 ? (
          <span className="ms-1 flex items-center text-sm font-semibold tabular-nums min-w-0 wrap-anywhere">
            <button type="button" aria-label={l.previous} disabled={version <= 1} className={quiet} onClick={() => onVersionChange?.(version - 1)}><Icon of="back" className="rtl:rotate-180" /></button>
            {l.version(version, versions)}
            <button type="button" aria-label={l.next} disabled={version >= versions} className={quiet} onClick={() => onVersionChange?.(version + 1)}><Icon of="on" className="rtl:rotate-180" /></button>
          </span>
        ) : null}
        <span role="status" className="text-sm text-fg-muted">{copied ? l.copied : reason ? l.thanks : ""}</span>
      </div>
      {vote === "bad" && !reason ? (
        <div role="group" aria-label={l.why} className="flex animate-yay-fade-in flex-wrap items-center gap-2 motion-reduce:animate-none"><span aria-hidden="true" className="text-sm text-fg-muted">{l.why}</span>{l.reasons.map((r) => <button key={r} type="button" onClick={() => { setReason(r); onVote?.("bad", r); }} className={cn("rounded-[min(var(--yay-radius-pill),1rem)] border-2 border-line bg-surface px-3 py-1 text-sm font-semibold transition-colors hover:bg-sunken", focusRing)}>{r}</button>)}</div>
      ) : null}
    </div>
  );
};

/* ---- PromptBlanks ------------------------------------------------------------ */

export interface PromptBlank { label: string; /** Choices. Leave them out for free text. */ options?: string[]; placeholder?: string; defaultValue?: string }

export interface PromptBlanksProps extends Omit<ComponentProps<"form">, "onSubmit" | "children"> {
  /** The sentence, with a {name} for every blank. */
  template: string;
  blanks: Record<string, PromptBlank>;
  /** Gets the finished sentence and the values. */
  onSubmit: (prompt: string, values: Record<string, string>) => void;
  submitLabel?: ReactNode;
  busy?: boolean;
}

/** PromptBlanks — a good prompt with holes in it. People fill in the blanks instead of facing an empty box. */
export const PromptBlanks = ({ template, blanks, onSubmit, submitLabel = "Write it", busy = false, className, ...props }: PromptBlanksProps) => {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(blanks).map(([k, b]) => [k, b.defaultValue ?? b.options?.[0] ?? ""])));
  const form = useRef<HTMLFormElement>(null), parts = template.split(/\{(\w+)\}/), names = parts.filter((_, i) => i % 2);
  const slot = "mx-0.5 max-w-full rounded-[8px] border-0 border-b-[3px] border-primary bg-sunken px-2 py-0.5 leading-normal font-semibold text-fg outline-none transition-colors placeholder:font-medium placeholder:text-fg-muted focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";
  return (
    <form
      ref={form} data-slot="prompt-blanks" className={cn(panel, "flex w-full max-w-lg flex-col gap-5 p-5", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        const empty = names.find((n) => !values[n]?.trim());
        if (empty) return form.current?.querySelector<HTMLElement>(`[data-blank="${empty}"]`)?.focus();
        onSubmit(parts.map((p, i) => (i % 2 ? values[p]!.trim() : p)).join(""), values);
      }}
      {...props}
    >
      <p className="m-0 text-lg leading-[2.4]">
        {parts.map((p, i) => {
          const b = blanks[p], value = values[p] ?? "";
          if (!(i % 2) || !b) return <span key={i}>{i ? p.replace(/^[.,;:!?)]+/, "") : p}</span>;
          // a comma or full stop stays with the blank in front of it
          const after = /^[.,;:!?)]*/.exec(parts[i + 1] ?? "")?.[0];
          const set = (v: string) => setValues((old) => ({ ...old, [p]: v })), wide = { width: `calc(${Math.max(4, (value || b.placeholder || b.label).length)} * 0.92ch + 1.6rem)` };
          return <span key={i} className="inline-flex max-w-full items-baseline whitespace-nowrap">{b.options
            ? <select data-blank={p} aria-label={b.label} value={value} onChange={(e) => set(e.target.value)} className={cn(slot, "cursor-pointer appearance-none text-center")} style={wide}>{b.options.map((o) => <option key={o}>{o}</option>)}</select>
            : <input data-blank={p} aria-label={b.label} aria-required="true" value={value} placeholder={b.placeholder ?? b.label} onChange={(e) => set(e.target.value)} className={slot} style={wide} />}{after}</span>;
        })}
      </p>
      <Button type="submit" className="self-start" aria-disabled={busy || undefined} aria-busy={busy || undefined}>{submitLabel}</Button>
    </form>
  );
};

/* ---- AssistantDock ----------------------------------------------------------- */

export interface AssistantDockProps extends Omit<ComponentProps<"div">, "title"> {
  /** The assistant's name, on the button and the panel. */
  name: string;
  /** Under the name. */
  note?: ReactNode;
  /** Your mark. A small orb if you leave it out. */
  mark?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** New messages while it's closed. */
  unread?: number;
  /** Pinned to the window's corner, or to the corner of the box around it. */
  position?: "fixed" | "absolute";
  /** Under the messages: usually a PromptInput. */
  footer?: ReactNode;
  labels?: { open?: (name: string) => string; close?: string; unread?: (n: number) => string };
}

/** AssistantDock — help that waits in the corner. The page stays usable while it's open, and Escape puts it away. */
export const AssistantDock = ({ name, note, mark, open, defaultOpen = false, onOpenChange, unread = 0, position = "fixed", footer, labels, className, children, ...props }: AssistantDockProps) => {
  const [own, setOwn] = useState(defaultOpen), id = useId(), button = useRef<HTMLButtonElement>(null), log = useRef<HTMLDivElement>(null), atEnd = useRef(true);
  const isOpen = open ?? own, set = (next: boolean) => { setOwn(next); onOpenChange?.(next); };
  // new messages come into view, unless someone scrolled up to read
  useEffect(() => { const el = log.current; if (el && atEnd.current) el.scrollTop = el.scrollHeight; }, [children, isOpen]);
  const close = () => { atEnd.current = true; set(false); button.current?.focus(); };
  const face = mark ?? <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full">{layers.map((l) => <path key={l.r} d={scallop(l.r, l.waves, 0.09, 0)} className={l.className} />)}</svg>;
  return (
    <div data-slot="assistant-dock" className={cn(position, "bottom-4 end-4 z-40 flex max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] flex-col items-end gap-3 text-fg", className)} onKeyDown={(e) => { if (e.key === "Escape" && isOpen && !e.defaultPrevented) { e.stopPropagation(); close(); } }} {...props}>
      {isOpen ? (
        <div id={id} role="dialog" aria-label={name} className={cn(panel, "flex min-h-0 w-90 max-w-full flex-1 animate-yay-fade-in flex-col overflow-hidden motion-reduce:animate-none")}>
          <header className="flex items-center gap-3 border-b-2 border-line p-3"><span aria-hidden="true" className="size-9 shrink-0">{face}</span><span className="flex min-w-0 flex-1 flex-col"><strong className="truncate font-display font-extrabold leading-tight">{name}</strong>{note ? <span className="truncate text-xs text-fg-muted">{note}</span> : null}</span><button type="button" aria-label={labels?.close ?? "Close"} className={quiet} onClick={close}><Icon of="cross" /></button></header>
          <div ref={log} tabIndex={0} role="group" aria-label={name} onScroll={(e) => { const el = e.currentTarget; atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }} className={cn("min-h-0 flex-1 overflow-y-auto p-4", focusRing, "focus-visible:-outline-offset-4")}>{children}</div>
          {footer ? <div className="border-t-2 border-line p-3">{footer}</div> : null}
        </div>
      ) : null}
      <button ref={button} type="button" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} aria-label={[labels?.open?.(name) ?? name, unread && !isOpen ? (labels?.unread?.(unread) ?? `${unread} new`) : ""].filter(Boolean).join(", ")} onClick={() => set(!isOpen)} className={cn("relative size-14 shrink-0 rounded-full border-(length:--yay-edge-width) border-edge bg-surface p-1.5 shadow-sticker transition-[background-color,box-shadow] hover:bg-sunken hover:shadow-sticker-lift", focusRing)}>
        <span aria-hidden="true" className="block size-full">{face}</span>
        {unread && !isOpen ? <span aria-hidden="true" className="absolute -end-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full border-2 border-surface bg-danger px-1 text-xs font-bold text-on-danger tabular-nums">{unread}</span> : null}
      </button>
    </div>
  );
};

/* ---- SureText ---------------------------------------------------------------- */

export interface SurePart { text: string; /** How sure the model is, 0 to 1. Leave it out for plain text. */ sure?: number; /** Why, or what to check. */ note?: string }

const sureWords = { unsure: "Fairly sure", guess: "A guess", hint: "Press a marked part to see why." };

export interface SureTextProps extends Omit<ComponentProps<"div">, "children"> {
  parts: SurePart[];
  /** Below the first it's marked as fairly sure, below the second as a guess. */
  levels?: [number, number];
  labels?: Partial<typeof sureWords>;
}

/** SureText — an answer that owns up: the shaky parts are marked, and say why when you press them. */
export const SureText = ({ parts, levels = [0.8, 0.5], labels, className, ...props }: SureTextProps) => {
  const l = { ...sureWords, ...labels }, [open, setOpen] = useState<number | null>(null), picked = open === null ? undefined : parts[open];
  const kind = (s?: number) => (s === undefined || s >= levels[0] ? null : s < levels[1] ? "guess" : "unsure");
  const marks = { unsure: "decoration-dotted decoration-[3px] decoration-fg-muted", guess: "decoration-wavy decoration-2 decoration-danger" };
  return (
    <div data-slot="sure-text" className={cn("flex w-full max-w-prose flex-col gap-3 text-fg", className)} {...props}>
      <p className="m-0 text-pretty leading-loose">
        {parts.map((p, i) => {
          const k = kind(p.sure);
          // a real <button> can't wrap in the middle of a sentence
          return k ? <span key={i} role="button" tabIndex={0} aria-expanded={open === i} aria-label={`${p.text.trim()} (${l[k]})`} onClick={() => setOpen(open === i ? null : i)} onKeyDown={(e) => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); setOpen(open === i ? null : i); }} className={cn("cursor-pointer box-decoration-clone rounded-[4px] text-start underline underline-offset-[5px] transition-colors hover:bg-sunken aria-expanded:bg-sunken", marks[k], focusRing, "focus-visible:outline-offset-1")}>{p.text}</span> : <span key={i}>{p.text}</span>;
        })}
      </p>
      <p role="status" className="m-0 min-h-11 rounded-[12px] bg-sunken px-3.5 py-2.5 text-sm">{picked ? <><strong>{l[kind(picked.sure)!]}.</strong> {picked.note ?? `${Math.round((picked.sure ?? 0) * 100)}%`}</> : <span className="text-fg-muted min-w-0 wrap-anywhere">{l.hint}</span>}</p>
    </div>
  );
};

/* ---- MemoryList -------------------------------------------------------------- */

export interface MemoryItem { id: string; text: string; /** Where it came from, like "From a chat on Monday". */ from?: ReactNode }

const memoryWords = { on: "Remember new things", edit: "Change", forget: "Forget", save: "Save", cancel: "Cancel", forgotten: (text: string) => `Forgot “${text}”`, undo: "Undo", empty: "Nothing remembered yet.", field: "What to remember" };

export interface MemoryListProps extends Omit<ComponentProps<"section">, "title" | "onChange"> {
  title?: ReactNode;
  items: MemoryItem[];
  onItemsChange: (items: MemoryItem[]) => void;
  /** Whether it may remember new things. Leave it out to hide the switch. */
  remembering?: boolean;
  onRememberingChange?: (on: boolean) => void;
  labels?: Partial<typeof memoryWords>;
}

/** MemoryList — what an assistant remembers about someone, for them to correct, forget or switch off. */
export const MemoryList = ({ title = "What I remember", items, onItemsChange, remembering, onRememberingChange, labels, className, ...props }: MemoryListProps) => {
  const l = { ...memoryWords, ...labels }, id = useId(), root = useRef<HTMLElement>(null);
  const [editing, setEditing] = useState(""), [text, setText] = useState(""), [gone, setGone] = useState<{ item: MemoryItem; at: number } | null>(null);
  // the button that was pressed is gone after an edit, so the focus goes to where it will be
  const settle = (key: string) => { setEditing(""); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-edit="${CSS.escape(key)}"]`)?.focus()); };
  return (
    <section ref={root} aria-labelledby={id} data-slot="memory-list" className={cn(panel, "flex w-full max-w-lg flex-col gap-3 p-5", className)} {...props}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 id={id} className="m-0 font-display text-lg font-extrabold">{title}</h3>
        {remembering === undefined ? null : <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold min-w-0 wrap-anywhere">{l.on}<Switch checked={remembering} onCheckedChange={onRememberingChange} /></label>}
      </header>
      {items.length ? (
        <ul className="m-0 flex list-none flex-col divide-y-2 divide-line p-0">
          {items.map((m, i) => (
            <li key={m.id} className="py-3 first:pt-0 last:pb-0">
              {editing === m.id ? (
                <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onItemsChange(items.map((x) => (x.id === m.id ? { ...x, text: text.trim() } : x))); settle(m.id); }} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); settle(m.id); } }}>
                  <input ref={focusIt} aria-label={l.field} value={text} onChange={(e) => setText(e.target.value)} className={cn("h-11 w-full rounded-sticker border-2 border-line bg-surface px-3", focusRing, "focus-visible:outline-offset-2")} />
                  <span className="flex gap-2"><Button type="submit" size="sm">{l.save}</Button><Button size="sm" variant="ghost" onClick={() => settle(m.id)}>{l.cancel}</Button></span>
                </form>
              ) : (
                <div className="flex items-start gap-2">
                  <span className="flex min-w-0 flex-1 flex-col"><span>{m.text}</span>{m.from ? <span className="text-xs text-fg-muted">{m.from}</span> : null}</span>
                  <button type="button" data-edit={m.id} aria-label={`${l.edit}: ${m.text}`} className={quiet} onClick={() => { setText(m.text); setEditing(m.id); }}><Icon of="pen" /></button>
                  <button type="button" aria-label={`${l.forget}: ${m.text}`} className={quiet} onClick={() => { setGone({ item: m, at: i }); onItemsChange(items.filter((x) => x.id !== m.id)); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-undo]")?.focus()); }}><Icon of="bin" /></button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : <p className="m-0 text-fg-muted">{l.empty}</p>}
      <div className={cn("flex items-center justify-between gap-3 rounded-[12px]", gone && "bg-sunken py-1.5 pe-1.5 ps-3.5 text-sm")}>
        <span role="status" className="min-w-0 truncate">{gone ? l.forgotten(gone.item.text) : ""}</span>
        {gone ? <Button data-undo="" size="sm" variant="ghost" onClick={() => { const back = [...items]; back.splice(gone.at, 0, gone.item); onItemsChange(back); setGone(null); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-edit="${CSS.escape(gone.item.id)}"]`)?.focus()); }}>{l.undo}</Button> : null}
      </div>
    </section>
  );
};

/* ---- TonePad ----------------------------------------------------------------- */

export interface Tone { /** 0 relaxed, 1 formal. */ formal: number; /** 0 short, 1 long. */ long: number }

const toneWords = { formal: "How formal", long: "How long", relaxed: "Relaxed", formalEnd: "Formal", short: "Short", longEnd: "Detailed", middle: "Balanced", and: (a: string, b: string) => (a === b ? a : `${a}, ${b.toLowerCase()}`) };

export interface TonePadProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  value?: Tone;
  defaultValue?: Tone;
  onValueChange?: (tone: Tone) => void;
  labels?: Partial<typeof toneWords>;
}

/** TonePad — one dot for the tone of a rewrite: left to right is how formal, bottom to top is how long. */
export const TonePad = ({ value, defaultValue = { formal: 0.3, long: 0.4 }, onValueChange, labels, className, ...props }: TonePadProps) => {
  const l = { ...toneWords, ...labels }, [own, setOwn] = useState(defaultValue), tone = value ?? own, held = useRef(false);
  const set = (next: Tone) => { const t = { formal: clamp(next.formal), long: clamp(next.long) }; setOwn(t); onValueChange?.(t); };
  const at = (e: ReactPointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); set({ formal: (e.clientX - r.left) / (r.width || 1), long: 1 - (e.clientY - r.top) / (r.height || 1) }); };
  const word = (v: number, low: string, high: string) => (v < 0.34 ? low : v > 0.66 ? high : l.middle);
  const a = word(tone.formal, l.relaxed, l.formalEnd), b = word(tone.long, l.short, l.longEnd);
  const axis = (key: keyof Tone, label: string, text: string) => <input key={key} type="range" min={0} max={100} step={5} value={Math.round(tone[key] * 100)} aria-label={label} aria-valuetext={text} aria-orientation={key === "long" ? "vertical" : undefined} onChange={(e) => set({ ...tone, [key]: Number(e.target.value) / 100 })} className="sr-only" />;
  return (
    <div dir="ltr" data-slot="tone-pad" className={cn("flex w-full max-w-64 flex-col items-center gap-2 text-fg", className)} {...props}>
      <span aria-hidden="true" className="text-xs font-semibold text-fg-muted">{l.longEnd}</span>
      <div
        className="group relative aspect-square w-full cursor-crosshair touch-none rounded-card border-2 border-line bg-surface bg-[radial-gradient(circle,var(--color-line)_2px,transparent_2.5px)] bg-[size:12.5%_12.5%] has-focus-visible:outline-3 has-focus-visible:outline-dashed has-focus-visible:outline-offset-4 has-focus-visible:outline-focus"
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); held.current = true; at(e); }}
        onPointerMove={(e) => { if (held.current) at(e); }}
        onPointerUp={() => { held.current = false; }}
        onPointerCancel={() => { held.current = false; }}
      >
        <span aria-hidden="true" className="absolute inset-x-0 h-0.5 bg-primary/35" style={{ top: `${(1 - tone.long) * 100}%` }} /><span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-primary/35" style={{ left: `${tone.formal * 100}%` }} />
        <span aria-hidden="true" className="absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-edge bg-primary shadow-sticker" style={{ left: `${tone.formal * 100}%`, top: `${(1 - tone.long) * 100}%` } as CSSProperties} />
        {axis("formal", l.formal, a)}{axis("long", l.long, b)}
      </div>
      <span aria-hidden="true" className="grid w-full grid-cols-3 text-center text-xs font-semibold text-fg-muted"><span className="text-start">{l.relaxed}</span><span>{l.short}</span><span className="text-end">{l.formalEnd}</span></span>
      <strong className="font-display font-extrabold min-w-0 wrap-anywhere">{l.and(a, b)}</strong>
    </div>
  );
};
