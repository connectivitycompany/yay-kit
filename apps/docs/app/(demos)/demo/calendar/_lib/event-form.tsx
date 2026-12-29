"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Button,
  DateInput,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Field,
  Input,
  NativeSelect,
  Switch,
  Textarea,
  TimePicker,
  type CalendarEvent,
} from "@yaykit/ui";
import { calendars } from "./config";

const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const withTime = (day: Date, t: string) => {
  const [h, m] = t.split(":").map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h ?? 0, m ?? 0);
};

export interface EventDraft {
  /** Set when editing an existing event. */
  id?: string;
  start: Date;
  end: Date;
  allDay: boolean;
}

/** The create / edit panel. Saving returns a whole CalendarEvent. */
export const EventForm = ({
  draft,
  existing,
  onSave,
  onDelete,
  onClose,
}: {
  draft: EventDraft | null;
  existing?: CalendarEvent;
  onSave: (e: CalendarEvent) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) => {
  const [title, setTitle] = useState("");
  const [day, setDay] = useState<Date | null>(null);
  const [from, setFrom] = useState<string | null>("09:00");
  const [to, setTo] = useState<string | null>("10:00");
  const [allDay, setAllDay] = useState(false);
  const [calendarId, setCalendarId] = useState("work");
  const [repeat, setRepeat] = useState<"" | "day" | "week" | "month">("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  // fill the form whenever a new draft opens
  useEffect(() => {
    if (!draft) return;
    setTitle(existing?.title ?? "");
    setDay(draft.start);
    setFrom(hhmm(draft.start));
    setTo(hhmm(draft.end));
    setAllDay(draft.allDay);
    setCalendarId(existing?.calendarId ?? "work");
    setRepeat(existing?.repeat?.every ?? "");
    setLocation(existing?.location ?? "");
    setNotes(existing?.description ?? "");
    setError(null);
  }, [draft, existing]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!day) return setError("Pick a day.");
    const start = allDay ? withTime(day, "00:00") : withTime(day, from ?? "09:00");
    const end = allDay ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1) : withTime(day, to ?? "10:00");
    if (end <= start) return setError("The end has to be after the start.");
    onSave({
      ...(existing ?? {}),
      id: draft?.id ?? `evt-${Date.now()}`,
      title: title.trim() || "(No title)",
      start,
      end,
      allDay,
      calendarId,
      location: location.trim() || undefined,
      description: notes.trim() || undefined,
      repeat: repeat ? { every: repeat } : undefined,
    });
  };

  return (
    <Drawer open={draft !== null} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent side="right" className="w-[min(30rem,calc(100%-1rem))]">
        <form onSubmit={submit} className="flex h-full flex-col gap-5">
          <DrawerHeader>
            <DrawerTitle>{draft?.id ? "Edit event" : "New event"}</DrawerTitle>
            <DrawerDescription>{draft?.id ? "Changes save when you press Save." : "Fill in what you know; you can change it later."}</DrawerDescription>
          </DrawerHeader>

          <Field label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Coffee with a customer" />
          </Field>

          <label className="flex items-center justify-between gap-3 font-semibold">
            All day
            <Switch checked={allDay} onCheckedChange={setAllDay} />
          </label>

          <Field label="Day">
            <DateInput value={day} onValueChange={setDay} />
          </Field>

          {allDay ? null : (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Starts">
                <TimePicker value={from} onValueChange={setFrom} minuteStep={15} />
              </Field>
              <Field label="Ends">
                <TimePicker value={to} onValueChange={setTo} minuteStep={15} />
              </Field>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Calendar">
              <NativeSelect value={calendarId} onChange={(e) => setCalendarId(e.target.value)}>
                {calendars.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Repeats">
              <NativeSelect value={repeat} onChange={(e) => setRepeat(e.target.value as typeof repeat)}>
                <option value="">Doesn't repeat</option>
                <option value="day">Every day</option>
                <option value="week">Every week</option>
                <option value="month">Every month</option>
              </NativeSelect>
            </Field>
          </div>

          <Field label="Where">
            <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Room 2, or a video link" />
          </Field>
          <Field label="Notes">
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>

          {error ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{error}</p> : null}

          <DrawerFooter className="sm:justify-between">
            {draft?.id ? (
              <Button type="button" variant="ghost" className="text-danger" onClick={() => onDelete(draft.id!)}>
                Delete
              </Button>
            ) : <span />}
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button type="button" variant="paper" onClick={onClose}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
};
