"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AnswerDemo, BlanksDemo, CrewDemo, DictationDemo, MemoryDemo, OrbDemo, PictureDemo, PlanDemo, SourcesDemo, SureDemo, ToneDemo } from "@/lib/docs-ai-studio";
import { BlurIn } from "./blur-in";
import { NewLabel } from "./new-label";

interface Piece { slug: string; name: string; demo: ReactNode; wide?: boolean }

const moments: { id: string; title: string; lead: string; pieces: Piece[]; more: [string, string][] }[] = [
  { id: "ask", title: "Asking", lead: "An empty box is hard to start with. These help people say what they want.", pieces: [{ slug: "prompt-blanks", name: "Prompt Blanks", demo: <BlanksDemo /> }, { slug: "dictation-bar", name: "Dictation Bar", demo: <DictationDemo /> }, { slug: "tone-pad", name: "Tone Pad", wide: true, demo: <ToneDemo /> }], more: [["prompt-input", "Prompt Input"], ["suggestion-chips", "Suggestion Chips"], ["model-picker", "Model Picker"]] },
  { id: "wait", title: "While it works", lead: "Show what's going on, so nobody wonders if it's stuck.", pieces: [{ slug: "voice-orb", name: "Voice Orb", demo: <OrbDemo /> }, { slug: "picture-maker", name: "Picture Maker", demo: <PictureDemo /> }], more: [["streaming-text", "Streaming Text"], ["thinking-panel", "Thinking Panel"], ["trace", "Trace"], ["tool-call-card", "Tool Call Card"]] },
  { id: "answer", title: "The answer", lead: "Where it came from, how sure it is, and what to do with it.", pieces: [{ slug: "sure-text", name: "Sure Text", demo: <SureDemo /> }, { slug: "source-list", name: "Source List", demo: <SourcesDemo /> }, { slug: "answer-actions", name: "Answer Actions", wide: true, demo: <AnswerDemo /> }], more: [["inline-suggestion", "Inline Suggestion"], ["response-panel", "Response Panel"], ["source-passage", "Source Passage"]] },
  { id: "control", title: "Staying in charge", lead: "Agents act on someone's behalf. These keep that someone in the loop.", pieces: [{ slug: "agent-plan", name: "Agent Plan", demo: <PlanDemo /> }, { slug: "memory-list", name: "Memory List", demo: <MemoryDemo /> }, { slug: "agent-crew", name: "Agent Crew", wide: true, demo: <CrewDemo /> }], more: [["approval-card", "Approval Card"], ["token-meter", "Token Meter"], ["assistant-dock", "Assistant Dock"]] },
];

const link = "rounded-[6px] font-semibold underline decoration-line decoration-2 underline-offset-4 outline-none transition-colors hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus";

/** The AI primitives by the moment they're needed, all working on made-up data. */
export const AiGallery = () => (
  <div className="flex flex-col gap-20">
    {moments.map((m) => (
      <section key={m.id} aria-labelledby={m.id} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5"><h2 id={m.id} className="m-0 scroll-mt-24 font-display text-3xl font-extrabold tracking-[-0.03em]">{m.title}</h2><p className="m-0 max-w-2xl text-fg-muted">{m.lead}</p></div>
        <ul className="m-0 grid list-none gap-x-6 gap-y-8 p-0 lg:grid-cols-2">
          {m.pieces.map((p, i) => (
            <li key={p.slug} className={`min-w-0 ${p.wide ? "lg:col-span-2" : ""}`}>
              <BlurIn order={i % 2} className="flex h-full flex-col gap-3">
                <span className="flex items-center gap-2"><Link href={`/primitives/${p.slug}`} prefetch={false} className={link}>{p.name}</Link><NewLabel href={`/primitives/${p.slug}`} /></span>
                <div className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-card border-2 border-line bg-sunken/50 p-4 sm:p-7">{p.demo}</div>
              </BlurIn>
            </li>
          ))}
        </ul>
        <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-2 text-fg-muted">Also for this: {m.more.map(([slug, name]) => <span key={slug} className="inline-flex items-center gap-2"><Link href={`/primitives/${slug}`} prefetch={false} className={`${link} text-fg`}>{name}</Link><NewLabel href={`/primitives/${slug}`} /></span>)}</p>
      </section>
    ))}
  </div>
);
