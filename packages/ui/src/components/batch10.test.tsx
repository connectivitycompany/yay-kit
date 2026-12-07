import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { ActionBar } from "./action-bar";
import { Button } from "./button";
import { Attachment, Marker, Message, MessageScroller, Questionnaire, Trace } from "./chat";
import { Listbox } from "./listbox";
import { ConfettiButton, PeelReveal, Stamp, Sticker, confetti } from "./originals";
import { Prose } from "./prose";
import { TreeView, type TreeNode } from "./tree-view";

describe("YaYKit originals", () => {
  it("Sticker and Stamp render their content", () => {
    render(
      <>
        <Sticker peel tilt="left">Hello</Sticker>
        <Stamp tone="approved">Approved</Stamp>
      </>,
    );
    expect(screen.getByText("Hello")).toHaveAttribute("data-slot", "sticker");
    expect(screen.getByText("Approved")).toHaveAttribute("data-slot", "stamp");
  });

  it("confetti adds decorative pieces and cleans up; skips under reduced motion", async () => {
    vi.useFakeTimers();
    confetti({ count: 10 });
    const layer = document.querySelector("[data-slot=confetti]");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer?.children).toHaveLength(10);
    vi.advanceTimersByTime(2000);
    expect(document.querySelector("[data-slot=confetti]")).toBeNull();

    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...mm(q), matches: q.includes("reduce") })) as typeof window.matchMedia;
    confetti();
    expect(document.querySelector("[data-slot=confetti]")).toBeNull();
    window.matchMedia = mm;
    vi.useRealTimers();
  });

  it("ConfettiButton still runs its onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ConfettiButton onClick={onClick}>Celebrate</ConfettiButton>);
    await user.click(screen.getByRole("button", { name: "Celebrate" }));
    expect(onClick).toHaveBeenCalled();
  });

  it("PeelReveal hides content until peeled, then focuses it", async () => {
    const user = userEvent.setup();
    const onReveal = vi.fn();
    // jsdom has no animations, so behave like reduced motion (reveal at once)
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...mm(q), matches: true })) as typeof window.matchMedia;
    render(<PeelReveal onReveal={onReveal} cover="Peel me">Code: YAY-42</PeelReveal>);
    expect(screen.getByText("Code: YAY-42").closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
    await user.click(screen.getByRole("button", { name: "Peel to reveal" }));
    expect(onReveal).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByText("Code: YAY-42")).toHaveFocus());
    expect(screen.queryByRole("button", { name: "Peel to reveal" })).not.toBeInTheDocument();
    window.matchMedia = mm;
  });
});

