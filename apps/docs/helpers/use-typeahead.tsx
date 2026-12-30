"use client";

import { useState } from "react";
import { useTypeahead } from "@yaykit/ui";

const Example = () => {
  const cities = ["Berlin", "Bogotá", "Lisbon", "Lima", "Oslo", "Porto"];
  const [current, setCurrent] = useState(0);
  const onKeyDown = useTypeahead(cities, setCurrent, { current });
  return (
    <div className="flex flex-col items-center gap-3">
      <ul role="listbox" aria-label="City" tabIndex={0} aria-activedescendant={`city-${current}`} onKeyDown={onKeyDown} className="m-0 w-48 list-none rounded-card border-2 border-line bg-surface p-2 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
        {cities.map((city, i) => <li key={city} id={`city-${i}`} role="option" aria-selected={i === current} onClick={() => setCurrent(i)} className="cursor-pointer rounded-[8px] px-3 py-1.5 aria-selected:bg-primary aria-selected:text-on-primary">{city}</li>)}
      </ul>
      <p className="m-0 text-sm text-fg-muted">Click the list, then type “li”.</p>
    </div>
  );
};

export default Example;
