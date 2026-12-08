/**
 * The agents and their canned replies. Replace reply() with calls to your
 * model — one system prompt per agent — and stream the text back.
 */
import type { AvatarTone } from "@yaykit/ui";

export type Agent = { id: string; name: string; role: string; emoji: string; tone: AvatarTone };

export const agents: Agent[] = [
  { id: "researcher", name: "Scout", role: "Researcher", emoji: "🔎", tone: "sky" },
  { id: "designer", name: "Pixel", role: "Designer", emoji: "🎨", tone: "berry" },
  { id: "writer", name: "Quill", role: "Copywriter", emoji: "✍️", tone: "sunny" },
  { id: "critic", name: "Judge", role: "Critic", emoji: "🧐", tone: "mint" },
];

export const mentioned = (text: string): Agent[] => {
  const t = text.toLowerCase();
  const hits = agents.filter((a) => t.includes(`@${a.name.toLowerCase()}`));
  return hits;
};

export const reply = (agent: Agent, prompt: string, others: string[]): string => {
  const topic = prompt.replace(/@\w+/g, "").trim() || "this";
  switch (agent.id) {
    case "researcher":
      return `I looked into “${topic}”. Three things stand out: people buy stickers as small gifts, holo finishes sell 2× better in winter, and bundles of 5 beat singles.`;
    case "designer":
      return `For “${topic}” I'd go bold: a chunky die-cut shape, one bright colour and a thick white edge. I can sketch three directions.${others.includes("researcher") ? " Leaning on Scout's point about holo for one of them." : ""}`;
    case "writer":
      return `Headline idea: “Small sticker, big yay.” Short, friendly, easy to say out loud. A subline could explain “${topic}” in one breath.`;
    default:
      return `Pushback: we should test “${topic}” with five real customers before we build anything.${others.length ? " The ideas above are good, but they're guesses until then." : ""}`;
  }
};

export const openers: Record<string, string> = {
  team: "Ask the whole team, or @mention someone (try @Pixel).",
  researcher: "Ask Scout to dig into a market, a trend or a competitor.",
  designer: "Ask Pixel for visual directions.",
  writer: "Ask Quill for names, headlines and copy.",
  critic: "Ask Judge to poke holes in a plan.",
};
