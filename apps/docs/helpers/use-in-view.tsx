"use client";

import { useRef } from "react";
import { cn, useInView } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: false, threshold: 0.6, margin: "0px" });
  return (
    <div ref={ref} className={cn("rounded-card border-2 border-edge px-8 py-10 font-display text-xl font-bold transition-colors duration-500", seen ? "bg-success text-on-success" : "bg-surface")}>
      {seen ? "I can see you" : "Scroll to me"}
    </div>
  );
};

export default Example;
