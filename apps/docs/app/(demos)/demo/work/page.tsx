"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Button,
  ClientOnly,
  DateInput,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  EventCalendar,
  Field,
  GanttChart,
  Input,
  Kanban,
  NativeSelect,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
  type CalendarEvent,
  type KanbanColumn,
} from "@yaykit/ui";
import { KEY, fromIso, iso, meId, person, projects, sections, seed, team, type Priority, type Section, type Task } from "./_lib/data";

/** Priority keeps the same meaning in every palette: red, amber, grey — with a symbol too. */
const Prio = ({ p, className = "" }: { p: Priority; className?: string }) => {
  const look = {
    high: "bg-danger text-on-danger",
    medium: "bg-[var(--yay-color-warning,var(--yay-color-accent))] text-[var(--yay-color-on-warning,var(--yay-color-on-accent))]",
    low: "bg-sunken text-fg",
  }[p];
  const mark = { high: "↑↑", medium: "↑", low: "↓" }[p];
  return (
    <span className={`inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-xs font-bold capitalize ${look} ${className}`}>
      <span aria-hidden="true">{mark}</span>
      {p}
      <span className="sr-only"> priority</span>
    </span>
  );
};
const dayFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const todayIso = () => iso(new Date());

const Due = ({ task }: { task: Task }) => {
  const late = task.section !== "done" && task.due < todayIso();
  const today = task.due === todayIso();
  return (
    <span className={late ? "font-semibold text-danger" : today ? "font-semibold text-primary" : "text-fg-muted"}>
      {late ? <span aria-hidden="true">! </span> : null}
      {today ? "Today" : dayFmt.format(fromIso(task.due))}
      {late ? <span className="sr-only"> (late)</span> : null}
    </span>
  );
};

const Who = ({ id, size = "size-6 text-[9px]" }: { id?: string; size?: string }) => {
  const p = person(id);
  if (!p) return <span className="text-xs text-fg-muted">No one</span>;
  return (
    <span className="flex items-center gap-1.5">
      <Avatar size="sm" aria-hidden="true" className={size}><AvatarFallback tone={p.tone}>{p.initials}</AvatarFallback></Avatar>
      <span className="sr-only">{p.name}</span>
    </span>
  );
};

