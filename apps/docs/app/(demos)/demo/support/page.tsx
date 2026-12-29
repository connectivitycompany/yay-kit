"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  ClientOnly,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  Input,
  Message,
  NativeSelect,
  SegmentedControl,
  Skeleton,
  Tag,
  Textarea,
  Timestamp,
  cn,
  toast,
} from "@yaykit/ui";
import { customers, savedReplies, seedTickets, suggestReply, type Ticket, type TicketStatus } from "./_lib/data";

const channelIcon = { email: "✉", chat: "💬", instagram: "📷" } as const;
const priorityTone = { low: "paper", normal: "sunny", urgent: "tomato" } as const;
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");

const Helpdesk = () => {
  const [tickets, setTickets] = useState<Ticket[]>(seedTickets);
  const [filter, setFilter] = useState<TicketStatus>("open");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  // wide screens open the first ticket; phones start on the inbox
  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setOpenId("t1");
  }, []);
  const [draft, setDraft] = useState("");
  const [internal, setInternal] = useState(false);

  const list = useMemo(
    () => tickets.filter((t) => t.status === filter && (!query || `${t.subject} ${customers.find((c) => c.id === t.customerId)?.name}`.toLowerCase().includes(query.toLowerCase()))),
    [tickets, filter, query],
  );
  const t = tickets.find((x) => x.id === openId);
  const cust = t ? customers.find((c) => c.id === t.customerId)! : null;
  const suggestion = t && cust && t.status !== "solved" ? suggestReply(t, cust) : null;
  const count = (s: TicketStatus) => tickets.filter((x) => x.status === s).length;

  const patch = (p: Partial<Ticket>) => t && setTickets((all) => all.map((x) => (x.id === t.id ? { ...x, ...p } : x)));
  const send = () => {
    if (!t || !draft.trim()) return;
    patch({ messages: [...t.messages, { from: internal ? "note" : "agent", who: "Amy", text: draft.trim(), at: new Date().toISOString() }], status: internal ? t.status : "waiting" });
    toast.success(internal ? "Note added (only your team sees it)" : `Reply sent to ${cust!.name}`);
    setDraft("");
  };

  const inbox = (
    <section aria-label="Tickets" className={cn("flex min-h-0 flex-col gap-3 border-e-2 border-dashed border-line p-4", openId && "hidden lg:flex")}>
      <h1 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">Inbox</h1>
      <SegmentedControl
        aria-label="Show"
        size="sm"
        value={filter}
        onValueChange={(v) => setFilter(v as TicketStatus)}
        options={[{ value: "open", label: `Open ${count("open")}` }, { value: "waiting", label: `Waiting ${count("waiting")}` }, { value: "solved", label: `Solved ${count("solved")}` }]}
      />
      <Input type="search" aria-label="Search tickets" placeholder="Search tickets" value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="m-0 flex list-none flex-col gap-1 overflow-y-auto p-0">
        {list.map((x) => {
          const c = customers.find((y) => y.id === x.customerId)!;
          const last = x.messages.at(-1)!;
          return (
            <li key={x.id}>
              <button
                type="button"
                aria-current={openId === x.id ? "true" : undefined}
                onClick={() => {
                  setOpenId(x.id);
                  setTickets((all) => all.map((y) => (y.id === x.id ? { ...y, unread: false } : y)));
                }}
                className="flex w-full gap-3 rounded-[calc(14px*var(--yay-radius-scale,1))] px-3 py-3 text-start outline-none hover:bg-sunken aria-[current=true]:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors"
              >
                <Avatar size="sm"><AvatarFallback tone={c.tone}>{initials(c.name)}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn("truncate", x.unread ? "font-extrabold" : "font-semibold")}>{c.name}</span>
                    {x.unread ? <span className="size-2 shrink-0 rounded-full bg-primary"><span className="sr-only">unread</span></span> : null}
                    <span className="ms-auto shrink-0 text-xs text-fg-muted"><Timestamp date={last.at} /></span>
                  </span>
                  <span className="block truncate text-sm font-semibold">{x.subject}</span>
                  <span className="block truncate text-sm text-fg-muted"><span aria-hidden="true">{channelIcon[x.channel]} </span>{last.text}</span>
                </span>
              </button>
            </li>
          );
        })}
        {!list.length ? <li className="px-3 py-8 text-center text-sm text-fg-muted">Nothing here. 🎉</li> : null}
      </ul>
    </section>
  );

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)_18rem]">
      {inbox}

      {t && cust ? (
        <>
          <main aria-label={`Ticket: ${t.subject}`} className="flex min-h-0 min-w-0 flex-col">
            <header className="flex flex-wrap items-center gap-2 border-b-2 border-dashed border-line px-4 py-3">
              <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setOpenId(null)}>← Inbox</Button>
              <h2 className="order-last m-0 min-w-0 basis-full font-display text-lg font-extrabold sm:order-none sm:flex-1 sm:basis-auto sm:truncate">{t.subject}</h2>
              <Badge variant={priorityTone[t.priority]} className="ms-auto sm:ms-0">{t.priority}</Badge>
              <NativeSelect aria-label="Status" value={t.status} onChange={(e) => patch({ status: e.target.value as TicketStatus })} className="h-9 w-32">
                <option value="open">Open</option>
                <option value="waiting">Waiting</option>
                <option value="solved">Solved</option>
              </NativeSelect>
            </header>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4" role="log" aria-label="Conversation">
              {t.messages.map((m, i) =>
                m.from === "note" ? (
                  <p key={i} className="m-0 self-center rounded-[12px] border-2 border-dashed border-accent bg-accent/20 px-3 py-2 text-sm">
                    <strong>Internal note · {m.who}:</strong> {m.text}
                  </p>
                ) : (
                  <Message key={i} side={m.from === "agent" ? "end" : "start"} author={m.who} meta={<Timestamp date={m.at} />} avatar={<Avatar size="sm"><AvatarFallback tone={m.from === "agent" ? "tomato" : cust.tone}>{initials(m.who)}</AvatarFallback></Avatar>}>
                    {m.text}
                  </Message>
                ),
              )}
            </div>

            {suggestion ? (
              <div className="mx-4 mb-3 flex flex-col gap-2 rounded-[calc(16px*var(--yay-radius-scale,1))] border-2 border-dashed border-line bg-sunken/60 p-3">
                <p className="m-0 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">✦ Suggested reply</p>
                <p className="m-0 text-sm">{suggestion.text}</p>
                <p className="m-0 text-xs text-fg-muted">Why: {suggestion.why}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="paper" onClick={() => setDraft(suggestion.text)}>Use this reply</Button>
                </div>
              </div>
            ) : null}

            <form
              className="flex flex-col gap-2 border-t-2 border-dashed border-line p-4"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl aria-label="Write a" size="sm" value={internal ? "note" : "reply"} onValueChange={(v) => setInternal(v === "note")} options={[{ value: "reply", label: "Reply" }, { value: "note", label: "Internal note" }]} />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button type="button" size="sm" variant="ghost">Saved replies ▾</Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuLabel>Insert a saved reply</DropdownMenuLabel>
                    {savedReplies.map((r) => <DropdownMenuItem key={r.id} onSelect={() => setDraft((d) => (d ? `${d}\n\n${r.text}` : r.text))}>{r.title}</DropdownMenuItem>)}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <Textarea
                aria-label={internal ? "Internal note" : `Reply to ${cust.name}`}
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder={internal ? "Only your team sees this" : "Write a reply… (⌘/Ctrl + Enter to send)"}
                className={internal ? "border-accent bg-accent/10" : undefined}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => { patch({ status: "solved" }); toast.success("Marked as solved"); }}>Solve</Button>
                <Button type="submit" disabled={!draft.trim()}>{internal ? "Add note" : "Send reply"}</Button>
              </div>
            </form>
          </main>

          <aside aria-label="Customer" className="hidden flex-col gap-5 border-s-2 border-dashed border-line p-4 xl:flex">
            <div className="flex items-center gap-3">
              <Avatar size="lg"><AvatarFallback tone={cust.tone}>{initials(cust.name)}</AvatarFallback></Avatar>
              <div className="min-w-0">
                <p className="m-0 truncate font-display text-lg font-extrabold">{cust.name}</p>
                <p className="m-0 truncate text-sm text-fg-muted">{cust.email}</p>
              </div>
            </div>
            <dl className="m-0 grid grid-cols-2 gap-2 text-sm">
              <dt className="text-fg-muted">Plan</dt><dd className="m-0 font-semibold">{cust.plan}</dd>
              <dt className="text-fg-muted">Customer since</dt><dd className="m-0 font-semibold">{cust.since}</dd>
              <dt className="text-fg-muted">Channel</dt><dd className="m-0 font-semibold capitalize">{t.channel}</dd>
            </dl>
            <div>
              <h3 className="m-0 mb-2 font-display text-sm font-extrabold">Orders</h3>
              {cust.orders.length ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {cust.orders.map((o) => (
                    <li key={o.id} className="rounded-[12px] bg-sunken px-3 py-2 text-sm">
                      <span className="block font-mono font-semibold">{o.id}</span>
                      <span className="text-fg-muted">{o.what} · {o.status}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="m-0 text-sm text-fg-muted">No orders yet.</p>}
            </div>
            <div>
              <h3 className="m-0 mb-2 font-display text-sm font-extrabold">Tags</h3>
              <div className="flex flex-wrap gap-1.5">{t.tags.map((g) => <Tag key={g} size="sm">{g}</Tag>)}</div>
            </div>
          </aside>
        </>
      ) : (
        <main className="hidden place-self-center text-fg-muted lg:block"><p className="m-0">Pick a ticket to read it.</p></main>
      )}
    </div>
  );
};

const SupportPage = () => <ClientOnly fallback={<Skeleton className="m-6 h-[80dvh] rounded-card" />}><Helpdesk /></ClientOnly>;

export default SupportPage;
