"use client";

import { useId, useState, type ReactNode } from "react";

export const SheetGrid = ({ total, children }: { total: number; children: ReactNode }) => {
  const shown = 4;
  const [open, setOpen] = useState(false);
  const id = useId();
  const more = total - shown;
  return (
    <>
      <div
        id={id}
        data-open={open ? "" : undefined}
        className="home-sheet gap-8 lg:columns-2 [&>*]:mb-8 [&>*]:break-inside-avoid"
      >
        {children}
      </div>
      {more > 0 ? (
        <div className="flex justify-center lg:hidden">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((v) => !v)}
            className="rounded-pill border-2 border-dashed border-line px-5 py-2.5 font-display font-bold text-fg outline-none transition-colors hover:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {open ? "Show fewer demos" : `Show ${more} more demos`}
          </button>
        </div>
      ) : null}
    </>
  );
};
