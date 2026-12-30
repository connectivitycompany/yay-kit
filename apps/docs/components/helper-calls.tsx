"use client";

import { useId, useState } from "react";
import { Input, useIsClient } from "@yaykit/ui";
import { helperCalls } from "@/lib/helper-calls";

const two = (n: number) => String(n).padStart(2, "0");
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const show = (value: unknown): string => {
  if (typeof value === "string") return JSON.stringify(value);
  if (value instanceof Date) return `${days[value.getDay()]} ${value.getDate()} ${months[value.getMonth()]} ${value.getFullYear()}, ${two(value.getHours())}:${two(value.getMinutes())}`;
  if (Array.isArray(value)) return `[${value.map(show).join(", ")}]`;
  if (value && typeof value === "object") return `{ ${Object.entries(value).map(([key, inner]) => `${/^[\w$]+$/.test(key) && !/^\d+\D/.test(key) ? key : JSON.stringify(key)}: ${show(inner)}`).join(", ")} }`;
  return String(value);
};

/** A function's calls with their answers. They're worked out here, in the visitor's browser, so what you read is what you'd get. */
export const HelperCallsView = ({ slug }: { slug: string }) => {
  const { setup, calls, tryIt } = helperCalls[slug]!;
  const [text, setText] = useState(tryIt?.start ?? "");
  const id = useId();
  // languages can be written a little differently by the server and by each browser
  const ready = useIsClient();
  return (
    <div className="flex flex-col gap-4">
      {setup ? <pre className="m-0 whitespace-pre-wrap rounded-[14px] bg-sunken px-4 py-3 font-mono text-sm [overflow-wrap:anywhere]"><code>{setup}</code></pre> : null}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {calls.map(([code, run]) => (
          <li key={code} className="flex flex-col gap-1.5 rounded-[14px] border-2 border-line bg-surface px-4 py-3 font-mono text-sm">
            <code className="whitespace-pre-wrap [overflow-wrap:anywhere]">{code}</code>
            <output className="min-h-5 font-bold text-primary [overflow-wrap:anywhere]"><span aria-hidden="true" className="me-2 font-normal text-fg-muted">→</span>{ready ? show(run()) : null}</output>
          </li>
        ))}
      </ul>
      {tryIt ? (
        <div className="flex flex-col gap-2 rounded-card border-(length:--yay-edge-width) border-edge bg-sunken p-5">
          <label htmlFor={id} className="font-display font-bold">Try it: {tryIt.label.toLowerCase()}</label>
          <Input id={id} value={text} onChange={(event) => setText(event.target.value)} className="max-w-md" />
          <output htmlFor={id} className="min-h-6 font-mono font-bold text-primary [overflow-wrap:anywhere]">{ready ? show(tryIt.run(text)) : null}</output>
        </div>
      ) : null}
    </div>
  );
};
