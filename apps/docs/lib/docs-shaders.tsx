"use client";

import type { ComponentType, ReactNode } from "react";
import { CrumpledFoil, Glitter, InkPull, Lenticular, Linocut, Marbling, Misprint, SatinStitch, Sequins, Shader, StainedGlass, Terrazzo, Watercolor, Silk, BrushedMetal, Letterpress, CarbonWeave, CrackleGlaze, Airbrush, Guilloche, PoolLight, type ShaderLook } from "@yaykit/ui";
import type { ComponentDoc, PropRow } from "./doc-types";

const a11y = [
  "Decorative and hidden from screen readers; it never catches clicks meant for your content.",
  "Stops while it is off screen or the tab is hidden, and paints one still picture in calm mode.",
  "Put text on a solid card: the colours behind it keep changing.",
  "Without WebGL it shows a plain gradient of the same colours.",
];

const props: PropRow[] = [
  { name: "colors", type: "string[]", default: "theme colours", description: "Up to five CSS colours, the ground first." },
  { name: "speed", type: "number", default: "1", description: "1 = the designed pace, 0 = still until the pointer moves." },
  { name: "interactive", type: "boolean", default: "true", description: "Follow the pointer." },
];

const Panel = ({ children, title, note }: { children: ReactNode; title: string; note: string }) => (
  <div className="relative isolate grid min-h-96 w-full place-items-center overflow-hidden py-6 rounded-card border-2 border-line bg-surface">
    {children}
    <div className="pointer-events-none relative z-10 mx-4 flex min-w-0 flex-col items-center gap-1 rounded-card border-2 border-edge bg-surface px-6 py-4 text-center">
      <strong className="font-display text-3xl font-extrabold tracking-[-0.03em] max-w-full wrap-anywhere">{title}</strong>
      <span className="max-w-full wrap-anywhere text-sm text-fg-muted">{note}</span>
    </div>
  </div>
);

const doc = (name: string, Look: ComponentType<ShaderLook>, title: string, note: string, colors: string[]): ComponentDoc => ({
  importLine: `import { ${name} } from "@yaykit/ui";`,
  sections: [
    { id: "live", title: "Live", description: "Uses your theme's colours.", code: `<${name} className="absolute inset-0" />`, render: () => <Panel title={title} note={note}><Look className="absolute inset-0" /></Panel>, motion: true },
    { id: "colours", title: "Your own colours", description: "The first one is the ground.", code: `<${name} colors={${JSON.stringify(colors)}} className="absolute inset-0" />`, render: () => <div className="relative h-72 w-full overflow-hidden rounded-card border-2 border-line"><Look colors={colors} className="absolute inset-0" /></div>, motion: true },
  ],
  a11y,
  props,
});

const stripes = `vec3 paint(vec2 px) {
  float wave = 12.0 * sin(px.x / 60.0 + u_time);
  return mix(u_c[1], u_c[2], step(0.5, fract((px.y + wave) / 40.0)));
}`;