const TaskDetail = ({ task, onChange, onClose }: { task: Task; onChange: (t: Task) => void; onClose: () => void }) => {
  const done = task.section === "done";
  const sub = task.subtasks.filter((s) => s.done).length;
  return (
    <div className="flex flex-col gap-5 overflow-y-auto p-5">
      <div className="flex items-center gap-2">
        <Button size="sm" variant={done ? "mint" : "paper"} onClick={() => onChange({ ...task, section: done ? "doing" : "done" })}>
          {done ? "✓ Done" : "Mark as done"}
        </Button>
        <span className="ms-auto text-xs text-fg-muted">{projects.find((p) => p.id === task.project)?.name}</span>
      </div>
      <Field label="Task name">
        <Input value={task.title} onChange={(e) => onChange({ ...task, title: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Assignee">
          <NativeSelect value={task.assignee ?? ""} onChange={(e) => onChange({ ...task, assignee: e.target.value || undefined })}>
            <option value="">No one</option>
            {team.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </NativeSelect>
        </Field>
        <Field label="Status">
          <NativeSelect value={task.section} onChange={(e) => onChange({ ...task, section: e.target.value as Section })}>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </NativeSelect>
        </Field>
        <Field label="Start">
          <DateInput value={fromIso(task.start)} onValueChange={(d) => d && onChange({ ...task, start: iso(d), due: iso(d) > task.due ? iso(d) : task.due })} />
        </Field>
        <Field label="Due">
          <DateInput value={fromIso(task.due)} onValueChange={(d) => d && onChange({ ...task, due: iso(d), start: iso(d) < task.start ? iso(d) : task.start })} />
        </Field>
        <Field label="Priority">
          <NativeSelect value={task.priority} onChange={(e) => onChange({ ...task, priority: e.target.value as Priority })}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </NativeSelect>
        </Field>
      </div>
      <Field label="Description">
        <Textarea rows={4} value={task.description ?? ""} onChange={(e) => onChange({ ...task, description: e.target.value })} placeholder="What does done look like?" />
      </Field>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">Subtasks {task.subtasks.length ? `(${sub} of ${task.subtasks.length})` : ""}</legend>
        {task.subtasks.map((s) => (
          <label key={s.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={s.done} onChange={() => onChange({ ...task, subtasks: task.subtasks.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) })} className="size-4 accent-[var(--yay-color-success)]" />
            <span className={s.done ? "text-fg-muted line-through" : ""}>{s.title}</span>
          </label>
        ))}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const el = e.currentTarget.elements.namedItem("sub") as HTMLInputElement;
            if (!el.value.trim()) return;
            onChange({ ...task, subtasks: [...task.subtasks, { id: `s${Date.now()}`, title: el.value.trim(), done: false }] });
            el.value = "";
          }}
        >
          <Input name="sub" aria-label="New subtask" placeholder="Add a subtask" className="flex-1" />
          <Button type="submit" size="sm" variant="paper">Add</Button>
        </form>
      </fieldset>
      <Button variant="ghost" onClick={onClose} className="self-start">Close</Button>
    </div>
  );
};

const Tasklane = () => {
  const [tasks, setTasks] = useState<Task[]>(seed);
  const [loaded, setLoaded] = useState(false);
  const [project, setProject] = useState("web");
  const [view, setView] = useState("list");
  const [mine, setMine] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setTasks(JSON.parse(raw) as Task[]);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch {}
  }, [tasks, loaded]);

  const proj = projects.find((p) => p.id === project)!;
  const shown = useMemo(() => tasks.filter((t) => t.project === project && (!mine || t.assignee === meId)), [tasks, project, mine]);
  const open = tasks.find((t) => t.id === openId) ?? null;
  const update = (t: Task) => setTasks((ts) => ts.map((x) => (x.id === t.id ? t : x)));
  const done = shown.filter((t) => t.section === "done").length;

  const add = (section: Section = "todo") => {
    if (!newTitle.trim()) return;
    const t: Task = { id: `t${Date.now()}`, project, title: newTitle.trim(), section, assignee: meId, start: todayIso(), due: iso(new Date(Date.now() + 3 * 86_400_000)), priority: "medium", subtasks: [] };
    setTasks((ts) => [...ts, t]);
    setNewTitle("");
    toast.success("Task added");
  };

  const columns: KanbanColumn[] = sections.map((s) => ({ id: s.id, title: s.name, cards: shown.filter((t) => t.section === s.id).map((t) => ({ id: t.id, title: t.title })) }));
  const events: CalendarEvent[] = shown.map((t) => ({ id: t.id, title: t.title, start: fromIso(t.start), end: new Date(+fromIso(t.due) + 86_400_000), allDay: true, calendarId: t.project }));

  return (
    <div className="flex min-h-dvh">
      <aside className="hidden w-60 shrink-0 flex-col gap-6 border-e border-line bg-surface p-4 md:flex">
        <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">T</span>Tasklane</p>
        <nav aria-label="Projects" className="flex flex-col gap-1">
          <p className="m-0 px-2 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Projects</p>
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-current={project === p.id ? "page" : undefined}
              onClick={() => setProject(p.id)}
              className="flex items-center gap-2 rounded-[10px] px-2 py-1.5 text-start text-sm outline-none hover:bg-sunken aria-[current=page]:bg-sunken aria-[current=page]:font-semibold focus-visible:outline-2 focus-visible:outline-focus transition-colors"
            >
              <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${p.color}`} />
              <span className="flex-1">{p.name}</span>
              <span className="text-xs text-fg-muted tabular-nums">{tasks.filter((t) => t.project === p.id && t.section !== "done").length}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <label className="text-xs font-semibold text-fg-muted md:sr-only" htmlFor="project-pick">Project</label>
            <NativeSelect id="project-pick" value={project} onChange={(e) => setProject(e.target.value)} className="md:hidden">
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </NativeSelect>
            <h1 className="m-0 hidden items-center gap-2 font-display text-3xl font-extrabold tracking-[-0.03em] md:flex">
              <span aria-hidden="true" className={`size-4 rounded-[4px] ${proj.color}`} />
              {proj.name}
            </h1>
            <p className="m-0 mt-1 text-sm text-fg-muted">{done} of {shown.length} done</p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant={mine ? "solid" : "paper"} aria-pressed={mine} onClick={() => setMine((m) => !m)}>Mine only</Button>
          </div>
        </header>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <Input aria-label="New task" placeholder="+ Add a task and press Enter" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="flex-1" />
          <Button type="submit" disabled={!newTitle.trim()}>Add</Button>
        </form>

        <Tabs value={view} onValueChange={setView} className="min-w-0">
          <TabsList aria-label="View" className="max-w-full overflow-x-auto">
            <TabsTrigger value="list">List</TabsTrigger>
            <TabsTrigger value="board">Board</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="pt-4">
            <div className="flex flex-col gap-6">
              {sections.map((s) => {
                const rows = shown.filter((t) => t.section === s.id);
                return (
                  <section key={s.id} aria-labelledby={`sec-${s.id}`} className="flex flex-col">
                    <h2 id={`sec-${s.id}`} className="m-0 mb-2 text-sm font-bold">{s.name} <span className="font-normal text-fg-muted">{rows.length}</span></h2>
                    <ul className="m-0 flex list-none flex-col overflow-hidden rounded-card border-2 border-line bg-surface p-0">
                      {rows.length === 0 ? <li className="px-4 py-3 text-sm text-fg-muted">Nothing here.</li> : null}
                      {rows.map((t) => (
                        <li key={t.id} className="flex items-center gap-3 border-b border-line px-3 py-2.5 last:border-0 hover:bg-sunken/50 transition-colors">
                          <input
                            type="checkbox"
                            aria-label={`Mark "${t.title}" as done`}
                            checked={t.section === "done"}
                            onChange={() => update({ ...t, section: t.section === "done" ? "todo" : "done" })}
                            className="size-4 shrink-0 accent-[var(--yay-color-success)]"
                          />
                          <button type="button" onClick={() => setOpenId(t.id)} className={`min-w-0 flex-1 truncate rounded-[6px] text-start text-sm font-medium outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus ${t.section === "done" ? "text-fg-muted line-through" : ""}`}>
                            {t.title}
                          </button>
                          {t.subtasks.length ? <span className="hidden text-xs text-fg-muted sm:inline">☑ {t.subtasks.filter((x) => x.done).length}/{t.subtasks.length}</span> : null}
                          <Prio p={t.priority} className="hidden sm:inline-flex" />
                          <span className="w-16 text-end text-xs"><Due task={t} /></span>
                          <Who id={t.assignee} />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="board" className="pt-4">
            <Kanban
              label={`${proj.name} board`}
              columns={columns}
              onColumnsChange={(cols) =>
                setTasks((ts) => {
                  const where = new Map<string, Section>();
                  cols.forEach((c) => c.cards.forEach((k) => where.set(k.id, c.id as Section)));
                  return ts.map((t) => (where.has(t.id) ? { ...t, section: where.get(t.id)! } : t));
                })
              }
              renderCard={(card) => {
                const t = tasks.find((x) => x.id === card.id)!;
                return (
                  <div className="flex flex-col gap-2">
                    <button type="button" onClick={() => setOpenId(t.id)} className="text-start text-sm font-semibold outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus transition-colors">{t.title}</button>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Prio p={t.priority} />
                      <Due task={t} />
                      <span className="ms-auto"><Who id={t.assignee} /></span>
                    </div>
                  </div>
                );
              }}
            />
          </TabsContent>

          <TabsContent value="calendar" className="pt-4">
            <EventCalendar
              events={events}
              defaultView="month"
              calendars={projects.map((p) => ({ id: p.id, name: p.name, color: p.calendar }))}
              onEventOpen={(e) => setOpenId(e.id)}
              onEventsChange={(evs) =>
                setTasks((ts) =>
                  ts.map((t) => {
                    const e = evs.find((x) => x.id === t.id);
                    return e ? { ...t, start: iso(e.start), due: iso(new Date(+e.end - 1)) } : t;
                  }),
                )
              }
            />
          </TabsContent>

          <TabsContent value="timeline" className="pt-4">
            <GanttChart
              title={`${proj.name} timeline`}
              today={new Date()}
              onTaskClick={(t) => setOpenId(t.id)}
              tasks={shown.map((t) => ({ id: t.id, title: t.title, start: fromIso(t.start), end: fromIso(t.due), progress: t.section === "done" ? 100 : t.subtasks.length ? Math.round((t.subtasks.filter((x) => x.done).length / t.subtasks.length) * 100) : t.section === "doing" ? 40 : t.section === "review" ? 80 : 0, group: sections.find((s) => s.id === t.section)!.name, assignee: person(t.assignee) }))}
            />
          </TabsContent>
        </Tabs>
      </main>

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DrawerContent side="right" className="w-full max-w-lg p-0">
          <DrawerHeader className="px-5 pt-5"><DrawerTitle>{open?.title ?? "Task"}</DrawerTitle></DrawerHeader>
          {open ? <TaskDetail task={open} onChange={update} onClose={() => setOpenId(null)} /> : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
};

const WorkPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Tasklane /></ClientOnly>;

export default WorkPage;
