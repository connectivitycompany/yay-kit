"use client";

import { useState } from "react";
import { Button, Field, NativeSelect, toast } from "@yaykit/ui";
import { designStyles } from "@/lib/design-styles";
import { figmaTokens } from "@/lib/figma-tokens";
import { presets } from "@/lib/looks";

const options = [
  { group: "Styles", items: [{ value: "default", label: "Sticker Pop (the default)" }, ...designStyles.map(({ id, name }) => ({ value: `look:${id}`, label: name }))] },
  { group: "Palettes on Sticker Pop", items: Object.entries(presets).map(([id, { label }]) => ({ value: `palette:${id}`, label })) },
];

export const FigmaFiles = () => {
  const [theme, setTheme] = useState("default");
  const save = (mode: "light" | "dark") => {
    const [kind, id] = theme.split(":");
    const tokens = figmaTokens({ mode, ...(kind === "look" ? { look: id } : kind === "palette" ? { palette: id } : {}) });
    const url = URL.createObjectURL(new Blob([JSON.stringify(tokens, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `yaykit-${id ?? "sticker-pop"}-${mode}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success(`Saved ${link.download}`);
  };
  return (
    <div className="flex flex-col gap-5 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-5 shadow-sticker sm:p-8">
      <Field label="Which look?">
        <NativeSelect value={theme} onChange={(event) => setTheme(event.target.value)}>
          {options.map(({ group, items }) => (
            <optgroup key={group} label={group}>
              {items.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </optgroup>
          ))}
        </NativeSelect>
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => save("light")}>Download light</Button>
        <Button variant="paper" onClick={() => save("dark")}>Download dark</Button>
      </div>
    </div>
  );
};
