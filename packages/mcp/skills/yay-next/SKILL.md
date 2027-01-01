---
name: yay-next
description: Build and fix Next.js App Router apps, covering server and client components, data loading, caching, server actions, routes and metadata, with the rules of the version that is installed. Use when a project uses Next.js and someone adds a page or route, loads or changes data, or asks why something is stale, slow or broken in production.
---

# Yay Next

Next.js changes its rules between versions. Check the installed one before you trust your memory.

## 1. Read the right docs

1. Find the version in `node_modules/next/package.json`, and read `next.config`.
2. If `node_modules/next/dist/docs` exists, search it. Those docs match this project exactly. Otherwise, use the online docs for that version.
3. See if the project uses `app/` or `pages/`. These rules are for `app/`. Don't mix the two by accident.

Things that often go wrong because they changed:

- `params`, `searchParams`, `cookies()` and `headers()` are async in newer versions. Await them.
- `fetch` isn't cached by default since version 15.
- From version 16, `middleware.ts` is called `proxy.ts`.
- With `cacheComponents` on, you choose what to cache with `"use cache"`. Older route settings such as `dynamic` and `revalidate` don't belong there.

## 2. Server first

- Every component runs on the server until a file says `"use client"`. Keep it that way until you need a click, state, an effect or a browser API.
- Put `"use client"` on the small part that needs it, not on the page. Everything that file imports goes to the browser too.
- A server component can still sit inside a client one. Pass it as `children`.
- Only plain data crosses over, and everyone can read it. Pass the three fields you show, not the whole user.
- Put `import "server-only"` in files with secrets or database code.

## 3. Load data

- Load it in the server component that shows it. Your own pages don't need to call your own API routes. Call the function.
- Requests that don't need each other start together, with `Promise.all`.
- Wrap slow parts in `<Suspense>` with a placeholder of the same size, so the rest shows at once.
- Wrap a read in React's `cache` if several components need it in one request.

## 4. Cache on purpose

For each piece of data, answer two questions: how old may it be, and is it the same for everyone?

- Never put something personal in a shared cache. Read cookies outside a cached function.
- Give cached data a tag, and clear that tag when the data changes.
- After someone's own change they must see it right away: `updateTag` in a server action. For everything else, `revalidateTag(tag, "max")`. Both as of version 16, so check yours.
- Test caching with `next build` and `next start`. The development server behaves differently.

## 5. Change data

- A server action is a public address. Anyone can call it with anything. Check who it is, what they may do and what they sent, every time, inside the action.
- A check in the proxy or in a layout is only a first filter. The real one sits next to the data.
- Return errors people can fix. Throw for the ones they can't.
- `redirect()` works by throwing, so don't call it inside `try`.

## 6. Finish the page

- `loading`, `error` and `not-found` where they help. A missing item calls `notFound()`, so search engines get a real 404.
- A title and a description for every page. `generateMetadata` if they depend on data.
- `next/image` with sizes, and the main picture loads first. `next/font` for fonts. `next/link` for links inside the site.
- Only names that start with `NEXT_PUBLIC_` reach the browser. They're public, so never put a secret in one.

## Before you finish

Run `next build` and read its list: is each page static or dynamic, as you meant it? Start it, open the page by link and by reload, and look for hydration warnings. Say which version you worked with.
