"use client";

import { useState } from "react";
import { BookingPicker, ClientOnly, Skeleton, toast, type BookingResult, type WeeklyHours } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const hours: WeeklyHours = {
  1: [["09:00", "12:30"], ["14:00", "17:00"]],
  2: [["09:00", "12:30"], ["14:00", "17:00"]],
  3: [["10:00", "16:00"]],
  4: [["09:00", "12:30"], ["14:00", "17:00"]],
  5: [["09:00", "13:00"]],
};

function Demo() {
  const [booked, setBooked] = useState<BookingResult[]>([]);
  // a couple of already-taken times tomorrow, so not every slot is free
  const [busy] = useState(() => {
    const t = new Date();
    const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
    return [
      { start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 10), end: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 11) },
      { start: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 15), end: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 15, 30) },
    ];
  });
  return (
    <BookingPicker
      className="w-full max-w-3xl"
      services={[
        { id: "consult", name: "Design consult", minutes: 30, price: "Free", description: "Talk through your sticker idea." },
        { id: "review", name: "Artwork review", minutes: 60, price: "$40", description: "We check your files are print-ready." },
      ]}
      hours={hours}
      busy={[...busy, ...booked]}
      buffer={15}
      onBook={async (b) => {
        await new Promise((r) => setTimeout(r, 600));
        setBooked((x) => [...x, b]);
        toast.success("Booked (demo — nothing was sent)");
      }}
      bookingTitle={(b) => `${b.service.name} with Lemon Stickers`}
    />
  );
}

export const bookingDocs: Record<string, ComponentDoc> = {
  "booking-picker": {
    importLine: `import { BookingPicker, freeSlots } from "@yaykit/ui";`,
    sections: [
      {
        id: "book",
        title: "Book a consult",
        description: "Only free times are offered: opening hours minus bookings, with a 15-minute buffer and an hour's notice.",
        code: `<BookingPicker
  services={[{ id: "consult", name: "Design consult", minutes: 30, price: "Free" }]}
  hours={{ 1: [["09:00", "12:30"], ["14:00", "17:00"]], 2: [["09:00", "17:00"]] }}
  busy={myCalendarEvents}
  buffer={15}
  onBook={async (booking) => { await api.book(booking); }}
/>`,
        render: () => <ClientOnly fallback={<Skeleton className="h-[520px] w-full max-w-3xl rounded-card" />}><Demo /></ClientOnly>,
        align: "start",
      },
    ],
    a11y: [
      "A named region with a step tracker; each step's heading takes focus, so you always hear where you are.",
      "Services are a radio group, days are the keyboard-friendly Calendar, times are a radio group with arrow keys.",
      "Days with no free time are disabled, not hidden. Times say which time zone they're in.",
      "Errors from your server (for example “That time was just taken”) are announced and you can try again.",
    ],
    props: [
      { name: "services", type: "{ id; name; minutes; price?; description? }[]", description: "What people can book." },
      { name: "hours", type: "{ 0–6: [from, to][] }", description: "Weekly opening hours, \"HH:mm\"; 0 is Sunday." },
      { name: "busy", type: "{ start; end }[]", description: "Already-taken time, e.g. your calendar's events." },
      { name: "step / buffer / minNotice", type: "number (minutes)", default: "30 / 0 / 60", description: "Start times, gaps around bookings, earliest booking." },
      { name: "daysAhead", type: "number", default: "30", description: "How far ahead people can book." },
      { name: "onBook", type: "(booking) => void | Promise", description: "Save it; throw to show an error." },
      { name: "freeSlots()", type: "function", description: "The same maths, for your server or your own UI." },
    ],
  },
};
