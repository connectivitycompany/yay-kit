import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { Calendar } from "./calendar";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";
import { FormatByte, FormatNumber, LocaleProvider, DirectionProvider, formatByte } from "./i18n";
import { Icon } from "./icon";
import { AspectRatio, Bleed, Box, Center, Container, Flex, Float, Grid, Group, Stack, Wrap } from "./layout";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable";
import { LinkBox, LinkOverlay } from "./typography";
import { Checkmark, ClientOnly, EnvironmentProvider, For, Presence, Radiomark, Show, Theme } from "./utilities";

describe("Layout primitives", () => {
  it("render the right elements and styles", () => {
    const { container } = render(
      <Container size="sm">
        <Box as="section" aria-label="Box">box</Box>
        <Center absolute>c</Center>
        <Flex gap={4} align="center" justify="between">f</Flex>
        <Grid minChildWidth="12rem">g</Grid>
        <Wrap>w</Wrap>
        <Group attached>gr</Group>
        <Bleed inline={6}>b</Bleed>
        <AspectRatio ratio={16 / 9}>a</AspectRatio>
      </Container>,
    );
    expect(screen.getByRole("region", { name: "Box" }).tagName).toBe("SECTION");
    const flex = container.querySelector("[data-slot=flex]") as HTMLElement;
    expect(flex.style.gap).toBe("calc(var(--spacing) * 4)");
    expect(flex.style.justifyContent).toBe("space-between");
    expect((container.querySelector("[data-slot=grid]") as HTMLElement).style.gridTemplateColumns).toContain("auto-fill");
    expect((container.querySelector("[data-slot=bleed]") as HTMLElement).style.marginInline).toBe("calc(calc(var(--spacing) * 6) * -1)");
  });

  it("Stack puts a hidden cut line between children", () => {
    const { container } = render(
      <Stack separator>
        <span>One</span>
        <span>Two</span>
        <span>Three</span>
      </Stack>,
    );
    expect(container.querySelectorAll("[data-slot=stack] > [aria-hidden=true]")).toHaveLength(2);
  });

  it("Float pins to a corner using logical insets", () => {
    const { container } = render(
      <div style={{ position: "relative" }}>
        <Float placement="top-end" offset="4px">•</Float>
      </div>,
    );
    const f = container.querySelector("[data-slot=float]") as HTMLElement;
    expect(f.style.insetInlineEnd).toBe("4px");
    expect(f.style.insetBlockStart).toBe("4px");
  });
});

describe("Resizable", () => {
  function Demo() {
    return (
      <ResizablePanelGroup direction="horizontal" style={{ width: 1000 }}>
        <ResizablePanel defaultSize={30} minSize={20} maxSize={60} label="Sidebar">Side</ResizablePanel>
        <ResizableHandle withGrip />
        <ResizablePanel>Main</ResizablePanel>
      </ResizablePanelGroup>
    );
  }

  it("is a keyboard-operable separator that clamps to min/max", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const handle = await screen.findByRole("separator", { name: "Resize Sidebar" });
    await waitFor(() => expect(handle).toHaveAttribute("aria-valuenow", "30"));
    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(handle).toHaveAttribute("aria-valuenow", "35");
    await user.keyboard("{Shift>}{ArrowRight}{ArrowRight}{/Shift}");
    expect(handle).toHaveAttribute("aria-valuenow", "60");
    await user.keyboard("{Home}");
    expect(handle).toHaveAttribute("aria-valuenow", "20");
    expect(handle).toHaveAttribute("aria-valuemin", "20");
  });

  it("collapsible panels keep their minimum, and only Enter collapses / restores", async () => {
    const user = userEvent.setup();
    render(
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={30} minSize={20} collapsible label="Sidebar">Side</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Main</ResizablePanel>
      </ResizablePanelGroup>,
    );
    const handle = await screen.findByRole("separator", { name: "Resize Sidebar" });
    await waitFor(() => expect(handle).toHaveAttribute("aria-valuenow", "30"));
    handle.focus();
    await user.keyboard("{Home}");
    expect(handle).toHaveAttribute("aria-valuenow", "20");
    await user.keyboard("{Enter}");
    expect(handle).toHaveAttribute("aria-valuenow", "0");
    await user.keyboard("{Enter}");
    expect(handle).toHaveAttribute("aria-valuenow", "20");
  });
});

