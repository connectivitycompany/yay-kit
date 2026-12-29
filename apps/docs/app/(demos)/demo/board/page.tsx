"use client";

import { useMemo, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  HoverMembers,
  Kanban,
  Markdown,
  Message,
  NativeSelect,
  Tag,
  Textarea,
  Timeline,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  type KanbanColumn,
} from "@yaykit/ui";
import { initialColumns, members, priorityTone, type Ticket } from "./_lib/data";
import { PageHead } from "./_lib/shell";

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");

const Board = () => {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const find = (id: string | null) => {
    for (const c of columns) for (const card of c.cards) if (card.id === id) return { col: c, t: card as Ticket };
    return null;
  };
  const open = useMemo(() => find(openId), [openId, columns]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (id: string, patch: (t: Ticket) => Ticket) => {
    setColumns((cs) => cs.map((c) => ({ ...c, cards: c.cards.map((card) => (card.id === id ? patch(card as Ticket) : card)) })));
  };
  const move = (id: string, to: string) => {
    setColumns((cs) => {
      const card = cs.flatMap((c) => c.cards).find((x) => x.id === id);
      if (!card) return cs;
      const title = cs.find((c) => c.id === to)?.title ?? to;
      const moved = { ...(card as Ticket), activity: [{ text: `Moved to ${title}`, when: "just now" }, ...(card as Ticket).activity] };
      return cs.map((c) => ({ ...c, cards: c.id === to ? [...c.cards.filter((x) => x.id !== id), moved] : c.cards.filter((x) => x.id !== id) }));
    });
  };

  return (
    <>
      <PageHead title="Spring shop update" lead="Drag cards between columns, or focus a card's grip and use the arrow keys.">
        <HoverMembers label="People on this board" className="pt-7" members={Object.values(members).map((m) => ({ name: m.name, tone: m.tone }))} />
      </PageHead>

      <h2 className="sr-only">Board</h2>
      <Kanban
        label="Spring shop update"
        columns={columns}
        onColumnsChange={setColumns}
        className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
        renderCard={(c) => {
          const t = c as Ticket;
          const m = members[t.assignee]!;
          return (
            <div className="flex flex-col gap-2">
              <span className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-fg-muted">{t.key}</span>
                <Badge variant={priorityTone[t.priority]}>{t.priority}</Badge>
              </span>
              <button
                type="button"
                onClick={() => setOpenId(t.id)}
                className="rounded-[6px] text-start font-display font-extrabold leading-snug outline-none hover:underline focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus transition-colors"
              >
                {t.title}
              </button>
              <span className="flex items-center justify-between gap-2">
                <span className="flex flex-wrap gap-1">
                  {t.tags.map((g) => (
                    <Tag key={g} size="sm">{g}</Tag>
                  ))}
                </span>
                <Avatar size="sm" role="img" aria-label={m.name}><AvatarFallback tone={m.tone}>{initials(m.name)}</AvatarFallback></Avatar>
              </span>
              {t.comments.length ? <span className="text-xs text-fg-muted">💬 {t.comments.length}</span> : null}
            </div>
          );
        }}
      />

      <Drawer open={Boolean(open)} onOpenChange={(o) => !o && setOpenId(null)}>
        <DrawerContent side="right" className="w-[min(32rem,calc(100%-1.5rem))]">
          {open ? (
            <>
              <DrawerHeader>
                <span className="font-mono text-sm font-bold text-fg-muted">{open.t.key}</span>
                <DrawerTitle>{open.t.title}</DrawerTitle>
                <DrawerDescription>In {open.col.title} · {members[open.t.assignee]!.name}</DrawerDescription>
              </DrawerHeader>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Status
                  <NativeSelect value={open.col.id} onChange={(e) => move(open.t.id, e.target.value)}>
                    {columns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </NativeSelect>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Priority
                  <NativeSelect value={open.t.priority} onChange={(e) => update(open.t.id, (t) => ({ ...t, priority: e.target.value as Ticket["priority"] }))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </NativeSelect>
                </label>
              </div>

              <section aria-label="Description" className="rounded-[16px] bg-sunken p-4">
                <Markdown className="text-base">{open.t.description}</Markdown>
              </section>

              <section aria-label="Comments" className="flex flex-col gap-3">
                <h3 className="m-0 font-display text-lg font-extrabold">Comments</h3>
                {open.t.comments.length ? (
                  open.t.comments.map((c, i) => {
                    const m = members[c.who]!;
                    return (
                      <Message key={i} author={m.name} meta={c.when} avatar={<Avatar size="sm"><AvatarFallback tone={m.tone}>{initials(m.name)}</AvatarFallback></Avatar>} side={c.who === "mia" ? "end" : "start"} tone={c.who === "mia" ? "sunny" : "paper"}>
                        {c.text}
                      </Message>
                    );
                  })
                ) : (
                  <p className="m-0 text-sm text-fg-muted">No comments yet.</p>
                )}
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!draft.trim()) return;
                    update(open.t.id, (t) => ({ ...t, comments: [...t.comments, { who: "mia", text: draft.trim(), when: "just now" }], activity: [{ text: "Mia commented", when: "just now" }, ...t.activity] }));
                    setDraft("");
                  }}
                >
                  <Textarea aria-label="Add a comment" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a comment…" />
                  <Button type="submit" size="sm" className="self-end">Comment</Button>
                </form>
              </section>

              <section aria-label="Activity">
                <h3 className="m-0 mb-3 font-display text-lg font-extrabold">Activity</h3>
                <Timeline>
                  {open.t.activity.map((a, i) => (
                    <TimelineItem key={i} tone={i === 0 ? "sunny" : "paper"}>
                      <TimelineTitle>{a.text}</TimelineTitle>
                      <TimelineTime>{a.when}</TimelineTime>
                    </TimelineItem>
                  ))}
                </Timeline>
              </section>
            </>
          ) : null}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default Board;
