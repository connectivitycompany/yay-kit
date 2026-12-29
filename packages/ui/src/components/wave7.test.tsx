import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { BlockEditor, blocksToText, type Block } from "./block-editor";
import { CallControls, VideoTile, type CallControl } from "./call";

const Editor = ({ start, spy }: { start: Block[]; spy?: (b: Block[]) => void }) => {
  const [b, setB] = useState(start);
  return <BlockEditor label="Launch plan" value={b} onValueChange={(x) => { setB(x); spy?.(x); }} />;
};

describe("BlockEditor", () => {
  it("turns '# ' into a heading and Enter makes a new block", async () => {
    const user = userEvent.setup();
    let last: Block[] = [];
    render(<Editor start={[{ id: "a", type: "p", text: "" }]} spy={(b) => (last = b)} />);
    await user.click(screen.getByRole("textbox", { name: "Text" }));
    await user.keyboard("# ");
    expect(screen.getByRole("textbox", { name: "Heading 1" })).toHaveFocus();
    await user.keyboard("Plan{Enter}Hello");
    expect(last.map((x) => [x.type, x.text])).toEqual([["h1", "Plan"], ["p", "Hello"]]);
  });

  it("opens the / menu, picks with arrows, and announces the change", async () => {
    const user = userEvent.setup();
    const { container } = render(<Editor start={[{ id: "a", type: "p", text: "" }]} />);
    await user.click(screen.getByRole("textbox", { name: "Text" }));
    await user.keyboard("/to");
    expect(screen.getByRole("listbox", { name: "Turn into" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /To-do/ })).toHaveAttribute("aria-selected", "true");
    await expectNoA11yViolations(container);
    await user.keyboard("{Enter}");
    expect(screen.getByRole("checkbox", { name: /Done/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Turned into To-do");
  });

  it("lists continue on Enter, end on an empty item, and Backspace joins blocks", async () => {
    const user = userEvent.setup();
    let last: Block[] = [];
    render(<Editor start={[{ id: "a", type: "p", text: "Hello" }, { id: "b", type: "bullet", text: "one" }]} spy={(b) => (last = b)} />);
    const item = screen.getByRole("textbox", { name: "Bulleted list" });
    await user.click(item);
    await user.keyboard("{End}{Enter}two{Enter}{Enter}");
    expect(last.map((x) => x.type)).toEqual(["p", "bullet", "bullet", "p"]);
    await user.keyboard("{Backspace}");
    expect(last.map((x) => x.text)).toEqual(["Hello", "one", "two"]);
    expect(blocksToText(last)).toBe("Hello\none\ntwo");
  });
});

describe("call", () => {
  it("VideoTile says its state in words", () => {
    render(<VideoTile name="Sam Lee" initials="SL" muted handRaised cameraOff />);
    expect(screen.getByRole("figure", { name: "Sam Lee, muted, camera off, hand raised" })).toBeInTheDocument();
  });

  it("CallControls is a toolbar of toggles with arrow keys", async () => {
    const user = userEvent.setup();
    const leave = vi.fn();
    const H = () => {
      const [s, setS] = useState<Partial<Record<CallControl, boolean>>>({ mic: true, camera: true });
      return <CallControls state={s} onToggle={(c) => setS((x) => ({ ...x, [c]: !x[c] }))} onLeave={leave} unread={2} />;
    };
    const { container } = render(<H />);
    const mute = screen.getByRole("button", { name: "Mute microphone" });
    await user.click(mute);
    expect(screen.getByRole("button", { name: "Unmute microphone" })).toHaveAttribute("aria-pressed", "false");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Turn camera off" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Open chat, 2 unread" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Leave/ }));
    expect(leave).toHaveBeenCalled();
    await expectNoA11yViolations(container);
  });
});
