import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/axe";
import { hexToHsv, hsvToHex, normalizeHex } from "../lib/color";
import { ClipboardButton, ClipboardInput } from "./clipboard";
import { ColorPickerPanel } from "./color-picker";
import { ColorSwatch } from "./color-swatch";
import { DownloadTrigger } from "./download-trigger";
import { Editable } from "./editable";
import { Field } from "./field";
import { FileUpload, formatBytes } from "./file-upload";
import { Marquee } from "./marquee";
import { Rating } from "./rating";
import { ToggleTip } from "./toggle-tip";
import { Blockquote, Code, Heading, Highlight, Link, List, ListItem, Text } from "./typography";

describe("Rating", () => {
  it("is a radio group of named stars", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rating aria-label="Your rating" defaultValue={2} onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: "Your rating" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "2 out of 5 stars" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "4 out of 5 stars" }));
    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it("after a mouse click, the very first arrow key both moves and selects", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rating aria-label="Your rating" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("radio", { name: "5 out of 5 stars" }));
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.getByRole("radio", { name: "4 out of 5 stars" })).toBeChecked());
    expect(onValueChange).toHaveBeenLastCalledWith(4);
  });

  it("read-only renders a single image with a text alternative", () => {
    render(<Rating readOnly value={4} />);
    expect(screen.getByRole("img", { name: "Rated 4 out of 5 stars" })).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });
});

describe("Color", () => {
  it("converts hex ↔ hsv round-trip", () => {
    expect(normalizeHex("#FC0")).toBe("#ffcc00");
    expect(normalizeHex("nope")).toBeNull();
    for (const hex of ["#f0492b", "#3fc1a0", "#1d1a2b", "#ffffff"]) expect(hsvToHex(hexToHsv(hex))).toBe(hex);
  });

  it("ColorSwatch describes its colour when no name is given", () => {
    render(
      <>
        <ColorSwatch color="#ffc531" name="Sunflower" />
        <ColorSwatch color="#000000" />
      </>,
    );
    expect(screen.getByRole("img", { name: "Sunflower" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "black" })).toBeInTheDocument();
  });

  it("ColorPickerPanel takes hex, presets and arrow keys on the area", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#f0492b" onValueChange={onValueChange} />);
    const hex = screen.getByLabelText("Hex");
    await user.clear(hex);
    await user.type(hex, "3fc1a0");
    expect(onValueChange).toHaveBeenLastCalledWith("#3fc1a0");

    await user.click(screen.getByRole("button", { name: "Sunflower" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#ffc531");
    expect(screen.getByRole("button", { name: "Sunflower" })).toHaveAttribute("aria-pressed", "true");

    const area = screen.getByRole("slider", { name: "Saturation and brightness" });
    area.focus();
    await user.keyboard("{ArrowDown}");
    expect(area).toHaveAttribute("aria-valuetext", expect.stringContaining("brightness 99%"));
  });
});

describe("Editable", () => {
  it("edits on click, saves on Enter, cancels on Escape, and returns focus", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Editable label="Pack name" defaultValue="Summer" onSubmit={onSubmit} />);
    const preview = screen.getByRole("button", { name: "Pack name: Summer. Edit" });
    await user.click(preview);
    const input = screen.getByRole("textbox", { name: "Pack name" });
    await user.clear(input);
    await user.type(input, "Winter{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("Winter");
    expect(screen.getByRole("button", { name: "Pack name: Winter. Edit" })).toHaveFocus();

    await user.keyboard("{Enter}");
    await user.type(screen.getByRole("textbox", { name: "Pack name" }), "zzz{Escape}");
    expect(screen.getByRole("button", { name: "Pack name: Winter. Edit" })).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe("FileUpload", () => {
  it("formats sizes per locale", () => {
    expect(formatBytes(1234567, "en")).toBe("1.2 MB");
    expect(formatBytes(512, "en")).toBe("512 byte");
  });

  it("adds valid files, refuses big ones, and removes", async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    const { container } = render(
      <Field label="Designs">
        <FileUpload maxSize={1000} accept="image/*" onFilesChange={onFilesChange} locale="en" />
      </Field>,
    );
    expect(screen.getByRole("button", { name: "Designs Browse files" })).toBeInTheDocument();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const ok = new File(["x".repeat(500)], "cat.png", { type: "image/png" });
    const big = new File(["x".repeat(5000)], "huge.png", { type: "image/png" });
    const pdf = new File(["x"], "doc.pdf", { type: "application/pdf" });
    await user.upload(input, [ok, big]);
    expect(onFilesChange).toHaveBeenLastCalledWith([ok]);
    expect(screen.getByRole("alert")).toHaveTextContent("huge.png: bigger than 1 kB.");
    // the file dialog filters by accept, but drag-and-drop doesn't — the component checks itself
    fireEvent.drop(screen.getByText("Drop files here").closest("[class*=border-dashed]")!, { dataTransfer: { files: [pdf] } });
    expect(screen.getByRole("alert")).toHaveTextContent("doc.pdf: this file type isn’t accepted.");
    await user.click(screen.getByRole("button", { name: "Remove cat.png" }));
    expect(onFilesChange).toHaveBeenLastCalledWith([]);
  });
});

describe("ToggleTip", () => {
  it("shows its text in a live region when clicked, keeping focus on the button", async () => {
    const user = userEvent.setup();
    render(<ToggleTip label="About holographic" content="Shiny rainbow vinyl." />);
    const btn = screen.getByRole("button", { name: "About holographic" });
    await user.click(btn);
    expect(await screen.findByRole("status")).toHaveTextContent("Shiny rainbow vinyl.");
    expect(btn).toHaveFocus();
  });
});

describe("Clipboard & DownloadTrigger", () => {
  it("copies, flips to Copied!, and announces it", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<ClipboardInput label="Share link" value="https://yay.dev/p/1" />);
    expect(screen.getByRole("textbox", { name: "Share link" })).toHaveAttribute("readonly");
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("https://yay.dev/p/1");
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument());
  });

  it("DownloadTrigger builds a file from an async function", async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn(() => "blob:yay");
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const onDownloaded = vi.fn();
    render(
      <DownloadTrigger fileName="orders.csv" data={async () => "a,b\n1,2"} mimeType="text/csv" onDownloaded={onDownloaded}>
        Export CSV
      </DownloadTrigger>,
    );
    await user.click(screen.getByRole("button", { name: "Export CSV" }));
    await waitFor(() => expect(onDownloaded).toHaveBeenCalled());
    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });

  it("ClipboardButton works on its own", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopied = vi.fn();
    render(<ClipboardButton value="YAY-1234" onCopied={onCopied}>Copy code</ClipboardButton>);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    await waitFor(() => expect(onCopied).toHaveBeenCalledWith("YAY-1234"));
  });
});

