import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ActivityLog, ApiKeys, InvitePeople, RolePermissions, ShareDialog } from "./access";
import { AddressForm, CardForm, PaymentMethods, PlanUsage, cardBrand, isCardNumber } from "./billing";
import { Button } from "./button";
import { RepeatPicker, repeatDates, repeatRule, type RepeatValue } from "./repeat-picker";

const roles = [{ id: "view", label: "View" }, { id: "edit", label: "Edit" }];

describe("CardForm", () => {
  it("knows networks and catches a wrong digit", () => {
    expect(["4242", "5555", "2221", "378282", "6011", "9"].map(cardBrand)).toEqual(["visa", "mastercard", "mastercard", "amex", "discover", "unknown"]);
    expect(isCardNumber("4242 4242 4242 4242")).toBe(true);
    expect(isCardNumber("4242 4242 4242 4241")).toBe(false);
    expect(isCardNumber("0000 0000 0000 0000")).toBe(false);
    expect(isCardNumber("5555 5555 5555 444")).toBe(false);
  });

  it("stops at 16 digits, or 19 for the few cards that have them", async () => {
    const user = userEvent.setup();
    render(<CardForm onSave={vi.fn()} />);
    const number = screen.getByRole("textbox", { name: /Card number/ });
    for (const [typed, shown] of [["2143312412341324123", "2143 3124 1234 1324"], ["42424242424242429", "4242 4242 4242 4242"], ["3782822463100059", "3782 822463 10005"], ["62000000000000000031", "6200 0000 0000 0000 003"]]) {
      await user.clear(number);
      await user.type(number, typed!);
      expect(number).toHaveValue(shown);
    }
  });

  it("goes to the first problem, groups the digits and sends clean details", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValueOnce("Your bank said no.").mockResolvedValueOnce(undefined);
    const { container } = render(<CardForm onSave={onSave} />);
    await user.click(screen.getByRole("button", { name: "Save card" }));
    const number = screen.getByRole("textbox", { name: /Card number/ });
    expect(number).toHaveFocus();
    expect(screen.getAllByRole("alert")).toHaveLength(4);
    await expectNoA11yViolations(container);
    await user.type(number, "4242424242424242");
    expect(number).toHaveValue("4242 4242 4242 4242");
    await user.type(screen.getByRole("textbox", { name: /Expiry/ }), "420");
    expect(screen.getByRole("textbox", { name: /Expiry/ })).toHaveValue("04/20");
    await user.tab();
    expect(screen.getByText(/has expired/)).toBeInTheDocument();
    await user.clear(screen.getByRole("textbox", { name: /Expiry/ }));
    await user.type(screen.getByRole("textbox", { name: /Expiry/ }), "0499");
    await user.type(screen.getByRole("textbox", { name: /Security/ }), "1234");
    expect(screen.getByRole("textbox", { name: /Security/ })).toHaveValue("123");
    await user.type(screen.getByRole("textbox", { name: /Name/ }), "Mika Laine");
    await user.click(screen.getByRole("button", { name: "Save card" }));
    expect(onSave).toHaveBeenCalledWith({ number: "4242424242424242", month: "04", year: "2099", code: "123", name: "Mika Laine" });
    expect(await screen.findByText("Your bank said no.")).toBeInTheDocument();
  });
});

