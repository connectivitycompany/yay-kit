"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, Badge, Button, Card, Markdown, Message, NativeSelect, Tag, Textarea } from "@yaykit/ui";

type C = { who: string; initials: string; tone: "sky" | "berry"; text: string; mine?: boolean };

export default function TicketPanelBlock() {
  const [status, setStatus] = useState("doing");
  const [comments, setComments] = useState<C[]>([
    { who: "Mia Chen", initials: "MC", tone: "berry", text: "Can the postcode come before the city?", mine: true },
    { who: "Tom Weber", initials: "TW", tone: "sky", text: "Yes — swapped, and added autocomplete." },
  ]);
  const [draft, setDraft] = useState("");
  return (
    <Card className="w-full max-w-xl gap-5 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-bold text-fg-muted">STK-24</span>
        <Badge variant="tomato">high</Badge>
        <Tag size="sm">shop</Tag>
        <Tag size="sm">web</Tag>
      </div>
      <h3 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">New checkout address form</h3>
      <label className="flex max-w-56 flex-col gap-1.5 text-sm font-bold">
        Status
        <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="todo">To do</option>
          <option value="doing">In progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </NativeSelect>
      </label>
      <div className="rounded-[16px] bg-sunken p-4">
        <Markdown className="text-base">{"Use the kit's **Form layout** with autocomplete.\n\n- [x] Postcode first\n- [ ] Test on phones"}</Markdown>
      </div>
      <section aria-label="Comments" className="flex flex-col gap-3">
        {comments.map((c, i) => (
          <Message key={i} author={c.who} side={c.mine ? "end" : "start"} avatar={<Avatar size="sm"><AvatarFallback tone={c.tone}>{c.initials}</AvatarFallback></Avatar>}>
            {c.text}
          </Message>
        ))}
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            setComments((cs) => [...cs, { who: "Mia Chen", initials: "MC", tone: "berry", text: draft.trim(), mine: true }]);
            setDraft("");
          }}
        >
          <Textarea aria-label="Add a comment" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a comment…" />
          <Button type="submit" size="sm" className="self-end">Comment</Button>
        </form>
      </section>
    </Card>
  );
}