describe("Marquee", () => {
  it("is a named region, hides the loop copy, and can be paused", async () => {
    const user = userEvent.setup();
    render(
      <Marquee label="Featured designers">
        <span>Ani</span>
        <span>Leo</span>
      </Marquee>,
    );
    expect(screen.getByRole("region", { name: "Featured designers" })).toBeInTheDocument();
    // only one visible copy is exposed to assistive tech
    expect(screen.getAllByText("Ani")).toHaveLength(2);
    expect(screen.getByText("Ani", { selector: "[aria-hidden] span" })).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: "Pause scrolling" });
    await user.click(btn);
    expect(screen.getByRole("button", { name: "Play scrolling" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("Typography", () => {
  it("keeps semantics separate from looks and passes axe", async () => {
    const { container } = render(
      <article>
        <Heading level={1} size="md">Small h1</Heading>
        <Text tone="muted">Body copy</Text>
        <Link href="https://example.com" external>Docs</Link>
        <Blockquote author="Ani" source="Sticker Weekly">Stick it everywhere.</Blockquote>
        <p>Run <Code>pnpm dev</Code></p>
        <List marker="check">
          <ListItem>Waterproof</ListItem>
          <ListItem>Holographic</ListItem>
        </List>
        <Highlight text="Smug cats and smug foxes" query="smug" />
      </article>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Small h1" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Docs.*opens in a new tab/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(container.querySelectorAll("mark")).toHaveLength(2);
    expect(screen.getByText("Sticker Weekly").tagName).toBe("CITE");
    await expectNoA11yViolations(container);
  });

  it("Highlight escapes special characters in the query", () => {
    const { container } = render(<Highlight text="Price: $5 (wow)" query="$5 (" />);
    expect(container.querySelector("mark")).toHaveTextContent("$5 (");
  });
});

