"use client";

import * as React from "react";

/**
 * The home page's live demos, laid out like a sticker sheet: two masonry columns on wide screens,
 * so short cards don't leave holes next to tall ones.
 * On phones and tablets the first few demos show and the rest wait behind one button,
 * so the page doesn't turn into ten screens of scrolling.
 */
export function SheetGrid({ total, children }: { total: number; children: React.ReactNode }) {
  const shown = 4; // matches the :nth-child(n + 5) rule for .home-sheet in globals.css
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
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
}