describe("PaymentMethods", () => {
  it("won't charge an expired card and asks before removing", async () => {
    const user = userEvent.setup();
    const onDefault = vi.fn(), onRemove = vi.fn();
    const { container } = render(<PaymentMethods locale="en-GB" defaultId="a" onDefault={onDefault} onRemove={onRemove} onAdd={() => {}} methods={[{ id: "a", brand: "visa", last4: "4242", expires: "2099-04" }, { id: "b", brand: "amex", last4: "0005", expires: "2020-01" }, { id: "c", name: "SEPA debit", last4: "3000" }]} />);
    await expectNoA11yViolations(container);
    expect(screen.getByRole("radio", { name: /Visa ending 4242/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /American Express/ })).toBeDisabled();
    expect(screen.getByText("Expired 01/2020")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Visa ending 4242" })).toBeNull();
    await user.click(screen.getByRole("radio", { name: /SEPA/ }));
    expect(onDefault).toHaveBeenCalledWith("c");
    await user.click(screen.getByRole("button", { name: "Remove SEPA debit ending 3000" }));
    expect(onRemove).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledWith("c");
  });
});

describe("PlanUsage", () => {
  it("says in words when a limit is close, reached or passed", async () => {
    const { container } = render(<PlanUsage title="Studio" locale="en-GB" meters={[{ id: "a", label: "Projects", used: 3, limit: 10 }, { id: "b", label: "Storage", used: 9, limit: 10, unit: "GB" }, { id: "c", label: "People", used: 5, limit: 5 }, { id: "d", label: "Emails", used: 120, limit: 100 }, { id: "e", label: "Viewers", used: 40 }]} />);
    for (const t of ["7 left", "Almost full", "Limit reached", "20 over the limit", "40, no limit"]) expect(screen.getByText(t)).toBeInTheDocument();
    expect(screen.getAllByRole("meter")).toHaveLength(4);
    expect(screen.getByRole("meter", { name: "Storage" })).toHaveAttribute("aria-valuetext", "9 of 10 GB. Almost full");
    await expectNoA11yViolations(container);
  });
});

describe("AddressForm", () => {
  it("changes with the country and checks the postcode", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const { container } = render(<AddressForm locale="en-GB" countries={["US", "NL"]} onSave={onSave} />);
    expect(screen.getByRole("textbox", { name: /State/ })).toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: /Country/ }), "NL");
    expect(screen.queryByRole("textbox", { name: /State/ })).toBeNull();
    await user.type(screen.getByRole("textbox", { name: /Postcode/ }), "12");
    await user.click(screen.getByRole("button", { name: "Save address" }));
    expect(screen.getByRole("textbox", { name: /Full name/ })).toHaveFocus();
    expect(screen.getByText(/should look like 1012 AB/)).toBeInTheDocument();
    await expectNoA11yViolations(container);
    await user.type(screen.getByRole("textbox", { name: /Full name/ }), " Mika ");
    await user.type(screen.getByRole("textbox", { name: /Street/ }), "Kade 1");
    await user.type(screen.getByRole("textbox", { name: /city/ }), "Utrecht");
    await user.clear(screen.getByRole("textbox", { name: /Postcode/ }));
    await user.type(screen.getByRole("textbox", { name: /Postcode/ }), "3511ab");
    await user.click(screen.getByRole("button", { name: "Save address" }));
    expect(onSave).toHaveBeenCalledWith({ country: "NL", name: "Mika", line1: "Kade 1", line2: "", city: "Utrecht", region: "", postcode: "3511AB" });
  });
});

