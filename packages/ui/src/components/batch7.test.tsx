import { useState } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Calendar, type DateRange } from "./calendar";
import { DateInput } from "./date-input";
import { DatePicker } from "./date-picker";
import { Field } from "./field";
import { Image } from "./image";
import { Item, ItemContent, ItemDescription, ItemTitle } from "./item";
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./navigation-menu";
import { ProgressCircle } from "./progress-circle";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";
import { Steps } from "./steps";
import { Timeline, TimelineItem, TimelineTime, TimelineTitle } from "./timeline";

const nov = (d: number) => new Date(2026, 10, d);

describe("Calendar", () => {
  it("renders a labelled grid in the given locale and picks a day", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar locale="en-GB" defaultMonth={nov(1)} onValueChange={onValueChange} />);
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
    // en-GB weeks start on Monday
    expect(screen.getAllByRole("columnheader")[0]).toHaveAttribute("abbr", "Monday");
    await user.click(screen.getByRole("button", { name: /^Friday,? 27 November 2026$/ }));
    expect(onValueChange).toHaveBeenCalledWith(nov(27));
    expect(screen.getByRole("button", { name: /^Friday,? 27 November 2026$/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("uses Sunday as the first day for en-US", () => {
    render(<Calendar locale="en-US" defaultMonth={nov(1)} />);
    expect(screen.getAllByRole("columnheader")[0]).toHaveAttribute("abbr", "Sunday");
  });

  it("moves with arrow keys across months, and selects with Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar locale="en-GB" defaultValue={nov(30)} onValueChange={onValueChange} />);
    screen.getByRole("button", { name: /^Monday,? 30 November 2026$/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Tuesday,? 1 December 2026$/ })).toHaveFocus();
    await user.keyboard("{PageUp}");
    expect(screen.getByRole("button", { name: /^Sunday,? 1 November 2026$/ })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(nov(1));
  });

  it("respects min/max and disabled days", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        locale="en-GB"
        defaultMonth={nov(1)}
        min={nov(10)}
        isDateDisabled={(d) => d.getDay() === 0}
        onValueChange={onValueChange}
      />,
    );
    const past = screen.getByRole("button", { name: /^Thursday,? 5 November 2026$/ });
    expect(past).toHaveAttribute("aria-disabled", "true");
    await user.click(past);
    await user.click(screen.getByRole("button", { name: /^Sunday,? 15 November 2026$/ }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
  });

  it("selects a range in either order", async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [r, setR] = useState<DateRange>({ from: null, to: null });
      return (
        <>
          <Calendar mode="range" locale="en-GB" defaultMonth={nov(1)} value={r} onValueChange={setR} />
          <output>{r.from?.getDate() ?? "-"}–{r.to?.getDate() ?? "-"}</output>
        </>
      );
    };
    render(<Demo />);
    await user.click(screen.getByRole("button", { name: /^Friday,? 20 November 2026$/ }));
    await user.click(screen.getByRole("button", { name: /^Tuesday,? 10 November 2026$/ }));
    expect(screen.getByText("10–20")).toBeInTheDocument();
    const middle = screen.getByRole("button", { name: /^Sunday,? 15 November 2026$/ }).closest("td");
    expect(middle).toHaveAttribute("aria-selected", "true");
  });

  it("has no axe violations", async () => {
    const { container } = render(<Calendar locale="en-GB" defaultMonth={nov(1)} defaultValue={nov(5)} />);
    await expectNoA11yViolations(container);
  });
});

describe("DatePicker", () => {
  it("opens a calendar from its Field-labelled button and shows the picked date", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Delivery date">
        <DatePicker locale="en-GB" defaultValue={nov(3)} onValueChange={onValueChange} />
      </Field>,
    );
    const trigger = screen.getByRole("button", { name: /Delivery date/ });
    expect(trigger).toHaveTextContent("3 Nov 2026");
    await user.click(trigger);
    const grid = await screen.findByRole("grid", { name: "November 2026" });
    await user.click(within(grid).getByRole("button", { name: /^Wednesday,? 25 November 2026$/ }));
    expect(onValueChange).toHaveBeenCalledWith(nov(25));
    await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent("25 Nov 2026");
  });
});

