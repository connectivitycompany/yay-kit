import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BookingPicker, bookingIcs, freeSlots, type WeeklyHours } from "./booking";

const at = (day: number, h: number, m = 0) => new Date(2026, 10, day, h, m); // Nov 2026; the 23rd is a Monday
const hours: WeeklyHours = { 1: [["09:00", "12:00"]], 2: [["09:00", "12:00"], ["14:00", "16:00"]] };
const hhmm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

describe("freeSlots", () => {
  it("fits inside opening hours and skips busy time", () => {
    const s = freeSlots({ day: at(23, 0), hours, busy: [{ start: at(23, 10), end: at(23, 11) }], minutes: 30, step: 30, now: at(20, 9) });
    expect(s.map(hhmm)).toEqual(["9:00", "9:30", "11:00", "11:30"]);
  });
  it("keeps a buffer around bookings and respects notice", () => {
    const s = freeSlots({ day: at(23, 0), hours, busy: [{ start: at(23, 10), end: at(23, 11) }], minutes: 30, step: 30, buffer: 15, minNotice: 60, now: at(23, 8, 10) });
    expect(s.map(hhmm)).toEqual(["11:30"]); // 9:00 is too soon; 9:30–11:00 touch the buffered meeting
  });
  it("uses split hours and closed days", () => {
    expect(freeSlots({ day: at(24, 0), hours, minutes: 60, step: 60, now: at(20, 9) }).map(hhmm)).toEqual(["9:00", "10:00", "11:00", "14:00", "15:00"]);
    expect(freeSlots({ day: at(29, 0), hours, minutes: 30, now: at(20, 9) })).toEqual([]); // Sunday: closed
  });
  it("makes a calendar file", () => {
    const ics = bookingIcs({ service: { id: "c", name: "Consult", minutes: 30 }, start: at(23, 9), end: at(23, 9, 30), name: "Ani", email: "a@b.co", notes: "Bring samples, please" });
    expect(ics).toMatch(/BEGIN:VEVENT[\s\S]*SUMMARY:Consult[\s\S]*DESCRIPTION:Bring samples\\, please[\s\S]*END:VCALENDAR/);
  });
});

describe("BookingPicker", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(at(23, 8)); // Monday 08:00
  });
  afterEach(() => vi.useRealTimers());

  it("books in four steps, offering only free times", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn();
    const { container } = render(
      <BookingPicker
        locale="en-US"
        services={[{ id: "consult", name: "Design consult", minutes: 30, price: "Free" }, { id: "review", name: "Portfolio review", minutes: 60, price: "$40" }]}
        hours={hours}
        busy={[{ start: at(23, 10), end: at(23, 11) }]}
        minNotice={60}
        onBook={onBook}
      />,
    );
    expect(screen.getByRole("region", { name: "Book an appointment" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Design consult/ })).toBeChecked();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Choose a time" }));
    expect(screen.getByRole("heading", { name: "Pick a time" })).toHaveFocus();

    const times = screen.getByRole("radiogroup", { name: "Free times" });
    expect(within(times).getAllByRole("radio").map((r) => r.textContent)).toEqual(["9:00 AM", "9:30 AM", "11:00 AM", "11:30 AM"]);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    await user.click(within(times).getByRole("radio", { name: "9:30 AM" }));
    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByRole("heading", { name: "Your details" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Confirm booking" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/name and a working email/);
    await user.type(screen.getByRole("textbox", { name: /Your name/ }), "Ani");
    await user.type(screen.getByRole("textbox", { name: /Email/ }), "ani@example.com");
    await user.click(screen.getByRole("button", { name: "Confirm booking" }));

    expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ start: at(23, 9, 30), end: at(23, 10), name: "Ani", email: "ani@example.com" }));
    expect(screen.getByRole("heading", { name: "You're booked" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Add to my calendar" })).toHaveAttribute("download", "booking.ics");
  });

  it("shows the error from a failed booking and lets you retry", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn().mockRejectedValueOnce(new Error("That time was just taken.")).mockResolvedValueOnce(undefined);
    render(<BookingPicker locale="en-US" services={[{ id: "c", name: "Consult", minutes: 30 }]} hours={hours} onBook={onBook} />);
    await user.click(screen.getByRole("button", { name: "Choose a time" }));
    await user.click(within(screen.getByRole("radiogroup", { name: "Free times" })).getAllByRole("radio")[0]!);
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.type(screen.getByRole("textbox", { name: /Your name/ }), "Sam");
    await user.type(screen.getByRole("textbox", { name: /Email/ }), "sam@example.com");
    await user.click(screen.getByRole("button", { name: "Confirm booking" }));
    expect(screen.getByRole("alert")).toHaveTextContent("That time was just taken.");
    await user.click(screen.getByRole("button", { name: "Confirm booking" }));
    expect(screen.getByRole("heading", { name: "You're booked" })).toBeInTheDocument();
  });
});
