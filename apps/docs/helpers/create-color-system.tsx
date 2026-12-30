"use client";

import { useState } from "react";
import { createColorSystem } from "@yaykit/ui";

const Example = () => {
  const [brand, setBrand] = useState("#0f6e4f");
  const { ramps } = createColorSystem(brand);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex h-16 w-full overflow-hidden rounded-card">{Object.entries(ramps.brand).map(([step, color]) => <span key={step} title={`${step}: ${color}`} className="flex-1" style={{ background: color }} />)}</div>
      <input type="color" aria-label="Your color" value={brand} onChange={(event) => setBrand(event.target.value)} className="h-10 w-20" />
    </div>
  );
};

export default Example;
