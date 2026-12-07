"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarStatus, Card, cn } from "@yaykit/ui";

const agents = [
  { id: "scout", name: "Scout", role: "Researcher", emoji: "🔎", tone: "sky" as const, status: "online" as const, last: "Holo sells 2× in winter." },
  { id: "pixel", name: "Pixel", role: "Designer", emoji: "🎨", tone: "berry" as const, status: "busy" as const, last: "Sketching three directions…" },
  { id: "quill", name: "Quill", role: "Copywriter", emoji: "✍️", tone: "sunny" as const, status: "online" as const, last: "“Small sticker, big yay.”" },
  { id: "judge", name: "Judge", role: "Critic", emoji: "🧐", tone: "mint" as const, status: "away" as const, last: "Test with five customers first." },
];

export default function AgentRosterBlock() {
  const [active, setActive] = useState("pixel");
  return (
    <Card className="w-full max-w-sm gap-2 p-3">
      <h3 className="m-0 px-2 pt-1 font-display text-lg font-extrabold">Your agents</h3>
      <nav aria-label="Agents" className="flex flex-col gap-1">
        {agents.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-current={active === a.id ? "page" : undefined}
            onClick={() => setActive(a.id)}
            className={cn(
              "group flex items-center gap-3 rounded-[14px] border-2 border-transparent px-3 py-2.5 text-start outline-none hover:bg-sunken",
              "aria-[current=page]:border-edge aria-[current=page]:bg-accent/30 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus",
            )}
          >
            <AvatarStatus status={a.status}>
              <Avatar><AvatarFallback tone={a.tone}>{a.emoji}</AvatarFallback></Avatar>
            </AvatarStatus>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{a.name} <span className="font-normal text-fg-muted group-aria-[current=page]:text-fg">· {a.role}</span></span>
              <span className="block truncate text-sm text-fg-muted group-aria-[current=page]:text-fg">{a.last}</span>
            </span>
          </button>
        ))}
      </nav>
    </Card>
  );
}
