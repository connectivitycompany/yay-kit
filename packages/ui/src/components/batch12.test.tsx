import { useState } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Banner } from "./banner";
import { BottomNavigation } from "./bottom-navigation";
import { Countdown } from "./countdown";
import { DateRangePicker } from "./date-picker";
import { Field } from "./field";
import { MasonryGallery } from "./masonry";
import { PhoneInput, formatNational } from "./phone-input";
import { SortableList } from "./sortable-list";
import { SpeedDial } from "./speed-dial";
import { TimePicker } from "./time-picker";
import { TransferList } from "./transfer-list";

const dot = <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /></svg>;

describe("SpeedDial", () => {
  it("opens, moves with arrows, runs an action and closes with Escape", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    const { container } = render(
      <SpeedDial label="Quick actions" actions={[{ label: "Copy", icon: dot, onSelect: onCopy }, { label: "Share", icon: dot }]} />,
    );
    const main = screen.getByRole("button", { name: "Quick actions" });
    expect(main).toHaveAttribute("aria-expanded", "false");
    await user.click(main);
    expect(main).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("button", { name: "Copy" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("button", { name: "Share" })).toHaveFocus();
    await expectNoA11yViolations(container);
    await user.keyboard("{Escape}");
    expect(main).toHaveFocus();
    expect(main).toHaveAttribute("aria-expanded", "false");
    await user.click(main);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopy).toHaveBeenCalled();
  });
});

describe("TransferList", () => {
  const opts = ["Apples", "Pears", "Plums", "Figs"].map((t) => ({ value: t.toLowerCase(), label: t }));
  it("moves ticked items across and announces it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<TransferList options={opts} onValueChange={onChange} />);
    const available = screen.getByRole("region", { name: "Available" });
    await user.click(within(available).getByRole("checkbox", { name: "Pears" }));
    await user.click(screen.getByRole("button", { name: "Move selected to Chosen" }));
    expect(onChange).toHaveBeenLastCalledWith(["pears"]);
    expect(within(screen.getByRole("region", { name: "Chosen" })).getByText("Pears")).toBeInTheDocument();
    expect(screen.getByText("1 moved to Chosen")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Move all to Chosen" }));
    expect(onChange.mock.lastCall![0]).toHaveLength(4);
    await expectNoA11yViolations(container);
  });
  it("filters each side with search", async () => {
    const user = userEvent.setup();
    render(<TransferList options={opts} />);
    await user.type(screen.getByRole("searchbox", { name: "Search Available" }), "plu");
    expect(within(screen.getByRole("region", { name: "Available" })).getAllByRole("listitem")).toHaveLength(1);
  });
});

describe("BottomNavigation", () => {
  it("marks the current tab and reports changes", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [v, setV] = useState("home");
      return (
        <BottomNavigation
          value={v}
          onValueChange={setV}
          items={[
            { value: "home", label: "Home", icon: dot },
            { value: "inbox", label: "Inbox", icon: dot, badge: 3 },
          ]}
        />
      );
    };
    const { container } = render(<Demo />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Home/ })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: /Inbox, 3 new/ }));
    expect(screen.getByRole("button", { name: /Inbox/ })).toHaveAttribute("aria-current", "page");
    await expectNoA11yViolations(container);
  });
});

describe("MasonryGallery", () => {
  const imgs = [1, 2, 3].map((i) => ({ src: `/p${i}.jpg`, alt: `Photo ${i}`, width: 400, height: 300 + i * 50 }));
  it("opens a lightbox and steps with arrow keys", async () => {
    const user = userEvent.setup();
    render(<MasonryGallery images={imgs} />);
    await user.click(screen.getByRole("button", { name: "Open Photo 2" }));
    const dialog = screen.getByRole("dialog", { name: "Photo 2" });
    expect(within(dialog).getByRole("img", { name: "Photo 2" })).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog", { name: "Photo 3" })).toBeInTheDocument();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("dialog", { name: "Photo 1" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("TimePicker", () => {
  it("24-hour: types hours and minutes into HH:mm", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Field label="Pickup time">
        <TimePicker hourCycle={24} onValueChange={onChange} name="t" />
      </Field>,
    );
    expect(screen.getByRole("group", { name: "Pickup time" })).toBeInTheDocument();
    screen.getByRole("spinbutton", { name: "Hours" }).focus();
    await user.keyboard("1405");
    expect(onChange).toHaveBeenLastCalledWith("14:05");
    expect(container.querySelector<HTMLInputElement>('input[name="t"]')!.value).toBe("14:05");
    await expectNoA11yViolations(container);
  });
  it("12-hour: AM/PM segment and minute steps", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker aria-label="Alarm" hourCycle={12} minuteStep={15} defaultValue="09:00" onValueChange={onChange} locale="en-US" />);
    const minutes = screen.getByRole("spinbutton", { name: "Minutes" });
    minutes.focus();
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("09:15");
    screen.getByRole("spinbutton", { name: "AM/PM" }).focus();
    await user.keyboard("p");
    expect(onChange).toHaveBeenLastCalledWith("21:15");
  });
});