describe("Chat & AI", () => {
  it("Message, Marker and Attachment are semantic and pass axe", async () => {
    const { container } = render(
      <div>
        <Marker tone="new">New messages</Marker>
        <Message author="Ani" meta={<time dateTime="2026-11-28T09:14">09:14</time>}>Hi! 👋</Message>
        <Message side="end">Hello back</Message>
        <Attachment name="sheet.png" size={1_200_000} />
        <Attachment name="big.mov" progress={40} />
      </div>,
    );
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("separator", { name: "New messages" })).toBeInTheDocument();
    expect(screen.getByText("1.2 MB")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Uploading big.mov" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("MessageScroller is a named log", () => {
    render(
      <MessageScroller label="Chat with Ani">
        <Message>One</Message>
      </MessageScroller>,
    );
    expect(screen.getByRole("log", { name: "Chat with Ani" })).toHaveAttribute("aria-live", "polite");
  });

  it("Questionnaire walks through steps and returns answers", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <Questionnaire
        onComplete={onComplete}
        questions={[
          { id: "finish", title: "Which finish?", type: "single", options: [{ value: "matte", label: "Matte" }, { value: "holo", label: "Holo" }] },
          { id: "extras", title: "Any extras?", type: "multiple", options: [{ value: "gift", label: "Gift wrap" }, { value: "eco", label: "Eco" }] },
          { id: "note", title: "Anything else?", type: "text", required: false },
        ]}
      />,
    );
    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
    const next = screen.getByRole("button", { name: "Next" });
    expect(next).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Holo" }));
    await user.click(next);
    expect(screen.getByRole("heading", { name: "Any extras?" })).toHaveFocus();
    await user.click(screen.getByRole("checkbox", { name: "Gift wrap" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Finish" }));
    expect(onComplete).toHaveBeenCalledWith({ finish: "holo", extras: ["gift"] });
  });

  it("Trace announces each step's status and expands details", async () => {
    const user = userEvent.setup();
    render(
      <Trace
        steps={[
          { id: "1", title: "Searched packs", status: "done", duration: "0.4 s", detail: "query: cats" },
          { id: "2", title: "Writing reply", status: "running" },
          { id: "3", title: "Send", status: "pending" },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText(", Done")).toHaveClass("sr-only");
    const toggle = screen.getByRole("button", { name: /Searched packs/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(screen.getByText("query: cats")).toBeVisible();
  });
});

describe("Listbox", () => {
  it("single: arrows + Enter pick, typing jumps", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Listbox
        label="Finish"
        onValueChange={onValueChange}
        options={[
          { value: "matte", label: "Matte" },
          { value: "glossy", label: "Glossy" },
          { value: "clear", label: "Clear", disabled: true },
          { value: "holo", label: "Holographic" },
        ]}
      />,
    );
    const lb = screen.getByRole("listbox", { name: "Finish" });
    lb.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("glossy");
    await user.keyboard("{ArrowDown}");
    // disabled "Clear" is skipped
    expect(document.getElementById(lb.getAttribute("aria-activedescendant")!)).toHaveTextContent("Holographic");
    await user.keyboard("m");
    expect(document.getElementById(lb.getAttribute("aria-activedescendant")!)).toHaveTextContent("Matte");
  });

  it("multiple: Space toggles several", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [v, setV] = useState<string[]>([]);
      return (
        <>
          <Listbox label="Tags" multiple value={v} onValueChange={setV} options={[{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }]} />
          <output>{v.join(",") || "none"}</output>
        </>
      );
    }
    render(<Demo />);
    const lb = screen.getByRole("listbox", { name: "Tags" });
    expect(lb).toHaveAttribute("aria-multiselectable", "true");
    lb.focus();
    await user.keyboard(" {ArrowDown} ");
    expect(screen.getByText("a,b")).toBeInTheDocument();
    expect(screen.getAllByRole("option", { selected: true })).toHaveLength(2);
  });
});

describe("TreeView", () => {
  const nodes: TreeNode[] = [
    { id: "animals", label: "Animals", children: [{ id: "cats", label: "Cats" }, { id: "foxes", label: "Foxes" }] },
    { id: "food", label: "Food", children: [{ id: "pizza", label: "Pizza" }] },
    { id: "words", label: "Words" },
  ];

  it("follows the tree keyboard pattern", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TreeView label="Sticker folders" nodes={nodes} onSelect={onSelect} />);
    const tree = screen.getByRole("tree", { name: "Sticker folders" });
    const animals = within(tree).getByRole("treeitem", { name: "Animals" });
    expect(animals).toHaveAttribute("aria-expanded", "false");
    expect(animals).toHaveAttribute("aria-level", "1");
    await user.tab();
    expect(animals).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(animals).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    const cats = screen.getByRole("treeitem", { name: "Cats" });
    expect(cats).toHaveFocus();
    expect(cats).toHaveAttribute("aria-level", "2");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("cats", expect.objectContaining({ label: "Cats" }));
    await user.keyboard("{ArrowLeft}");
    expect(animals).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("treeitem", { name: "Words" })).toHaveFocus();
    // type-to-jump wraps around: "f" finds Foxes (Animals is still open) before Food
    await user.keyboard("f");
    expect(screen.getByRole("treeitem", { name: "Foxes" })).toHaveFocus();
    await user.keyboard("{End}foo");
    expect(screen.getByRole("treeitem", { name: /Food/ })).toHaveFocus();
  });
});

describe("ActionBar & Prose", () => {
  it("ActionBar is a toolbar with roving focus and Escape to close", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <ActionBar open inline title="3 selected" onClose={onClose}>
        <Button size="sm" variant="paper">Move</Button>
        <Button size="sm">Delete</Button>
      </ActionBar>,
    );
    expect(screen.getByRole("toolbar", { name: "Selection actions" })).toBeInTheDocument();
    await user.tab();
    expect(screen.getByRole("button", { name: "Move" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Delete" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  it("Prose wraps long-form content without changing semantics", async () => {
    const { container } = render(
      <Prose>
        <h2>Care guide</h2>
        <p>Peel slowly.</p>
        <ul><li>Keep dry</li></ul>
      </Prose>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Care guide" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
