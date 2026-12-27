export type Files = Record<string, string>;
export const MAIN = "src/Demo.tsx";

/** `next dev` won't send scripts to a sealed frame, so only there it shares the page's origin. */
export const SEALED = process.env.NODE_ENV === "production";

const cache = new Map<string, Promise<Record<string, Files>>>();

/** The runnable files behind a primitive's previews, fetched once. */
export const loadSandbox = (slug: string) => {
  let found = cache.get(slug);
  if (!found) {
    found = fetch(`/sandbox/${slug}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Record<string, Files>>;
    });
    found.catch(() => cache.delete(slug));
    cache.set(slug, found);
  }
  return found;
};

/** What the page and the live frame say to each other. */
export type ToFrame = { yay: "run"; files: Files; full: boolean } | { yay: "look"; look: Record<string, string> };
export type FromFrame = { yay: "ready" } | { yay: "ran"; height: number } | { yay: "size"; height: number } | { yay: "error"; message: string };
