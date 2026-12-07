"use client";

import { useState } from "react";
import {
  Blockquote,
  ClipboardButton,
  ClipboardInput,
  Code,
  ColorPicker,
  ColorPickerPanel,
  ColorSwatch,
  DownloadTrigger,
  Editable,
  Field,
  FileUpload,
  Heading,
  Highlight,
  Input,
  Label,
  Link,
  List,
  ListItem,
  Marquee,
  Rating,
  Text,
  ToggleTip,
  toast,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

/* ---- demos ----------------------------------------------------------------- */

function RatingDemo() {
  const [v, setV] = useState(3);
  const words = ["", "Meh", "Okay", "Good", "Great", "Yay!"];
  return (
    <div className="flex flex-col items-center gap-3">
      <Rating aria-label="Rate this pack" value={v} onValueChange={setV} size="lg" />
      <p className="font-display font-bold text-fg-muted" aria-hidden="true">{words[v]}</p>
    </div>
  );
}

function PickerDemo() {
  const [color, setColor] = useState("#3fc1a0");
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <ColorPickerPanel value={color} onValueChange={setColor} className="rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-4 shadow-sticker" />
      <div className="flex w-56 flex-col gap-3">
        <Field label="Sticker colour" hint="Opens the same picker in a popover.">
          <ColorPicker value={color} onValueChange={setColor} />
        </Field>
        <div className="grid h-24 place-items-center rounded-[20px] border-[4px] border-edge font-display text-2xl font-extrabold shadow-sticker-lift" style={{ background: color }}>
          <span className="rounded-[8px] bg-surface px-2 text-fg">yay</span>
        </div>
      </div>
    </div>
  );
}

function EditableDemo() {
  const [name, setName] = useState("Summer stickers");
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Editable label="Pack name" value={name} onSubmit={(v) => { setName(v); toast.success(`Renamed to “${v}”`); }} required textClassName="font-display text-2xl font-extrabold" />
      <Editable label="Description" multiline placeholder="Add a description…" textClassName="text-fg-muted" />
    </div>
  );
}

const csv = `pack,stickers,price\nSummer stickers,12,9\nSmug cats,8,7\n`;

const designers = ["Ani M.", "Leo K.", "Sora T.", "Maya R.", "Ivo P.", "Noor A.", "Kai L."];

/* ---- docs ------------------------------------------------------------------ */

