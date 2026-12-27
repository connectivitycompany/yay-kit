/**
 * What arrived in each release, newest first.
 *
 * Only the first batch wears the "New" label on the site. When you add pieces, put a new batch on top
 * with the version they'll ship in, and the label moves to them by itself.
 * If that release isn't out yet and already has a batch here, add to that batch instead.
 */
const batches: { version: string; pieces: string[] }[] = [
  {
    version: "0.3.0",
    pieces: [
      "/primitives/waitlist",
      "/primitives/upgrade-prompt",
      "/primitives/trial-banner",
      "/primitives/referral-card",
      "/primitives/cancel-flow",
      "/primitives/savings-calculator",
    ],
  },
];

const newest = new Set(batches[0]?.pieces);

/** Takes the piece's page, e.g. "/primitives/waitlist", "/sections/…", "/ui/…" or "/templates/…". */
export const isNew = (href: string) => newest.has(href);
export const newPieces = [...newest];