describe("InvitePeople and ShareDialog", () => {
  it("takes a pasted list, keeps what's wrong in the field, and keeps addresses when sending fails", async () => {
    const user = userEvent.setup();
    const onInvite = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    const { container } = render(<InvitePeople roles={roles} known={["ada@example.com"]} onInvite={onInvite} />);
    const field = screen.getByRole("textbox", { name: "Email addresses" });
    await user.click(field);
    await user.paste("Mika Laine <mika@example.com>, tom@example.com; Tom@example.com");
    expect(within(screen.getByRole("list", { name: "People to invite" })).getAllByRole("listitem")).toHaveLength(2);
    await user.type(field, "ada@example.com,");
    expect(screen.getByRole("alert")).toHaveTextContent("already here");
    await user.type(field, "nope{Enter}");
    expect(screen.getByRole("alert")).toHaveTextContent("“nope” isn't an email address.");
    expect(field).toHaveValue("nope");
    await expectNoA11yViolations(container);
    await user.clear(field);
    await user.selectOptions(screen.getByRole("combobox"), "edit");
    await user.click(screen.getByRole("button", { name: "Send 2 invites" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("weren't sent");
    await user.click(screen.getByRole("button", { name: "Send 2 invites" }));
    expect(onInvite).toHaveBeenLastCalledWith(["mika@example.com", "tom@example.com"], "edit");
    expect(await screen.findByText("2 invites sent.")).toBeInTheDocument();
  });

  it("changes roles, removes people and turns the link on", async () => {
    const user = userEvent.setup();
    const onRole = vi.fn(), onRemove = vi.fn(), onLinkRole = vi.fn();
    render(<ShareDialog name="Plan" you="1" people={[{ id: "1", name: "Ada", email: "ada@example.com", role: "edit", owner: true }, { id: "2", name: "Tom", email: "tom@example.com", role: "view" }]} roles={roles} onInvite={() => {}} onRole={onRole} onRemove={onRemove} link="https://example.com/x" onLinkRole={onLinkRole}><Button>Share</Button></ShareDialog>);
    await user.click(screen.getByRole("button", { name: "Share" }));
    const dialog = screen.getByRole("dialog", { name: "Share “Plan”" });
    await expectNoA11yViolations(dialog);
    const tom = screen.getByRole("combobox", { name: "What Tom can do" });
    await user.selectOptions(tom, "edit");
    expect(onRole).toHaveBeenCalledWith("2", "edit");
    await user.selectOptions(tom, "");
    expect(onRemove).toHaveBeenCalledWith("2");
    await user.selectOptions(screen.getByRole("combobox", { name: /Anyone with the link/ }), "view");
    expect(onLinkRole).toHaveBeenCalledWith("view");
  });
});

describe("RolePermissions", () => {
  it("ticks what a permission needs, unticks what needs it, and saves once", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const value = { owner: [], staff: [] };
    const { container } = render(<RolePermissions roles={[{ id: "owner", label: "Owner", locked: true }, { id: "staff", label: "Staff" }]} groups={[{ title: "Orders", permissions: [{ id: "see", label: "See" }, { id: "refund", label: "Refund", needs: "see" }] }]} value={value} onSave={onSave} />);
    await expectNoA11yViolations(container);
    expect(screen.getByRole("checkbox", { name: "Owner: Refund" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Staff: Refund" }));
    expect(screen.getByRole("checkbox", { name: "Staff: See" })).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("2 changes not saved");
    await user.click(screen.getByRole("checkbox", { name: "Staff: See" }));
    expect(screen.getByRole("checkbox", { name: "Staff: Refund" })).not.toBeChecked();
    expect(screen.queryByRole("button", { name: "Save changes" })).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "Staff: Refund" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledWith({ owner: [], staff: ["see", "refund"] });
  });
});

describe("ApiKeys", () => {
  it("shows a new key once and asks before revoking", async () => {
    const user = userEvent.setup();
    const onRevoke = vi.fn();
    const { container } = render(<ApiKeys locale="en-GB" now={new Date("2026-12-20T12:00:00Z")} keys={[{ id: "1", name: "Website", hint: "sk_…4f2a", created: "2026-11-01", lastUsed: "2026-12-17T10:00:00Z" }]} onCreate={() => "sk_test_abc"} onRevoke={onRevoke} />);
    await expectNoA11yViolations(container);
    expect(screen.getByText("Last used 3 days ago")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Create key" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Give the key a name");
    await user.type(screen.getByRole("textbox"), "Test{Enter}");
    const once = await screen.findByRole("alertdialog", { name: "Copy the key for “Test” now" });
    expect(once).toHaveTextContent("sk_test_abc");
    fireEvent.keyDown(once, { key: "Escape" });
    expect(screen.getByText("sk_test_abc")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "I've saved it" }));
    expect(screen.queryByText("sk_test_abc")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Revoke Website" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Revoke" }));
    expect(onRevoke).toHaveBeenCalledWith("1");
  });
});

describe("ActivityLog", () => {
  it("groups by day, newest first, and filters", async () => {
    const user = userEvent.setup();
    const { container } = render(<ActivityLog locale="en-GB" timeZone="UTC" events={[{ id: "1", actor: "Ada", action: "signed in", date: "2026-12-01T09:00:00Z", kind: "Security" }, { id: "2", actor: "Tom", action: "refunded", target: "order 12", date: "2026-12-02T10:30:00Z", kind: "Orders", details: { Amount: "€40" } }]} />);
    await expectNoA11yViolations(container);
    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Wednesday 2 December", "Tuesday 1 December"]);
    await user.selectOptions(screen.getByRole("combobox", { name: "Person" }), "Ada");
    expect(screen.getByRole("status")).toHaveTextContent("1 event");
    await user.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByRole("status")).toHaveTextContent("Nothing matches.");
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.type(screen.getByRole("searchbox"), "€40");
    expect(screen.getByText("order 12")).toBeInTheDocument();
    expect(screen.queryByText("signed in")).toBeNull();
  });
});

