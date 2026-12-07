import type { ReactNode } from "react";

export interface DemoSection {
  id: string;
  title: string;
  description?: string;
  code: string;
  render: () => ReactNode;
  align?: "center" | "start";
  /** Show Replay / Slow-mo / Calm controls on the preview. */
  motion?: boolean;
}

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ComponentDoc {
  importLine: string;
  sections: DemoSection[];
  a11y: string[];
  props: PropRow[];
  /** Which part the props table describes, when a component has several parts. */
  propsFor?: string;
}
