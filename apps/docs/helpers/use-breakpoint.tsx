"use client";

import { useBreakpoint } from "@yaykit/ui";

const Example = () => {
  const now = useBreakpoint();
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
      {["base", "sm", "md", "lg", "xl", "2xl"].map((name) => (
        <li key={name} aria-current={name === now || undefined} className="rounded-pill border-2 border-line px-3 py-1 font-mono text-sm font-bold aria-[current]:border-edge aria-[current]:bg-primary aria-[current]:text-on-primary">{name}</li>
      ))}
    </ul>
  );
};

export default Example;