describe("Utilities", () => {
  it("Show and For render conditionally with fallbacks", () => {
    render(
      <>
        <Show when={false} fallback={<p>Nothing yet</p>}>
          <p>Hidden</p>
        </Show>
        <Show when={{ name: "Amy" }}>{(u) => <p>Hi {u.name}</p>}</Show>
        <For each={[]} fallback={<p>No packs</p>}>{(x: string) => <p>{x}</p>}</For>
        <For each={["a", "b"]}>{(x) => <p key={x}>item {x}</p>}</For>
      </>,
    );
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();
    expect(screen.getByText("Hi Amy")).toBeInTheDocument();
    expect(screen.getByText("No packs")).toBeInTheDocument();
    expect(screen.getAllByText(/item/)).toHaveLength(2);
  });

  it("ClientOnly renders in the browser", () => {
    render(<ClientOnly fallback="server">client</ClientOnly>);
    expect(screen.getByText("client")).toBeInTheDocument();
  });

  it("Presence unmounts after exit (no animation in jsdom → immediately)", () => {
    function Demo() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen((o) => !o)}>toggle</button>
          <Presence present={open}>
            <div>Panel</div>
          </Presence>
        </>
      );
    }
    render(<Demo />);
    expect(screen.getByText("Panel")).toHaveAttribute("data-state", "open");
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.queryByText("Panel")).not.toBeInTheDocument();
  });

  it("Theme scopes data-theme and portals overlays inside itself", async () => {
    const user = userEvent.setup();
    render(
      <Theme appearance="dark">
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>Inside</DialogTitle>
            <DialogDescription>Dark too</DialogDescription>
          </DialogContent>
        </Dialog>
      </Theme>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.closest("[data-theme]")).toHaveAttribute("data-theme", "dark");
  });

  it("EnvironmentProvider sends overlays to a custom container", async () => {
    const user = userEvent.setup();
    const host = document.createElement("div");
    host.id = "host";
    document.body.appendChild(host);
    render(
      <EnvironmentProvider portalContainer={host}>
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent>
            <DialogTitle>In the host</DialogTitle>
            <DialogDescription>x</DialogDescription>
          </DialogContent>
        </Dialog>
      </EnvironmentProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(host).toContainElement(await screen.findByRole("dialog"));
    host.remove();
  });

  it("Checkmark and Radiomark are decorative", () => {
    const { container } = render(
      <>
        <Checkmark checked />
        <Radiomark checked />
      </>,
    );
    expect(container.querySelectorAll("[aria-hidden=true]")).toHaveLength(2);
  });
});

describe("Internationalization", () => {
  it("LocaleProvider changes Calendar and formatters", () => {
    render(
      <LocaleProvider locale="de-DE">
        <Calendar defaultMonth={new Date(2026, 10, 1)} />
        <FormatNumber value={1234.5} style="currency" currency="EUR" />
        <FormatByte value={1_500_000} />
      </LocaleProvider>,
    );
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
    expect(screen.getByText(/1\.234,50\s€/)).toBeInTheDocument();
    expect(screen.getByText("1,5 MB")).toBeInTheDocument();
  });

  it("formatByte handles bits and long units", () => {
    expect(formatByte(2_000_000, "en", "bit", "long")).toBe("2 megabits");
    expect(formatByte(999, "en")).toBe("999 byte");
  });

  it("DirectionProvider sets dir for CSS and components", () => {
    const { container } = render(<DirectionProvider dir="rtl">مرحبا</DirectionProvider>);
    expect(container.firstChild).toHaveAttribute("dir", "rtl");
  });
});

describe("Icon & LinkOverlay", () => {
  it("Icon is decorative without a label and an image with one", () => {
    const svg = <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /></svg>;
    const { container } = render(
      <>
        <Icon>{svg}</Icon>
        <Icon label="Verified" sticker tone="mint">{svg}</Icon>
      </>,
    );
    expect(screen.getByRole("img", { name: "Verified" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=icon][aria-hidden=true]")).toBeInTheDocument();
  });

  it("LinkBox exposes one link plus nested links, and passes axe", async () => {
    const { container } = render(
      <LinkBox>
        <h3>
          <LinkOverlay href="/packs/summer">Summer stickers</LinkOverlay>
        </h3>
        <p>
          by <a href="/u/amy">Amy</a>
        </p>
      </LinkBox>,
    );
    expect(screen.getByRole("link", { name: "Summer stickers" })).toHaveAttribute("href", "/packs/summer");
    expect(screen.getByRole("link", { name: "Amy" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});