export const shaderDocs: Record<string, ComponentDoc> = {
  "crumpled-foil": doc("CrumpledFoil", CrumpledFoil, "Rare pull", "Tilt it to the light.", ["#f4efe6", "#c9ccd6", "#f0c9a8", "#a8c6e8", "#d9b8e6"]),
  marbling: doc("Marbling", Marbling, "Endpapers", "Drag the ink around.", ["#f6efe2", "#1f3a5f", "#d9573a", "#e8b44c", "#6f9c8b"]),
  misprint: doc("Misprint", Misprint, "Second try", "Slip the sheet.", ["#fbf3df", "#ff5c8a", "#ffc531", "#2f6fdb"]),
  "satin-stitch": doc("SatinStitch", SatinStitch, "Sewn on", "Every thread has a side.", ["#2b3a67", "#e4572e", "#f3a712", "#a8c686", "#669bbc"]),
  glitter: doc("Glitter", Glitter, "It gets everywhere", "Sorry in advance.", ["#1a1423", "#ff6fae", "#ffc46b", "#ff8f6b", "#c78bff"]),
  lenticular: doc("Lenticular", Lenticular, "Now look again", "Two pictures, one card.", ["#fff7e6", "#e23e57", "#ffb400", "#0e7c7b"]),
  terrazzo: doc("Terrazzo", Terrazzo, "Set in stone", "Mostly.", ["#efe9df", "#b5523b", "#2f4b45", "#d9a441", "#8a9aa8"]),
  "ink-pull": doc("InkPull", InkPull, "Wet ink", "Mind your sleeves.", ["#f7f0e3", "#22223b", "#f25f4c", "#ff8906", "#8fb8de"]),
  "silk": doc("Silk", Silk, "Quiet luxury", "Do not iron.", ["#f5efe6", "#24476b", "#7a9cc0"]),
  "brushed-metal": doc("BrushedMetal", BrushedMetal, "Made to last", "Wipe with a dry cloth.", ["#eceef0", "#5b7ea6", "#c98b5a"]),
  "letterpress": doc("Letterpress", Letterpress, "Pressed twice", "You can feel it.", ["#f6f1e7", "#1f3b57", "#a8452f"]),
  "carbon-weave": doc("CarbonWeave", CarbonWeave, "Weighs nothing", "Holds everything.", ["#121316", "#c2453a", "#3c6fb4"]),
  "crackle-glaze": doc("CrackleGlaze", CrackleGlaze, "Kiln-fired", "Better with tea.", ["#f3f1e6", "#4d6b5c", "#8a6a3d", "#8fb8a4", "#6f9fb0"]),
  "airbrush": doc("Airbrush", Airbrush, "Soft launch", "With one hard edge.", ["#f7f2ea", "#ff5a36", "#2b3fd6", "#0f1430", "#ffc2b0"]),
  "guilloche": doc("Guilloche", Guilloche, "Certified", "Hard to forge.", ["#f7f5ec", "#1d5a4c", "#26427a", "#8a2f4a"]),
  "pool-light": doc("PoolLight", PoolLight, "Length forty", "One more.", ["#ffffff", "#0e4d78", "#0e4d78", "#7fd6dc", "#1b86b8"]),
  "stained-glass": doc("StainedGlass", StainedGlass, "South window", "Best before noon.", ["#f3ead7", "#b3263a", "#1f5fa8", "#e0a526", "#2c7a52"]),
  sequins: doc("Sequins", Sequins, "Stroke me", "Then stroke me back.", ["#1b1a2e", "#e6457a", "#2fb7a8"]),
  linocut: doc("Linocut", Linocut, "Carved by hand", "One plaster so far.", ["#f5edda", "#1d2b3a", "#c8452d", "#e3b04b"]),
  watercolor: doc("Watercolor", Watercolor, "Still wet", "Don't tilt the paper.", ["#fbf7ee", "#3d6fb6", "#e0785a", "#e9b949", "#5f9d7f"]),
  shader: {
    importLine: `import { Shader } from "@yaykit/ui";`,
    sections: [{ id: "own", title: "A few lines of GLSL", description: "Return a colour for each pixel. Theme colours, pausing and calm mode are taken care of.", code: `const stripes = \`${stripes}\`;\n\n<Shader paint={stripes} className="absolute inset-0" />`, render: () => <Panel title="Yours" note="Three lines long."><Shader paint={stripes} className="absolute inset-0" /></Panel>, motion: true }],
    a11y,
    props: [
      { name: "paint", type: "string", description: "GLSL with a vec3 paint(vec2 px) function. px counts CSS pixels from the bottom left. Keep it outside your component, so it isn't built again on every render." },
      { name: "u_time", type: "float", description: "Inside paint: seconds." },
      { name: "u_size", type: "vec2", description: "Inside paint: width and height in px." },
      { name: "u_at, u_on", type: "vec2, float", description: "Inside paint: where the pointer is, and 0 to 1 for whether it's there." },
      { name: "u_c[5]", type: "vec3", description: "Inside paint: your colours." },
      { name: "rnd, noise, clouds, turn", type: "GLSL", description: "Inside paint: ready-made random, soft noise, layered noise and rotation." },
      ...props,
    ],
  },
};