describe("DateInput", () => {
  it("orders segments by locale and builds a date from typed digits", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Field label="Birthday">
        <DateInput locale="en-GB" onValueChange={onValueChange} />
      </Field>,
    );
    expect(screen.getByRole("group", { name: "Birthday" })).toBeInTheDocument();
    const segs = screen.getAllByRole("spinbutton");
    expect(segs.map((s) => s.getAttribute("aria-label"))).toEqual(["Day", "Month", "Year"]);
    segs[0]!.focus();
    await user.keyboard("27112026");
    expect(onValueChange).toHaveBeenLastCalledWith(nov(27));
    expect(segs[2]).toHaveFocus();
  });

  it("puts month first for en-US and steps with arrows", async () => {
    const user = userEvent.setup();
    render(<DateInput aria-label="Date" locale="en-US" defaultValue={nov(27)} />);
    const segs = screen.getAllByRole("spinbutton");
    expect(segs.map((s) => s.getAttribute("aria-label"))).toEqual(["Month", "Day", "Year"]);
    segs[0]!.focus();
    await user.keyboard("{ArrowUp}");
    expect(segs[0]).toHaveAttribute("aria-valuenow", "12");
  });

  it("does not emit a date for impossible days", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateInput aria-label="Date" locale="en-GB" onValueChange={onValueChange} />);
    screen.getAllByRole("spinbutton")[0]!.focus();
    await user.keyboard("31022026");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });
});

describe("Steps & Timeline", () => {
  it("marks done, current and upcoming steps", async () => {
    const user = userEvent.setup();
    const onStepClick = vi.fn();
    render(<Steps current={1} onStepClick={onStepClick} steps={[{ title: "Design" }, { title: "Print" }, { title: "Ship" }]} />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).toHaveTextContent("Design (completed)");
    await user.click(screen.getByRole("button", { name: /Design, completed/ }));
    expect(onStepClick).toHaveBeenCalledWith(0);
  });

  it("Timeline uses a list with machine-readable times", () => {
    render(
      <Timeline>
        <TimelineItem>
          <TimelineTitle>Pack shipped</TimelineTitle>
          <TimelineTime dateTime="2026-11-27">27 Nov</TimelineTime>
        </TimelineItem>
      </Timeline>,
    );
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("27 Nov")).toHaveAttribute("datetime", "2026-11-27");
  });
});

describe("Item, Image, ProgressCircle", () => {
  it("Item renders as a link with asChild", () => {
    render(
      <Item asChild variant="sticker">
        <a href="/packs/1">
          <ItemContent>
            <ItemTitle>Summer stickers</ItemTitle>
            <ItemDescription>12 stickers</ItemDescription>
          </ItemContent>
        </a>
      </Item>,
    );
    expect(screen.getByRole("link", { name: /Summer stickers/ })).toHaveAttribute("href", "/packs/1");
  });

  it("Image shows a named fallback when the file fails", () => {
    render(<Image src="/nope.png" alt="A smug cat" frame="snapshot" caption="Mochi" />);
    fireEvent.error(screen.getByRole("img", { name: "A smug cat" }));
    expect(screen.getByRole("img", { name: "A smug cat" }).tagName).toBe("SPAN");
    expect(screen.getByText("Mochi")).toBeInTheDocument();
  });

  it("ProgressCircle reports its value", () => {
    render(<ProgressCircle aria-label="Upload" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveTextContent("40%");
  });
});

describe("NavigationMenu & Sidebar", () => {
  it("NavigationMenu opens a panel of links", async () => {
    const user = userEvent.setup();
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Stickers</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuCard href="/animals" title="Animals">Cats, foxes, otters</NavigationMenuCard>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    const trigger = screen.getByRole("button", { name: "Stickers" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByRole("link", { name: /Animals/ })).toHaveAttribute("href", "/animals");
  });

  it("Sidebar collapses to a rail and keeps names via sr-only text", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar label="Studio">
          <SidebarContent>
            <SidebarGroup label="Main">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>Home</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <SidebarTrigger />
        </SidebarInset>
      </SidebarProvider>,
    );
    const aside = screen.getByRole("complementary", { name: "Studio" });
    expect(aside).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(aside).toHaveAttribute("data-state", "collapsed");
    expect(screen.getByRole("button", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");
  });
});
