import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { AgentCrew, AgentPlan, AnswerActions, AssistantDock, DictationBar, MemoryList, PictureMaker, PromptBlanks, SourceList, SureText, TonePad, VoiceOrb, type MemoryItem } from "./ai-studio";

afterEach(() => vi.useRealTimers());
const steps = [{ id: "a", title: "Look" }, { id: "b", title: "Book" }, { id: "c", title: "Tell" }];

describe("ai studio", () => {
  it("VoiceOrb is named after what it's doing", async () => {
    const { container, rerender } = render(<VoiceOrb />);
    expect(screen.getByRole("img", { name: "Ready" })).toBeInTheDocument();
    rerender(<VoiceOrb state="listening" level={0.5} labels={{ listening: "Ich höre zu" }} />);
    expect(screen.getByRole("img", { name: "Ich höre zu" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("DictationBar starts, counts, stops and throws away", () => {
    vi.useFakeTimers();
    const start = vi.fn(), stop = vi.fn(), cancel = vi.fn();
    const { rerender } = render(<DictationBar listening={false} onStart={start} onStop={stop} onCancel={cancel} />);
    fireEvent.click(screen.getByRole("button", { name: "Speak" }));
    expect(start).toHaveBeenCalled();
    rerender(<DictationBar listening level={0.6} text="Hello" onStart={start} onStop={stop} onCancel={cancel} />);
    act(() => void vi.advanceTimersByTime(3200));
    expect(screen.getByText("0:03")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Stop and use it" }));
    fireEvent.click(screen.getByRole("button", { name: "Throw it away" }));
    expect(stop).toHaveBeenCalledTimes(1);
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("AgentPlan runs only the steps that were left in, then shows how it's going", async () => {
    const user = userEvent.setup(), start = vi.fn(), stop = vi.fn();
    const { container, rerender } = render(<AgentPlan title="Trip" steps={steps} onStart={start} />);
    await user.click(screen.getByRole("checkbox", { name: "Book" }));
    await user.click(screen.getByRole("button", { name: "Do these 2 steps" }));
    expect(start).toHaveBeenCalledWith(["a", "c"]);
    await expectNoA11yViolations(container);
    rerender(<AgentPlan title="Trip" started steps={[{ ...steps[0]!, status: "done" }, { ...steps[1]!, status: "skipped" }, { ...steps[2]!, status: "doing" }]} onStop={stop} />);
    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 done");
    expect(container.querySelector("[aria-current=step]")).toHaveTextContent("Tell");
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(stop).toHaveBeenCalled();
  });

  it("AgentCrew puts the ones that need you first", async () => {
    const user = userEvent.setup(), open = vi.fn();
    const { container } = render(<AgentCrew agents={[{ id: "1", name: "Ada", job: "x", status: "working", progress: 40 }, { id: "2", name: "Ben", job: "y", status: "waiting", note: "Yes or no?" }]} onOpen={open} />);
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Ben");
    expect(screen.getByRole("status")).toHaveTextContent("1 working, 1 waiting for you");
    await user.click(screen.getByRole("button", { name: "Answer: Ben" }));
    expect(open).toHaveBeenCalledWith("2");
    await expectNoA11yViolations(container);
  });

  it("PictureMaker can only be picked from when it's done", async () => {
    const user = userEvent.setup(), pick = vi.fn();
    const pictures = [{ id: "a", label: "Morning", picture: <svg viewBox="0 0 1 1" /> }, { id: "b", label: "Night", picture: <svg viewBox="0 0 1 1" /> }];
    const { container, rerender } = render(<PictureMaker prompt="A house" progress={40} pictures={pictures} onPick={pick} onStop={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Morning" })).toBeNull();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<PictureMaker prompt="A house" progress={100} pictures={pictures} value="b" onPick={pick} />);
    expect(screen.getByRole("status")).toHaveTextContent("2 pictures are ready");
    expect(screen.getByRole("button", { name: "Night" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Morning" }));
    expect(pick).toHaveBeenCalledWith("a");
    await expectNoA11yViolations(container);
  });

  it("SourceList links open in a new tab and say so", async () => {
    const { container } = render(<SourceList open sources={[{ id: "1", title: "Bread", site: "bread.example", href: "https://example.com/", quote: "Cut side down." }, { id: "2", title: "Notes", site: "Notes" }]} />);
    expect(screen.getByRole("link", { name: /Bread\s*\(opens in a new tab\)/ })).toHaveAttribute("target", "_blank");
    expect(screen.getByText("2 sources")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("AnswerActions asks why once, takes a vote back, copies and steps through versions", async () => {
    const user = userEvent.setup(), vote = vi.fn(), go = vi.fn();
    const { container } = render(<AnswerActions text="Hi" onVote={vote} version={1} versions={2} onVersionChange={go} />);
    await user.click(screen.getByRole("button", { name: "Bad answer" }));
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("button", { name: "Too long" }));
    expect(vote).toHaveBeenLastCalledWith("bad", "Too long");
    expect(screen.queryByRole("group", { name: /wrong/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Bad answer" }));
    expect(vote).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("button", { name: "Previous version" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next version" }));
    expect(go).toHaveBeenCalledWith(2);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByText("Copied")).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe("Hi");
  });

  it("PromptBlanks waits for every blank, then hands over the sentence", async () => {
    const user = userEvent.setup(), submit = vi.fn();
    const { container } = render(<PromptBlanks template="A {tone} note to {who}." blanks={{ tone: { label: "Tone", options: ["kind", "firm"] }, who: { label: "To whom" } }} onSubmit={submit} />);
    await user.click(screen.getByRole("button", { name: "Write it" }));
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "To whom" })).toHaveFocus();
    await user.keyboard("Mia");
    await user.selectOptions(screen.getByRole("combobox", { name: "Tone" }), "firm");
    await user.click(screen.getByRole("button", { name: "Write it" }));
    expect(submit).toHaveBeenCalledWith("A firm note to Mia.", { tone: "firm", who: "Mia" });
    await expectNoA11yViolations(container);
  });

  it("AssistantDock opens, closes with Escape and gives the focus back", async () => {
    const user = userEvent.setup();
    const { container } = render(<AssistantDock name="Pip" unread={2} footer={<input aria-label="Ask" />}><p>Hello</p></AssistantDock>);
    const button = screen.getByRole("button", { name: "Pip, 2 new" });
    await user.click(button);
    expect(screen.getByRole("dialog", { name: "Pip" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole("textbox", { name: "Ask" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("SureText says why a part is shaky", async () => {
    const user = userEvent.setup();
    const { container } = render(<SureText parts={[{ text: "Built in 1872 " }, { text: "by forty people", sure: 0.3, note: "No source." }, { text: " and lit", sure: 0.95 }]} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "by forty people (A guess)" }));
    expect(screen.getByRole("status")).toHaveTextContent("A guess. No source.");
    await expectNoA11yViolations(container);
  });

  it("MemoryList corrects, forgets and brings back", async () => {
    const user = userEvent.setup();
    const Kept = () => { const [items, set] = useState<MemoryItem[]>([{ id: "1", text: "Likes tea" }, { id: "2", text: "Has a dog" }]); return <MemoryList items={items} onItemsChange={set} remembering onRememberingChange={vi.fn()} />; };
    const { container } = render(<Kept />);
    await user.click(screen.getByRole("button", { name: "Change: Likes tea" }));
    const field = screen.getByRole("textbox", { name: "What to remember" });
    await user.clear(field);
    await user.type(field, "Likes coffee{Enter}");
    expect(screen.getByText("Likes coffee")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Forget: Likes coffee" }));
    expect(screen.queryByText("Likes coffee")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Forgot “Likes coffee”");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Likes coffee");
    await expectNoA11yViolations(container);
  });

  it("TonePad moves with its two sliders and describes itself", async () => {
    const change = vi.fn();
    const { container } = render(<TonePad defaultValue={{ formal: 0.1, long: 0.1 }} onValueChange={change} />);
    expect(screen.getByText("Relaxed, short")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider", { name: "How formal" }), { target: { value: "90" } });
    expect(change).toHaveBeenLastCalledWith({ formal: 0.9, long: 0.1 });
    expect(screen.getByRole("slider", { name: "How formal" })).toHaveAttribute("aria-valuetext", "Formal");
    await expectNoA11yViolations(container);
  });
});
