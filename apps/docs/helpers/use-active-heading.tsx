"use client";

import { useActiveHeading } from "@yaykit/ui";

const Example = () => {
  const parts = ["pick", "pay", "post"];
  const active = useActiveHeading(parts.map((id) => `guide-${id}`), 300);
  return (
    <div className="grid w-full max-w-md grid-cols-[6rem_1fr] gap-6">
      <ul className="sticky top-24 m-0 flex h-fit list-none flex-col gap-1 p-0">
        {parts.map((id) => (
          <li key={id} aria-current={active === `guide-${id}` || undefined} className="border-s-3 border-line ps-3 capitalize text-fg-muted aria-[current]:border-primary aria-[current]:font-bold aria-[current]:text-fg">{id}</li>
        ))}
      </ul>
      <div>
        {parts.map((id) => (
          <div key={id} className="min-h-64">
            <h3 id={`guide-${id}`} className="m-0 font-display text-xl font-bold capitalize">{id}</h3>
            <p className="text-fg-muted">Scroll the page to see the list on the left follow.</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Example;
