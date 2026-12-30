"use client";

import { useState } from "react";
import { SegmentedControl, useFetch } from "@yaykit/ui";

const Example = () => {
  const [slug, setSlug] = useState("button");
  const { data, error, loading } = useFetch<{ title: string; description: string }>(`/r/${slug}.json`);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
      <SegmentedControl aria-label="Primitive" value={slug} onValueChange={setSlug} options={["button", "dialog", "missing"].map((value) => ({ value, label: value }))} />
      <p role="status" className="m-0 min-h-12">{loading ? "Loading…" : error ? `That didn’t work: ${error.message}` : data?.description}</p>
    </div>
  );
};

export default Example;
