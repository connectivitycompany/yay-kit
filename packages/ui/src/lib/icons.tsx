import type { ComponentProps } from "react";

/* Small internal icon set — chunky round strokes to match the sticker edge. */

type IconProps = ComponentProps<"svg">;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const CheckIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const MinusIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M6 12h12" />
  </svg>
);

export const CloseIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M7 7l10 10M17 7L7 17" />
  </svg>
);

export const ChevronDownIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M6.5 9.5l5.5 5.5 5.5-5.5" />
  </svg>
);

export const ChevronUpIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M6.5 14.5L12 9l5.5 5.5" />
  </svg>
);

export const ChevronRightIcon = (props: IconProps) => (
  <svg {...base} {...props}>
    <path d="M9.5 6.5l5.5 5.5-5.5 5.5" />
  </svg>
);

export const DotIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <circle cx="12" cy="12" r="5" fill="currentColor" />
  </svg>
);

export const SparkIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path
      fill="currentColor"
      d="M12 2.5c.5 4.6 2.6 7 7.5 7.5v.1c-4.9.5-7 2.9-7.5 7.5h-.1c-.5-4.6-2.6-7-7.4-7.5V10c4.8-.5 6.9-2.9 7.4-7.5Z"
    />
  </svg>
);

export const AlertIcon = (props: IconProps) => (
  <svg {...base} strokeWidth={2.6} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.5h.01" />
  </svg>
);