describe("RepeatPicker", () => {
  const base: RepeatValue = { every: 1, unit: "week", days: [], monthly: "date" };
  const days = (v: Partial<RepeatValue>, start: Date, n = 4) => repeatDates({ ...base, ...v }, start, n).map((d) => `${d.getMonth() + 1}/${d.getDate()}`);

  it("works out dates and calendar rules", () => {
    const tue = new Date(2026, 0, 13); // the second Tuesday of January
    expect(days({ every: 2, days: [2, 4] }, tue)).toEqual(["1/13", "1/15", "1/27", "1/29"]);
    expect(days({ days: [1] }, tue, 2)).toEqual(["1/19", "1/26"]);
    expect(days({ unit: "month", monthly: "weekday" }, tue)).toEqual(["1/13", "2/10", "3/10", "4/14"]);
    expect(days({ unit: "month" }, new Date(2026, 0, 31))).toEqual(["1/31", "3/31", "5/31", "7/31"]);
    expect(days({ unit: "month", monthly: "weekday" }, new Date(2026, 0, 30))).toEqual(["1/30", "2/27", "3/27", "4/24"]);
    expect(repeatDates({ ...base, unit: "year" }, new Date(2028, 1, 29), 2).map((d) => d.getFullYear())).toEqual([2028, 2032]);
    expect(days({ unit: "day", times: 2 }, tue)).toEqual(["1/13", "1/14"]);
    expect(days({ unit: "day", until: new Date(2026, 0, 15) }, tue)).toEqual(["1/13", "1/14", "1/15"]);
    expect(repeatRule({ ...base, every: 2, days: [0, 2] }, tue)).toBe("FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,SU");
    expect(repeatRule({ ...base, unit: "month", monthly: "weekday", times: 6 }, tue)).toBe("FREQ=MONTHLY;BYDAY=2TU;COUNT=6");
    expect(repeatRule({ ...base, unit: "month", until: new Date(2026, 5, 1) }, tue)).toBe("FREQ=MONTHLY;BYMONTHDAY=13;UNTIL=20260601");
  });

  it("keeps at least one day and shows the coming dates", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<RepeatPicker locale="en-GB" start={new Date(2026, 0, 13)} onValueChange={onValueChange} />);
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Tuesday" }));
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Friday" }));
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ days: [2, 5] }));
    await user.selectOptions(screen.getByRole("combobox"), "month");
    await user.click(screen.getByRole("radio", { name: "On the second Tuesday" }));
    await user.click(screen.getByRole("radio", { name: "After a number of times" }));
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ monthly: "weekday", times: 10 }));
    expect(screen.getByText("Tue, 10 Feb 2026")).toBeInTheDocument();
  });
});