describe("DateRangePicker", () => {
  it("offers presets that fill the range", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker aria-label="Report dates" onValueChange={onChange} locale="en-GB" />);
    await user.click(screen.getByRole("button", { name: "Report dates" }));
    await user.click(screen.getByRole("button", { name: "Last 7 days" }));
    const r = onChange.mock.lastCall![0];
    expect(Math.round((r.to.getTime() - r.from.getTime()) / 86_400_000)).toBe(6);
  });
});

describe("SortableList", () => {
  const Demo = () => {
    const [items, setItems] = useState(["Holo", "Matte", "Vinyl"]);
    return <SortableList label="Finishes" items={items} getKey={(s) => s} getLabel={(s) => s} renderItem={(s) => s} onReorder={setItems} />;
  };
  const order = () => screen.getAllByRole("listitem").map((li) => li.textContent);

  it("reorders with Space + arrows and announces moves", async () => {
    const user = userEvent.setup();
    const { container } = render(<Demo />);
    screen.getByRole("button", { name: "Reorder Holo" }).focus();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Reorder Holo" })).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(order()).toEqual(["Matte", "Vinyl", "Holo"]);
    expect(screen.getByText("Holo moved to position 3 of 3.")).toBeInTheDocument();
    await user.keyboard(" ");
    expect(screen.getByText("Holo dropped at position 3 of 3.")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
  it("Escape puts the item back", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    screen.getByRole("button", { name: "Reorder Matte" }).focus();
    await user.keyboard(" {ArrowUp}");
    expect(order()).toEqual(["Matte", "Holo", "Vinyl"]);
    await user.keyboard("{Escape}");
    expect(order()).toEqual(["Holo", "Matte", "Vinyl"]);
  });
});

describe("PhoneInput", () => {
  it("formats as you type and emits E.164", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Field label="Phone">
        <PhoneInput defaultCountry="AM" locale="en" onValueChange={onChange} />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Phone" });
    await user.type(input, "91234567");
    expect(input).toHaveValue("912 345 67");
    expect(onChange).toHaveBeenLastCalledWith("+37491234567", { country: "AM", national: "91234567" });
    expect(screen.getByRole("button", { name: /^Country calling code: Armenia \+374/ })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
  it("picks a country from the searchable list and keeps the number", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PhoneInput aria-label="Phone" defaultValue="+37491234567" locale="en" onValueChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /Country calling code/ }));
    await user.type(screen.getByRole("combobox", { name: "Search countries…" }), "united states");
    await user.click(screen.getByRole("option", { name: /United States/ }));
    expect(onChange).toHaveBeenLastCalledWith("+191234567", { country: "US", national: "91234567" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
  it("native uses the browser select", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PhoneInput native aria-label="Phone" defaultValue="+37491234567" locale="en" onValueChange={onChange} />);
    expect(screen.getByRole("combobox", { name: "Country calling code" })).toHaveValue("AM");
    await user.selectOptions(screen.getByRole("combobox"), "US");
    expect(onChange).toHaveBeenLastCalledWith("+191234567", { country: "US", national: "91234567" });
  });
  it("groups US numbers the usual way", () => {
    expect(formatNational("2025550123", "1")).toBe("(202) 555-0123");
  });
});

describe("Countdown", () => {
  afterEach(() => vi.useRealTimers());
  it("counts down, summarises once a minute, and completes", () => {
    vi.useFakeTimers({ now: new Date(2026, 0, 1, 12, 0, 0) });
    const onComplete = vi.fn();
    render(<Countdown to={new Date(2026, 0, 1, 12, 1, 2)} units={["minutes", "seconds"]} onComplete={onComplete} completed={<p>Launched!</p>} locale="en" />);
    act(() => vi.advanceTimersByTime(0));
    const timer = screen.getByRole("timer", { name: "Time left" });
    expect(timer).toBeInTheDocument();
    expect(timer).toHaveTextContent("1 minute");
    act(() => vi.advanceTimersByTime(62_000));
    expect(onComplete).toHaveBeenCalledOnce();
    expect(screen.getByText("Launched!")).toBeInTheDocument();
  });
});

describe("Banner", () => {
  afterEach(() => localStorage.clear());
  it("is a named region and remembers being dismissed", async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(<Banner dismissible storageKey="promo-1">New holo packs!</Banner>);
    expect(screen.getByRole("region", { name: "Announcement" })).toHaveTextContent("New holo packs!");
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Dismiss announcement" }));
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    unmount();
    render(<Banner dismissible storageKey="promo-1">New holo packs!</Banner>);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});


describe("SidebarMenuButton asChild", () => {
  it("keeps the icon, label and badge inside your own link", async () => {
    const { SidebarProvider, SidebarMenu, SidebarMenuItem, SidebarMenuButton } = await import("./sidebar");
    render(
      <SidebarProvider shortcut={null}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive icon={<svg data-testid="icon" />} badge={<span>3</span>}>
              <a href="/orders">Orders</a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarProvider>,
    );
    const link = screen.getByRole("link", { name: /Orders/ });
    expect(link).toHaveTextContent("Orders3");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(within(link).getByTestId("icon")).toBeInTheDocument();
  });
});