export const batch8Docs: Record<string, ComponentDoc> = {
  rating: {
    importLine: `import { Rating } from "@yaykit/ui";`,
    sections: [
      {
        id: "pick",
        title: "Pick a score",
        description: "Hovering previews; picked stars are slapped on in yellow, each at its own angle.",
        code: `<Rating aria-label="Rate this pack" value={rating} onValueChange={setRating} size="lg" />`,
        render: () => <RatingDemo />,
      },
      {
        id: "readonly",
        title: "Show a score",
        code: `<Rating readOnly value={4} size="sm" />`,
        render: () => (
          <div className="flex items-center gap-3">
            <Rating readOnly value={4} size="sm" />
            <span className="text-sm text-fg-muted">4.0 · 2,014 reviews</span>
          </div>
        ),
      },
    ],
    a11y: [
      "A radio group: Tab in, arrow keys change the score; each star is named “3 out of 5 stars”.",
      "Read-only ratings are one image with a text alternative, not five separate stars.",
      "Unpicked stars have a dashed outline, so the state shows without relying on colour.",
    ],
    props: [
      { name: "value / defaultValue", type: "number", description: "The score (0 = none)." },
      { name: "onValueChange", type: "(value: number) => void", description: "Called on pick." },
      { name: "max", type: "number", default: "5", description: "Number of stars." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Star size." },
      { name: "readOnly", type: "boolean", default: "false", description: "Display only." },
      { name: "itemLabel / readOnlyLabel", type: "(n, max) => string", description: "Translate the names." },
    ],
  },

  "color-picker": {
    importLine: `import { ColorPicker, ColorPickerPanel } from "@yaykit/ui";`,
    sections: [
      {
        id: "picker",
        title: "Panel and popover",
        description: "Drag in the area, slide the hue, type a hex, or tap a preset.",
        code: `<ColorPickerPanel value={color} onValueChange={setColor} />

<Field label="Sticker colour">
  <ColorPicker value={color} onValueChange={setColor} />
</Field>`,
        render: () => <PickerDemo />,
      },
    ],
    a11y: [
      "The area is a 2-D slider: arrow keys move it (Shift for bigger steps), and its value is read in words (“dark teal, saturation 70%, brightness 40%”).",
      "Hue is a normal slider; the hex box has a label; presets are toggle buttons with colour names.",
      "The popover trigger names the colour for screen readers, not just its hex.",
    ],
    props: [
      { name: "value / defaultValue", type: "string (hex)", description: "The colour." },
      { name: "onValueChange", type: "(hex: string) => void", description: "Called as it changes." },
      { name: "presets", type: "{ color, name }[]", description: "Quick picks (YaYKit colours by default)." },
      { name: "labels", type: "{ area?, hue?, hex?, presets? }", description: "On ColorPickerPanel: translate." },
    ],
  },

  "color-swatch": {
    importLine: `import { ColorSwatch } from "@yaykit/ui";`,
    sections: [
      {
        id: "swatches",
        title: "Swatches",
        description: "Semi-transparent colours show a checkerboard behind them.",
        code: `<ColorSwatch color="#f0492b" name="Tomato" />
<ColorSwatch color="rgb(90 169 255 / 0.5)" name="Sky at 50%" shape="square" />`,
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <ColorSwatch color="#f0492b" name="Tomato" size="lg" />
            <ColorSwatch color="#ffc531" name="Sunflower" size="lg" />
            <ColorSwatch color="#3fc1a0" name="Mint" size="lg" />
            <ColorSwatch color="#5aa9ff" name="Sky" size="lg" shape="square" />
            <ColorSwatch color="rgb(226 86 156 / 0.5)" name="Berry at 50%" size="lg" shape="square" />
            <ColorSwatch color="#1d1a2b" size="sm" />
          </div>
        ),
      },
    ],
    a11y: ["An image named by the colour's name — or a rough description (“light yellow”) when you don't give one."],
    props: [
      { name: "color", type: "string", description: "Required. Any CSS colour." },
      { name: "name", type: "string", description: "What screen readers hear." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Diameter." },
      { name: "shape", type: `"circle" | "square"`, default: `"circle"`, description: "Shape." },
    ],
  },

  editable: {
    importLine: `import { Editable } from "@yaykit/ui";`,
    sections: [
      {
        id: "inline",
        title: "Edit in place",
        description: "Click (or press Enter) to edit. Enter saves, Escape cancels, clicking away saves.",
        code: `<Editable label="Pack name" value={name} onSubmit={setName} required />
<Editable label="Description" multiline placeholder="Add a description…" />`,
        align: "start",
        render: () => <EditableDemo />,
      },
    ],
    a11y: [
      "At rest it's a button named “Pack name: Summer stickers. Edit”.",
      "Focus moves into the input when editing and back to the button afterwards.",
      "Multiline: ⌘/Ctrl+Enter saves, so Enter can still make new lines.",
    ],
    props: [
      { name: "label", type: "string", description: "Required. Accessible name." },
      { name: "value / defaultValue", type: "string", description: "The text." },
      { name: "onSubmit", type: "(value: string) => void", description: "Called when a change is saved." },
      { name: "multiline", type: "boolean", default: "false", description: "Use a textarea." },
      { name: "required", type: "boolean", default: "false", description: "Empty saves are undone." },
      { name: "submitOnBlur", type: "boolean", default: "true", description: "Save when focus leaves." },
    ],
  },

  "file-upload": {
    importLine: `import { FileUpload } from "@yaykit/ui";`,
    sections: [
      {
        id: "drop",
        title: "Drop or browse",
        description: "Drag files over the sheet — it lifts and says so. Too-big and wrong-type files are refused with a reason.",
        code: `<Field label="Design files">
  <FileUpload
    accept="image/*,.svg"
    maxSize={5_000_000}
    maxFiles={6}
    hint="PNG, JPG or SVG, up to 5 MB each."
    onFilesChange={setFiles}
  />
</Field>`,
        align: "start",
        render: () => (
          <Field label="Design files" className="w-full max-w-lg">
            <FileUpload accept="image/*,.svg" maxSize={5_000_000} maxFiles={6} hint="PNG, JPG or SVG, up to 5 MB each." onFilesChange={(f) => f.length && toast(`${f.length} file${f.length > 1 ? "s" : ""} ready`)} />
          </Field>
        ),
      },
    ],
    a11y: [
      "The Browse button is the real control (named by the Field label plus “Browse files”); dropping is an extra.",
      "Added and removed files are announced; refused files are listed in an alert with the reason.",
      "Sizes are formatted for the reader's locale (1.2 MB, 1,2 MB…).",
    ],
    props: [
      { name: "files / onFilesChange", type: "File[] / (files) => void", description: "The chosen files." },
      { name: "accept", type: "string", description: "e.g. \"image/*,.pdf\" — checked for drops too." },
      { name: "maxSize", type: "number (bytes)", description: "Largest file allowed." },
      { name: "maxFiles", type: "number", description: "Most files allowed." },
      { name: "multiple", type: "boolean", default: "true", description: "Allow several." },
      { name: "heading / hint / browseLabel", type: "ReactNode / ReactNode / string", description: "Texts." },
    ],
  },

  "toggle-tip": {
    importLine: `import { ToggleTip } from "@yaykit/ui";`,
    sections: [
      {
        id: "inline",
        title: "Tap for a hint",
        description: "Works on touch screens (unlike hover tooltips) and the text is announced when it opens.",
        code: `<Label>Finish <ToggleTip label="About finishes" content="Holo is shiny rainbow vinyl." /></Label>`,
        render: () => (
          <div className="flex items-center gap-2">
            <Label htmlFor="tt-finish">Holographic finish</Label>
            <ToggleTip label="About holographic finish" content="Shiny rainbow vinyl that changes colour as you tilt it." />
            <Input id="tt-finish" className="ms-3 w-40" placeholder="Yes please" />
          </div>
        ),
      },
    ],
    a11y: [
      "The ⓘ is a button with its own name; clicking shows the tip in a live region, so it's read out.",
      "Focus stays on the button; Escape or clicking elsewhere closes it.",
    ],
    props: [
      { name: "content", type: "ReactNode", description: "Required. The hint." },
      { name: "label", type: "string", default: `"More info"`, description: "Name of the ⓘ button." },
      { name: "side", type: `"top" | "right" | "bottom" | "left"`, default: `"top"`, description: "Placement." },
    ],
  },

  clipboard: {
    importLine: `import { ClipboardButton, ClipboardInput, useClipboard } from "@yaykit/ui";`,
    sections: [
      {
        id: "copy",
        title: "Copy a value",
        description: "The button flips to a mint “Copied!” sticker for a moment.",
        code: `<ClipboardInput label="Share link" value="https://yaykit.dev/p/summer" />
<ClipboardButton value="YAY-1234">Copy code</ClipboardButton>`,
        align: "start",
        render: () => (
          <div className="flex w-full max-w-md flex-col gap-4">
            <Field label="Share link">
              <ClipboardInput value="https://yaykit.dev/p/summer-stickers" />
            </Field>
            <div className="flex items-center gap-3">
              <Code>YAY-1234</Code>
              <ClipboardButton value="YAY-1234">Copy code</ClipboardButton>
            </div>
          </div>
        ),
      },
    ],
    a11y: ["“Copied!” is announced through a live region.", "If the browser blocks copying, screen readers hear a fallback hint."],
    props: [
      { name: "value", type: "string", description: "Required. Text to copy." },
      { name: "onCopied", type: "(value) => void", description: "Called after copying." },
      { name: "copyLabel / copiedLabel", type: "string", description: "Button texts." },
    ],
  },

  "download-trigger": {
    importLine: `import { DownloadTrigger } from "@yaykit/ui";`,
    sections: [
      {
        id: "download",
        title: "Save a file",
        description: "From text, a Blob, a URL, or an async function (it shows a spinner while building).",
        code: `<DownloadTrigger data={csv} fileName="orders.csv" mimeType="text/csv">Export CSV</DownloadTrigger>
<DownloadTrigger data={() => buildSheet()} fileName="sheet.svg" variant="solid">Download sheet</DownloadTrigger>`,
        render: () => (
          <>
            <DownloadTrigger data={csv} fileName="yaykit-orders.csv" mimeType="text/csv" onDownloaded={() => toast.success("CSV saved")}>
              Export CSV
            </DownloadTrigger>
            <DownloadTrigger
              variant="solid"
              tilt="right"
              fileName="yaykit-sticker.svg"
              mimeType="image/svg+xml"
              data={() => new Promise<string>((r) => setTimeout(() => r(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#ffc531" stroke="#fff" stroke-width="8"/></svg>`), 1200))}
              onDownloaded={() => toast.success("Sticker saved")}
            >
              Download sticker
            </DownloadTrigger>
          </>
        ),
      },
    ],
    a11y: ["A real button; while preparing it's aria-busy with a labelled spinner.", "Say the file type in the label when it matters (“Export CSV”)."],
    props: [
      { name: "fileName", type: "string", description: "Required. Saved file name." },
      { name: "data", type: "string | Blob | () => Promise<string | Blob>", description: "Contents." },
      { name: "href", type: "string", description: "Download an existing URL instead." },
      { name: "mimeType", type: "string", default: `"application/octet-stream"`, description: "For text data." },
      { name: "onDownloaded / onError", type: "() => void / (err) => void", description: "Callbacks." },
    ],
  },

  marquee: {
    importLine: `import { Marquee } from "@yaykit/ui";`,
    sections: [
      {
        id: "designers",
        title: "Featured designers",
        description: "Pauses on hover or focus, has a pause button, and stands still with reduced motion.",
        code: `<Marquee label="Featured designers" duration={25}>
  {designers.map((d) => <Badge key={d}>{d}</Badge>)}
</Marquee>`,
        align: "start",
        render: () => (
          <Marquee label="Featured designers" duration={25} className="w-full">
            {designers.map((d, i) => (
              <span key={d} className={`whitespace-nowrap rounded-[14px] border-[3px] border-edge px-4 py-2 font-display font-extrabold shadow-sticker ${["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-surface"][i % 4]} ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
                {d}
              </span>
            ))}
          </Marquee>
        ),
      },
    ],
    a11y: [
      "A named region; the duplicate copy that makes the loop seamless is hidden from screen readers.",
      "Visible pause/play button (WCAG 2.2.2 — moving content must be pausable).",
      "With reduced motion it doesn't animate; it becomes a scrollable row.",
    ],
    props: [
      { name: "label", type: "string", description: "Required. Name of the region." },
      { name: "duration", type: "number (s)", default: "30", description: "One full loop." },
      { name: "reverse", type: "boolean", default: "false", description: "Scroll the other way." },
      { name: "gap", type: "string", default: `"1.5rem"`, description: "Space between items." },
      { name: "showControl", type: "boolean", default: "true", description: "Show pause/play." },
    ],
  },

  heading: {
    importLine: `import { Heading } from "@yaykit/ui";`,
    sections: [
      {
        id: "sizes",
        title: "Sizes",
        description: "Pick the semantic level and the look separately, so your heading outline stays correct.",
        code: `<Heading level={1} size="2xl">Say yay</Heading>
<Heading level={2} size="lg">Sticker packs</Heading>
<Heading level={3} size="sm">New this week</Heading>`,
        align: "start",
        render: () => (
          <div className="flex flex-col gap-3">
            <Heading level={3} size="2xl">Say yay</Heading>
            <Heading level={4} size="xl">Sticker packs</Heading>
            <Heading level={4} size="lg">Smug cats</Heading>
            <Heading level={5} size="md">New this week</Heading>
            <Heading level={6} size="sm">Holographic</Heading>
            <Heading level={6} size="xs">Small print</Heading>
          </div>
        ),
      },
    ],
    a11y: ["level sets h1–h6 for the outline; size only changes the look.", "Keep one h1 per page and don't skip levels."],
    props: [
      { name: "level", type: "1–6", default: "2", description: "Semantic heading level." },
      { name: "size", type: `"xs" | "sm" | "md" | "lg" | "xl" | "2xl"`, default: `"lg"`, description: "Visual size." },
      { name: "asChild", type: "boolean", description: "Style your own element." },
    ],
  },

  text: {
    importLine: `import { Text } from "@yaykit/ui";`,
    sections: [
      {
        id: "styles",
        title: "Sizes and tones",
        code: `<Text size="lg">Lead paragraph</Text>
<Text>Body copy</Text>
<Text size="sm" tone="muted">Supporting detail</Text>`,
        align: "start",
        render: () => (
          <div className="flex max-w-prose flex-col gap-3">
            <Text size="xl" weight="medium">Stickers that make your laptop say yay.</Text>
            <Text>Each sheet is printed on waterproof vinyl and cut with a white edge around every sticker.</Text>
            <Text size="sm" tone="muted">Ships flat in a recycled envelope within 3–5 working days.</Text>
            <Text size="sm" tone="danger" weight="bold">Holographic is sold out this week.</Text>
          </div>
        ),
      },
    ],
    a11y: ["Body text stays at 16px with a relaxed line height.", "Muted text still passes 4.5:1 contrast in both themes."],
    props: [
      { name: "size", type: `"xs" | "sm" | "md" | "lg" | "xl"`, default: `"md"`, description: "Size." },
      { name: "tone", type: `"default" | "muted" | "danger"`, default: `"default"`, description: "Colour." },
      { name: "weight", type: `"regular" | "medium" | "bold"`, default: `"regular"`, description: "Weight." },
      { name: "as", type: `"p" | "span" | "div" | "small" | "strong" | "em"`, default: `"p"`, description: "Element." },
    ],
  },

  link: {
    importLine: `import { Link } from "@yaykit/ui";`,
    sections: [
      {
        id: "links",
        title: "Links",
        description: "A tomato underline; hovering adds a stroke of highlighter.",
        code: `<Link href="/components">Browse components</Link>
<Link href="https://github.com" external>GitHub</Link>`,
        render: () => (
          <Text size="lg">
            Read the <Link href="/components">component album</Link> or star us on{" "}
            <Link href="https://github.com" external>GitHub</Link>.
          </Text>
        ),
      },
    ],
    a11y: [
      "Underlined, so links don't rely on colour alone.",
      "external opens a new tab, adds rel=\"noopener noreferrer\" and tells screen readers “(opens in a new tab)”.",
      "Use asChild to style a Next.js <Link>.",
    ],
    props: [
      { name: "external", type: "boolean", default: "false", description: "New tab + ↗ + safe rel." },
      { name: "asChild", type: "boolean", description: "Style your own link component." },
      { name: "newTabLabel", type: "string", description: "Translate the new-tab note." },
    ],
  },

  blockquote: {
    importLine: `import { Blockquote } from "@yaykit/ui";`,
    sections: [
      {
        id: "quote",
        title: "Quote with credit",
        code: `<Blockquote author="Ani M." source="Sticker Weekly">
  Every laptop deserves at least one smug cat.
</Blockquote>`,
        align: "start",
        render: () => (
          <Blockquote author="Ani M." source="Sticker Weekly" className="max-w-xl">
            Every laptop deserves at least one smug cat. Two if it&rsquo;s a long week.
          </Blockquote>
        ),
      },
    ],
    a11y: ["A <figure> with <blockquote> and a <figcaption>; the source is a <cite>.", "The big quote mark is decorative and hidden."],
    props: [
      { name: "author", type: "ReactNode", description: "Who said it." },
      { name: "source", type: "ReactNode", description: "Where it's from." },
      { name: "cite", type: "string", description: "URL of the source." },
    ],
  },

  code: {
    importLine: `import { Code } from "@yaykit/ui";`,
    sections: [
      {
        id: "inline",
        title: "Inline code",
        description: "For multi-line code, use Code Block.",
        code: `<Text>Run <Code>pnpm dev</Code> and open <Code>localhost:3100</Code>.</Text>`,
        render: () => (
          <Text size="lg">
            Run <Code>pnpm dev</Code> and open <Code>localhost:3100</Code>.
          </Text>
        ),
      },
    ],
    a11y: ["The real <code> element.", "Long values wrap instead of overflowing on small screens."],
    props: [{ name: "...props", type: "ComponentProps<\"code\">", description: "Any native attribute." }],
  },

  list: {
    importLine: `import { List, ListItem } from "@yaykit/ui";`,
    sections: [
      {
        id: "markers",
        title: "Markers",
        code: `<List marker="star">…</List>
<List marker="number">…</List>
<List marker="check">…</List>
<List marker="dash">…</List>`,
        align: "start",
        render: () => (
          <div className="grid w-full gap-8 sm:grid-cols-2">
            <List marker="star">
              <ListItem>Waterproof vinyl</ListItem>
              <ListItem>White die-cut edge</ListItem>
              <ListItem>Dishwasher safe</ListItem>
            </List>
            <List marker="number">
              <ListItem>Upload your design</ListItem>
              <ListItem>Approve the proof</ListItem>
              <ListItem>Say yay</ListItem>
            </List>
            <List marker="check">
              <ListItem>Free shipping over €20</ListItem>
              <ListItem>Plastic-free packing</ListItem>
            </List>
            <List marker="dash">
              <ListItem>Cut along the line</ListItem>
              <ListItem>Peel and stick</ListItem>
            </List>
          </div>
        ),
      },
    ],
    a11y: [
      "Real <ul>/<ol> with role=\"list\" so Safari still announces it as a list without native bullets.",
      "number uses <ol>, so screen readers say “1 of 3”.",
    ],
    props: [
      { name: "marker", type: `"star" | "number" | "check" | "dash"`, default: `"star"`, description: "Bullet style." },
      { name: "ordered", type: "boolean", description: "Use <ol> (number markers)." },
    ],
  },

  highlight: {
    importLine: `import { Highlight } from "@yaykit/ui";`,
    sections: [
      {
        id: "search",
        title: "Highlight search matches",
        code: `<Highlight text="Smug cats and smug foxes" query="smug" />`,
        align: "start",
        render: () => (
          <div className="flex flex-col gap-2">
            <Text size="lg"><Highlight text="Smug cats, sleepy foxes and one smug otter." query="smug" /></Text>
            <Text><Highlight text="Waterproof holographic vinyl stickers" query={["holo", "vinyl"]} /></Text>
          </div>
        ),
      },
    ],
    a11y: ["Matches use <mark>, which some screen readers announce as “highlighted”.", "Special characters in the query are matched literally."],
    props: [
      { name: "text", type: "string", description: "Required. The full text." },
      { name: "query", type: "string | string[]", description: "Required. Words to mark (case-insensitive)." },
      { name: "markClassName", type: "string", description: "Style the marks." },
    ],
  },
};
