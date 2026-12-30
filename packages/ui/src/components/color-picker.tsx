"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Popover as PopoverPrimitive, Slider as SliderPrimitive } from "radix-ui";
import { cn } from "../lib/cn";
import { Popover, PopoverTrigger } from "./popover";
import { usePortalContainer } from "./utilities";
import { describeColor, hexToHsv, hsvToHex, normalizeHex, readableOn, type Hsv } from "../lib/color";
import { CheckIcon } from "../lib/icons";
import { floatingSurface } from "../lib/surfaces";
import { useFieldControl } from "./field";

/**
 * ColorPickerPanel — pick a colour from a saturation/brightness area, a hue
 * strip, a hex box or preset swatches. The area is a 2-D slider: arrow keys
 * move it (Shift = bigger steps), and its value is announced in words.
 *
 * ColorPicker — the same panel in a popover, opened from a swatch button that
 * works inside <Field>.
 */

export interface ColorPickerPanelProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  presets?: { color: string; name: string }[];
  labels?: { area?: string; hue?: string; hex?: string; presets?: string };
}

const DEFAULT_PRESETS = [
  { color: "#f0492b", name: "Tomato" },
  { color: "#ffc531", name: "Sunflower" },
  { color: "#3fc1a0", name: "Mint" },
  { color: "#5aa9ff", name: "Sky" },
  { color: "#e2569c", name: "Berry" },
  { color: "#1d1a2b", name: "Ink" },
];

