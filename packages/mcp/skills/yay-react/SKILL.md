---
name: yay-react
description: Write and repair React components, hooks and state the simple way, without needless effects, copied state or re-renders. Use when someone builds or changes a React component or custom hook, asks where state should live, or has a loop, a stale value or too many re-renders.
---

# Yay React

Most React bugs come from state that is kept twice, and from effects that shouldn't exist. Start there.

## 1. Look first

- Read `package.json`: which React version, and is the React Compiler on? With the compiler, don't add `memo`, `useMemo` or `useCallback` by habit.
- Look at two or three components nearby. Follow their naming, files and styling.
- Search for a component or hook that already does this before you write one.

## 2. State

Go down this list and stop at the first yes:

1. Can it be worked out from props or other state? Work it out while rendering. Don't store it.
2. Should a reload or a shared link keep it, like a filter, tab or page number? Put it in the URL.
3. Does it come from a server? Use the project's data library or framework. Don't copy the answer into `useState`.
4. Does one component need it? `useState`, right there.
5. Do a few need it? Move it up to the closest parent they share.
6. Do many, far apart, need it? Context for what changes rarely. A small store for what changes often.

Keep one value for one fact. `status: "idle" | "sending" | "failed"` beats three booleans that can disagree. Keep the id of the selected item, not a copy of the item.

## 3. Effects

An effect is for keeping something **outside** React in step: a socket, a timer, a browser event, a map library. It is not for:

| You want to | Do this instead |
| --- | --- |
| Work something out from props or state | Do it while rendering |
| React to a click or a submit | Do it in the event handler |
| Start fresh when an id changes | Give the component a `key` |
| Tell the parent that something changed | Call the callback in the same handler |
| Load data | The framework, a data library, or `use` with Suspense |

When you do need one: list every value it reads, clean up what it starts, and let the last request win. In development, Strict Mode runs it twice. If that breaks something, the clean-up is missing. Never silence the dependency warning.

## 4. Components

- One job each. Split when a part has its own state or its own name, not because of a line count.
- Pass `children` before you invent a prop for content. Five true/false props usually mean two components.
- Don't define a component inside another one. It loses its state on every render.
- Use a real id as the `key`. An index only works for a list that never changes order.
- Update with a new array or object. Never change the old one.
- Real elements: `<button>`, `<a href>`, `<label>`. Every state has a look: loading, empty, error, done.
- A hook shares behaviour. If it calls no other hook, it's a plain function, so don't name it `use…`.

## 5. Slow?

Measure with the React Profiler first. Then: move state down to where it's used, pass the slow part in as `children`, show fewer rows, use `startTransition` or `useDeferredValue` for heavy updates. Memo comes last, and only if the numbers show it helps.

## Before you finish

Run types, lint and tests. Use it once in a browser: type, click twice fast, go away and come back. The console should be empty. Then say what you changed, and which effect or state you could remove.
