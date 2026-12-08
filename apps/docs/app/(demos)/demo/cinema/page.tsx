"use client";

import { useMemo, useState } from "react";
import { BoardingPass, Button, Card, ClientOnly, SeatPicker, Skeleton, Steps, toast } from "@yaykit/ui";
import { VIP_EXTRA, cinema, films, hall, type Film } from "./_lib/data";

type Ticket = { film: Film; time: string; seats: string[]; code: string; total: number };

const Cinema = () => {
  const [film, setFilm] = useState<Film | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [seats, setSeats] = useState<string[]>([]);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const rows = useMemo(() => (film && time ? hall(film.id, time) : []), [film, time]);
  const vip = seats.filter((id) => rows.some((r) => r.seats.some((s) => s?.id === id && s.zone))).length;
  const total = film ? seats.length * film.price + vip * VIP_EXTRA : 0;
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR" }).format(n);
  const step = ticket ? 3 : time ? 2 : film ? 1 : 0;
  const today = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(new Date());

  const reset = () => {
    setFilm(null);
    setTime(null);
    setSeats([]);
    setTicket(null);
  };

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 flex items-center gap-2 font-display text-xl font-extrabold"><span aria-hidden="true">🍿</span>{cinema.name}</p>
        {step > 0 ? <Button variant="ghost" size="sm" onClick={reset}>Start over</Button> : null}
      </header>

      <Steps
        current={step}
        steps={[{ title: "Film" }, { title: "Time" }, { title: "Seats" }, { title: "Ticket" }]}
        aria-label="Booking steps"
        onStepClick={ticket ? undefined : (i) => {
          if (i === 0) reset();
          else if (i === 1) {
            setTime(null);
            setSeats([]);
          }
        }}
      />

      {step === 0 ? (
        <section aria-labelledby="now-showing" className="flex flex-col gap-4">
          <h1 id="now-showing" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Showing today</h1>
          <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3">
            {films.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => setFilm(f)} className="group flex w-full flex-col overflow-hidden rounded-card border-2 border-line bg-surface text-start outline-none hover:-translate-y-0.5 hover:shadow-sticker-lift focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:hover:translate-y-0">
                  <span aria-hidden="true" className="grid aspect-[3/4] place-items-center text-7xl" style={{ background: `linear-gradient(160deg, ${f.poster[0]}, ${f.poster[1]})` }}>{f.emoji}</span>
                  <span className="flex flex-col gap-1 p-4">
                    <span className="font-display text-lg font-extrabold">{f.title}</span>
                    <span className="text-sm text-fg-muted">{f.genre} · {f.minutes} min · {f.rating}</span>
                    <span className="text-sm">{f.blurb}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {step === 1 && film ? (
        <Card className="flex flex-col gap-4 p-5">
          <h1 className="m-0 font-display text-2xl font-extrabold">{film.title}</h1>
          <p className="m-0 text-fg-muted">{film.blurb}</p>
          <div role="group" aria-label={`Times today, ${today}`} className="flex flex-wrap gap-2">
            {film.times.map((t) => <Button key={t} variant="paper" onClick={() => setTime(t)}>{t}</Button>)}
          </div>
          <p className="m-0 text-sm text-fg-muted">{money(film.price)} a seat · VIP row +{money(VIP_EXTRA)}</p>
        </Card>
      ) : null}

      {step === 2 && film && time ? (
        <Card className="flex flex-col gap-5 p-5">
          <h1 className="m-0 font-display text-2xl font-extrabold">{film.title} · {time}</h1>
          <SeatPicker rows={rows} value={seats} onValueChange={setSeats} max={6} label={`Choose seats in ${cinema.hall}`} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-line pt-4">
            <p className="m-0" aria-live="polite">
              {seats.length ? <><strong>{seats.join(", ")}</strong> · {money(total)}</> : "Pick up to 6 seats."}
            </p>
            <Button
              disabled={!seats.length}
              onClick={() => {
                setTicket({ film, time, seats, total, code: `LC-${film.id.toUpperCase()}-${time.replace(":", "")}-${seats.join("")}` });
                toast.success("Booked! Your ticket is ready.");
              }}
            >
              Pay {seats.length ? money(total) : ""}
            </Button>
          </div>
          <p className="m-0 text-xs text-fg-muted">Demo: no payment is taken.</p>
        </Card>
      ) : null}

      {step === 3 && ticket ? (
        <section aria-labelledby="your-ticket" className="flex flex-col items-center gap-4">
          <h1 id="your-ticket" className="m-0 self-start font-display text-2xl font-extrabold">Your ticket</h1>
          <BoardingPass
            kind="event"
            carrier={cinema.name}
            from={{ code: ticket.time, name: ticket.film.title }}
            passenger={`${ticket.seats.length} ${ticket.seats.length === 1 ? "person" : "people"}`}
            passengerLabel="Tickets"
            date={today}
            details={[["Hall", cinema.hall.replace("Hall ", "")], ["Seats", ticket.seats.join(" ")], ["Paid", money(ticket.total)]]}
            code={ticket.code}
            status={{ label: "Confirmed", tone: "ok" }}
          />
          <p className="m-0 text-sm text-fg-muted">Show the code at the door. Doors open 20 minutes before.</p>
        </section>
      ) : null}
    </main>
  );
};

export default function Page() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-4xl rounded-card" />}><Cinema /></ClientOnly>;
}