export const ColorPickerPanel = ({
  value: valueProp,
  defaultValue = "#f0492b",
  onValueChange,
  presets = DEFAULT_PRESETS,
  labels,
  className,
  ...props
}: ColorPickerPanelProps) => {
  const [inner, setInner] = useState(normalizeHex(defaultValue) ?? "#f0492b");
  const hex = normalizeHex(valueProp ?? "") ?? inner;
  // keep hue/saturation while brightness is 0 (hex alone would lose them)
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(hex));
  useEffect(() => {
    if (hsvToHex(hsv) !== hex) setHsv(hexToHsv(hex));
  }, [hex]); // eslint-disable-line react-hooks/exhaustive-deps
  const [draft, setDraft] = useState<string | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const hexId = useId();

  const commit = (next: Hsv) => {
    setHsv(next);
    const h = hsvToHex(next);
    if (valueProp === undefined) setInner(h);
    onValueChange?.(h);
  };

  const setFromPointer = (e: ReactPointerEvent) => {
    const rect = areaRef.current!.getBoundingClientRect();
    const s = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const v = 1 - Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    commit({ ...hsv, s, v });
  };

  const handleAreaKey = (e: ReactKeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const map: Record<string, Partial<Hsv>> = {
      ArrowRight: { s: Math.min(1, hsv.s + step) },
      ArrowLeft: { s: Math.max(0, hsv.s - step) },
      ArrowUp: { v: Math.min(1, hsv.v + step) },
      ArrowDown: { v: Math.max(0, hsv.v - step) },
    };
    const change = map[e.key];
    if (change) {
      e.preventDefault();
      commit({ ...hsv, ...change });
    }
  };

  const pureHue = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  return (
    <div data-slot="color-picker" className={cn("flex w-64 flex-col gap-4", className)} {...props}>
      {/* saturation × brightness area */}
      <div
        ref={areaRef}
        role="slider"
        tabIndex={0}
        aria-label={labels?.area ?? "Saturation and brightness"}
        aria-valuetext={`${describeColor(hex)}, saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          setFromPointer(e);
        }}
        onPointerMove={(e) => e.buttons === 1 && setFromPointer(e)}
        onKeyDown={handleAreaKey}
        className="relative h-40 cursor-crosshair touch-none bg-origin-border rounded-[16px] border-[3px] border-edge shadow-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus"
        style={{ backgroundImage: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pureHue})` }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-6 -translate-x-1/2 translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_3px_6px_rgb(0_0_0/0.35)]"
          style={{ left: `${hsv.s * 100}%`, bottom: `${hsv.v * 100}%`, background: hex }}
        />
      </div>

      {/* hue strip */}
      <SliderPrimitive.Root
        value={[hsv.h]}
        min={0}
        max={359}
        step={1}
        onValueChange={([h]) => commit({ ...hsv, h: h ?? 0 })}
        className="relative flex h-6 touch-none select-none items-center"
      >
        <SliderPrimitive.Track
          className="relative h-4 grow rounded-pill bg-origin-border border-2 border-edge shadow-[0_0_0_1px_var(--yay-color-cutline)]"
          style={{ backgroundImage: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
        />
        <SliderPrimitive.Thumb
          aria-label={labels?.hue ?? "Hue"}
          aria-valuetext={`${Math.round(hsv.h)} degrees`}
          className="block size-6 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_3px_6px_rgb(0_0_0/0.35)] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
          style={{ background: pureHue }}
        />
      </SliderPrimitive.Root>

      {/* hex box */}
      <div className="flex items-center gap-2">
        <label htmlFor={hexId} className="font-display text-xs font-bold uppercase tracking-[0.08em] text-fg-muted min-w-0 wrap-anywhere">
          {labels?.hex ?? "Hex"}
        </label>
        <input
          id={hexId}
          value={draft ?? hex}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => {
            setDraft(e.target.value);
            const n = normalizeHex(e.target.value);
            if (n && n.length === 7 && e.target.value.replace("#", "").length === 6) commit(hexToHsv(n));
          }}
          onBlur={() => {
            const n = normalizeHex(draft ?? "");
            if (n) commit(hexToHsv(n));
            setDraft(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="h-9 min-w-0 flex-1 rounded-[10px] border-2 border-line bg-surface px-2.5 font-mono text-sm uppercase outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
        />
        <span aria-hidden="true" className="size-9 shrink-0 rounded-[10px] border-[3px] border-edge shadow-sticker" style={{ background: hex }} />
      </div>

      {presets.length ? (
        <div role="group" aria-label={labels?.presets ?? "Preset colours"} className="flex flex-wrap gap-2">
          {presets.map((p) => {
            const active = normalizeHex(p.color) === hex;
            return (
              <button
                key={p.color}
                type="button"
                aria-label={p.name}
                aria-pressed={active}
                onClick={() => commit(hexToHsv(normalizeHex(p.color)!))}
                className={cn(
                  "grid size-8 place-items-center rounded-full border-[3px] border-edge shadow-sticker",
                  "transition-[box-shadow] duration-(--yay-duration-base) hover:shadow-sticker-lift",
                  "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
                  readableOn(p.color) === "dark" ? "text-[#1d1a2b]" : "text-white",
                )}
                style={{ background: p.color }}
              >
                {active ? <CheckIcon className="size-3.5" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export interface ColorPickerProps
  extends Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  presets?: ColorPickerPanelProps["presets"];
}

export const ColorPicker = ({
  value: valueProp,
  defaultValue = "#f0492b",
  onValueChange,
  presets,
  className,
  ...props
}: ColorPickerProps) => {
  const controlProps = useFieldControl(props) as ComponentProps<"button">;
  const [inner, setInner] = useState(normalizeHex(defaultValue) ?? "#f0492b");
  const hex = normalizeHex(valueProp ?? "") ?? inner;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          {...controlProps}
          className={cn(
            "flex h-11 w-full min-w-0 items-center gap-3 rounded-sticker border-2 border-line bg-surface ps-1.5 pe-3.5 text-start",
            "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)] transition-[border-color] hover:border-fg-muted/60 data-[state=open]:border-fg",
            "outline-none focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
            "disabled:cursor-not-allowed disabled:opacity-55",
            className,
          )}
        >
          <span aria-hidden="true" className="size-8 shrink-0 rounded-[9px] border-[3px] border-edge shadow-sticker" style={{ background: hex }} />
          <span className="min-w-0 truncate font-mono text-sm uppercase">{hex}</span>
          <span className="sr-only">, {describeColor(hex)}</span>
        </button>
      </PopoverTrigger>
      <PopoverPrimitive.Portal container={usePortalContainer()}>
        <PopoverPrimitive.Content
          sideOffset={8}
          align="start"
          collisionPadding={12}
          className={cn(floatingSurface, "origin-(--radix-popover-content-transform-origin) p-4")}
        >
          <ColorPickerPanel
            value={hex}
            presets={presets}
            onValueChange={(h) => {
              if (valueProp === undefined) setInner(h);
              onValueChange?.(h);
            }}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </Popover>
  );
};
