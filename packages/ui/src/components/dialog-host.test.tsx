import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { describe, expect, it } from "vitest";
import { ask, BarList, BarSegment, DialogContent, DialogHost, DialogTitle, DrawerContent, DrawerTitle, EnvironmentProvider, openDialog, PieChart } from "../index";

describe("dialogs from code", () => {
  it("opens a drawer too", async () => {
    const user = userEvent.setup();
    render(<DialogHost />);
    let answer!: Promise<number | undefined>;
    act(() => void (answer = openDialog<number>((close) => <DrawerContent aria-describedby={undefined}><DrawerTitle>Bag</DrawerTitle><button onClick={() => close(3)}>Three</button></DrawerContent>)));
    expect(screen.getByRole("dialog", { name: "Bag" })).toBeInTheDocument();
    await user.click(screen.getByText("Three"));
    expect(await answer).toBe(3);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("says so when there's no host", async () => {
    await expect(ask({ title: "Sure?" })).rejects.toThrow("<DialogHost />");
  });

  it("ask answers yes, no and Escape, and gives focus back", async () => {
    const user = userEvent.setup();
    const answers: boolean[] = [];
    render(<StrictMode><button onClick={async () => answers.push(await ask({ title: "Delete it?", description: "For good.", action: "Delete", cancel: "Keep it", tone: "danger" }))}>Go</button><DialogHost /></StrictMode>);
    const go = screen.getByText("Go");
    for (const press of [() => user.click(screen.getByText("Delete")), () => user.click(screen.getByText("Keep it")), () => user.keyboard("{Escape}")]) {
      await user.click(go);
      expect(screen.getByRole("alertdialog", { name: "Delete it?" })).toHaveAccessibleDescription("For good.");
      await press();
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      await waitFor(() => expect(go).toHaveFocus());
    }
    expect(answers).toEqual([true, false, false]);
  });

  it("openDialog hands back a value, or undefined when dismissed, and can stack", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<><DialogHost /><DialogHost /></>);
    const pick = () => openDialog<string>((close) => <DialogContent aria-describedby={undefined}><DialogTitle>Pick</DialogTitle><button onClick={() => close("tea")}>Tea</button><button onClick={async () => (await ask({ title: "Really?" })) && close("coffee")}>Coffee</button></DialogContent>);
    let answer!: Promise<string | undefined>;
    act(() => void (answer = pick()));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    await user.click(screen.getByText("Tea"));
    expect(await answer).toBe("tea");
    act(() => void (answer = pick()));
    await user.click(await screen.findByText("Coffee"));
    await user.click(screen.getByText("OK"));
    expect(await answer).toBe("coffee");
    act(() => void (answer = pick()));
    await user.keyboard("{Escape}");
    expect(await answer).toBeUndefined();
    act(() => void (answer = pick()));
    unmount();
    expect(await answer).toBeUndefined();
  });
});

describe("inside a shadow root", () => {
  it("a dialog gives focus back to its button", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    const app = document.createElement("div");
    const overlays = document.createElement("div");
    shadow.append(app, overlays);
    render(<EnvironmentProvider portalContainer={overlays}><button>Open</button><DialogHost /></EnvironmentProvider>, { container: app });
    const button = app.querySelector("button")!;
    button.focus();
    let answer!: Promise<unknown>;
    act(() => void (answer = openDialog((close) => <DialogContent aria-describedby={undefined}><DialogTitle>Hi</DialogTitle><button id="done" onClick={() => close()}>Done</button></DialogContent>)));
    act(() => overlays.querySelector<HTMLElement>("#done")!.click());
    await answer;
    await waitFor(() => expect(shadow.activeElement).toBe(button));
    host.remove();
  });
});

describe("charts for parts and ranks", () => {
  const seven = Array.from({ length: 7 }, (_, i) => ({ label: `P${i}`, value: i + 1 }));

  it("PieChart names every part and folds the small ones", () => {
    render(<PieChart title="Pay" locale="en-US" data={seven} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(/Pay\. P6 25%.*Other 21.4%/);
    expect(document.querySelectorAll("svg path")).toHaveLength(5);
  });

  it("PieChart copes with one part and with none", () => {
    const { rerender, container } = render(<PieChart title="Pay" data={[{ label: "Card", value: 3 }, { label: "Cash", value: 0 }]} />);
    expect(container.querySelectorAll("svg circle")).toHaveLength(1);
    rerender(<PieChart title="Pay" data={[]} />);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("BarSegment shows what's free and reads by arrow key", async () => {
    const user = userEvent.setup();
    render(<BarSegment title="Disk" max={100} data={[{ label: "Photos", value: 40 }, { label: "Apps", value: 20 }]} locale="en-US" />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Disk. Photos 40, Apps 20, Free 40.");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getAllByRole("status").map((s) => s.textContent)).toContain("Photos 40%");
  });

  it("BarList ranks, links and opens up", async () => {
    const user = userEvent.setup();
    render(<BarList title="Pages" limit={2} data={[{ label: "/b", value: 5 }, { label: "/a", value: 10, href: "/a" }, { label: "/c", value: 1 }]} />);
    expect(screen.getAllByRole("listitem").map((l) => l.textContent)).toEqual(["/a10", "/b5"]);
    expect(screen.getByRole("link", { name: "/a" })).toHaveAttribute("href", "/a");
    await user.click(screen.getByRole("button", { name: "Show 1 more" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});
