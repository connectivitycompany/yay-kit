"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, BookingPicker, ClientOnly, Skeleton } from "@yaykit/ui";
import { BASE, business, services } from "./_lib/config";
import { loadBookings, loadHours, saveBookings, type Booking } from "./_lib/store";

const BookingPage = () => {
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [hours] = useState(() => loadHours());
  useEffect(() => saveBookings(bookings), [bookings]);

  return (
    <main className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-5">
        <Avatar size="lg"><AvatarFallback tone="sunny">{business.initials}</AvatarFallback></Avatar>
        <div>
          <p className="m-0 text-sm font-semibold text-fg-muted">{business.owner}</p>
          <h1 className="m-0 mt-1 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em]">{business.name}</h1>
        </div>
        <p className="m-0 leading-relaxed text-fg-muted">{business.intro}</p>
        <dl className="m-0 flex flex-col gap-3 text-sm">
          <div><dt className="font-semibold">Where</dt><dd className="m-0 text-fg-muted">{business.place}</dd></div>
          <div><dt className="font-semibold">Changing plans?</dt><dd className="m-0 text-fg-muted">Reply to your confirmation email any time before the day.</dd></div>
        </dl>
        <Link href={`${BASE}/admin`} className="text-sm font-semibold underline decoration-primary decoration-2 underline-offset-4">Owner view →</Link>
      </aside>
      <h2 className="sr-only">Book a visit</h2>
      <BookingPicker
        services={services}
        hours={hours}
        busy={bookings}
        buffer={15}
        onBook={async (b) => {
          await new Promise((r) => setTimeout(r, 500)); // your API call goes here
          setBookings((all) => [...all, { id: `b${Date.now()}`, serviceId: b.service.id, start: b.start, end: b.end, name: b.name, email: b.email, notes: b.notes }]);
        }}
        bookingTitle={(b) => `${b.service.name} with ${business.name}`}
      />
    </main>
  );
};

/** Free times depend on the reader's clock and time zone, so this renders in the browser. */
export default function Page() {
  return (
    <ClientOnly fallback={<div className="mx-auto max-w-5xl p-8"><Skeleton className="h-[560px] w-full rounded-card" /></div>}>
      <BookingPage />
    </ClientOnly>
  );
}
