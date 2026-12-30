"use client";

import { Input, useLatestRequest } from "@yaykit/ui";

const Example = () => {
  const cities = ["Berlin", "Bogotá", "Lima", "Lisbon", "Ljubljana", "Oslo"];
  const { data, loading, run } = useLatestRequest(async (text: string) => {
    // pretend to ask a server that's sometimes slow
    await new Promise((done) => setTimeout(done, Math.random() * 900));
    return cities.filter((city) => city.toLowerCase().startsWith(text.toLowerCase()));
  });
  return (
    <div className="flex flex-col items-center gap-3">
      <Input type="search" aria-label="City" placeholder="Try L, then Li" onChange={(event) => run(event.target.value)} />
      <p role="status" className="m-0 h-6">{loading ? "Looking…" : data ? data.join(", ") || "No such city" : ""}</p>
    </div>
  );
};

export default Example;
