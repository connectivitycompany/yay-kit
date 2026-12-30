import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { StrictMode, useRef, type ReactNode, type RefObject } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as kit from "../index";

const strict = { wrapper: ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode> };
const refTo = (el: HTMLElement | null): RefObject<HTMLElement | null> => ({ current: el });
const box = () => document.body.appendChild(document.createElement("div"));
const later = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
/** jsdom has no PointerEvent fields we can set through fireEvent. */
const pointer = (type: string, el: EventTarget, { pointerType = "mouse", ...init }: MouseEventInit & { pointerType?: string } = {}) =>
  act(() => { el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, ...init }), { pointerId: 1, isPrimary: true, pointerType })); });
const set = (target: object, key: string, value: unknown) => Object.defineProperty(target, key, { configurable: true, writable: true, value });

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
});

describe("size and scroll", () => {
  it("useWindowSize", () => {
    const { result } = renderHook(() => kit.useWindowSize(), strict);
    act(() => { set(window, "innerWidth", 700); set(window, "innerHeight", 500); window.dispatchEvent(new Event("resize")); });
    expect(result.current).toEqual({ width: 700, height: 500 });
  });
  it("useMeasure", () => {
    let changed = () => {};
    vi.stubGlobal("ResizeObserver", class { constructor(run: () => void) { changed = run; } observe() {} disconnect() {} });
    const el = box(), ref = refTo(el);
    set(el, "offsetWidth", 100); set(el, "offsetHeight", 40);
    const { result } = renderHook(() => kit.useMeasure(ref), strict);
    expect(result.current).toEqual({ width: 100, height: 40 });
    set(el, "offsetWidth", 150);
    act(() => changed());
    expect(result.current.width).toBe(150);
  });
  it("useMediaQuery, useBreakpoint, useOrientation, useIsMobile", () => {
    let width = 800;
    const all = new Set<() => void>();
    vi.stubGlobal("matchMedia", (q: string) => ({
      get matches() {
        const min = /min-width: ([\d.]+)rem/.exec(q), max = /max-width: ([\d.]+)px/.exec(q);
        return min ? width >= Number(min[1]) * 16 : max ? width <= Number(max[1]) : q.includes("portrait") && width < 600;
      },
      addEventListener: (_: string, run: () => void) => all.add(run), removeEventListener: (_: string, run: () => void) => all.delete(run),
    }));
    const { result, unmount } = renderHook(() => [kit.useBreakpoint(), kit.useIsMobile(), kit.useOrientation(), kit.useMediaQuery("(min-width: 40rem)")]);
    expect(result.current).toEqual(["md", false, "landscape", true]);
    act(() => { width = 320; all.forEach((run) => run()); window.dispatchEvent(new Event("resize")); });
    expect(result.current).toEqual(["base", true, "portrait", false]);
    unmount();
    expect(all.size).toBe(0);
  });
  it("useScreen", () => {
    set(window.screen, "width", 1440);
    expect(renderHook(() => kit.useScreen()).result.current.width).toBe(1440);
  });
  it("useWindowScroll and useScrollDirection", () => {
    const go = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { result } = renderHook(() => ({ ...kit.useWindowScroll(), direction: kit.useScrollDirection() }), strict);
    const to = (y: number) => act(() => { set(window, "scrollY", y); window.dispatchEvent(new Event("scroll")); });
    to(100);
    expect([result.current.y, result.current.direction]).toEqual([100, "down"]);
    to(97);
    expect(result.current.direction).toBe("down");
    to(60);
    expect(result.current.direction).toBe("up");
    result.current.scrollTo({ y: 0 });
    expect(go).toHaveBeenCalledWith({ left: undefined, top: 0, behavior: "smooth" });
    to(0);
  });
  it("useScrollLock waits for the last lock", () => {
    document.body.style.overflow = "auto";
    const a = renderHook(({ on }) => kit.useScrollLock(on), { initialProps: { on: true }, ...strict });
    const b = renderHook(() => kit.useScrollLock());
    expect(document.body.style.overflow).toBe("hidden");
    a.rerender({ on: false });
    expect(document.body.style.overflow).toBe("hidden");
    b.unmount();
    expect(document.body.style.overflow).toBe("auto");
  });
  it("useActiveHeading", async () => {
    const tops: Record<string, number> = { a: -50, b: 90, c: 600 };
    for (const id of Object.keys(tops)) { const el = box(); el.id = id; el.getBoundingClientRect = () => ({ top: tops[id] }) as DOMRect; }
    const { result } = renderHook(() => kit.useActiveHeading(["a", "b", "c"]), strict);
    expect(result.current).toBe("b");
    tops.c = 10;
    window.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(result.current).toBe("c"));
  });
  it("useSafeArea cleans up", () => {
    const { result, unmount } = renderHook(() => kit.useSafeArea(), strict);
    expect(result.current).toEqual({ top: 0, right: 0, bottom: 0, left: 0 });
    unmount();
    expect(document.querySelectorAll("body > div[style]")).toHaveLength(0);
  });
  it("useFullscreen", async () => {
    const el = box(), ref = refTo(el);
    const now = (value: Element | null) => { set(document, "fullscreenElement", value); document.dispatchEvent(new Event("fullscreenchange")); };
    set(document, "fullscreenEnabled", true);
    el.requestFullscreen = async () => now(el);
    document.exitFullscreen = async () => now(null);
    const { result } = renderHook(() => kit.useFullscreen(ref), strict);
    expect([result.current.supported, result.current.full]).toEqual([true, false]);
    await act(async () => { await result.current.toggle(); });
    expect(result.current.full).toBe(true);
    await act(async () => { await result.current.toggle(); });
    expect(result.current.full).toBe(false);
  });
  it("usePageVisible", () => {
    const { result } = renderHook(() => kit.usePageVisible());
    expect(result.current).toBe(true);
    act(() => { set(document, "visibilityState", "hidden"); document.dispatchEvent(new Event("visibilitychange")); });
    expect(result.current).toBe(false);
    set(document, "visibilityState", "visible");
  });
});

describe("pointer and keys", () => {
  it("useEventListener uses the newest handler and stops", () => {
    const first = vi.fn(), second = vi.fn(), el = box(), ref = refTo(el);
    const { rerender, unmount } = renderHook(({ run }) => kit.useEventListener("click", run, ref), { initialProps: { run: first }, ...strict });
    el.click();
    rerender({ run: second });
    el.click();
    unmount();
    el.click();
    expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 1]);
  });
  it("useClickOutside with several refs", () => {
    const run = vi.fn(), a = box(), b = box(), inside = a.appendChild(document.createElement("i"));
    const { rerender } = renderHook(({ on }) => kit.useClickOutside([refTo(a), refTo(b)], run, on), { initialProps: { on: true }, ...strict });
    pointer("pointerdown", inside); pointer("pointerdown", b);
    expect(run).not.toHaveBeenCalled();
    pointer("pointerdown", document.body);
    expect(run).toHaveBeenCalledTimes(1);
    rerender({ on: false });
    pointer("pointerdown", document.body);
    expect(run).toHaveBeenCalledTimes(1);
  });
  it("useClickAnywhere", () => {
    const run = vi.fn();
    renderHook(() => kit.useClickAnywhere(run), strict);
    box().click();
    expect(run).toHaveBeenCalledTimes(1);
  });
  it("useHover leaves fingers out", () => {
    const el = box(), ref = refTo(el);
    const { result } = renderHook(() => kit.useHover(ref), strict);
    pointer("pointerenter", el);
    expect(result.current).toBe(true);
    pointer("pointerleave", el);
    pointer("pointerenter", el, { pointerType: "touch" });
    expect(result.current).toBe(false);
  });
  it("useLongPress leaves out the click that follows", async () => {
    vi.useFakeTimers();
    const long = vi.fn(), short = vi.fn();
    const Button = () => <button {...kit.useLongPress(long)} onClick={short}>Hold</button>;
    render(<Button />, strict);
    const button = screen.getByRole("button");
    fireEvent.pointerDown(button); fireEvent.pointerUp(button); fireEvent.click(button);
    expect([long.mock.calls.length, short.mock.calls.length]).toEqual([0, 1]);
    fireEvent.pointerDown(button);
    await later(500);
    fireEvent.pointerUp(button); fireEvent.click(button);
    expect([long.mock.calls.length, short.mock.calls.length]).toEqual([1, 1]);
    fireEvent.click(button);
    expect(short).toHaveBeenCalledTimes(2);
  });
  it("useSwipe", () => {
    const run = vi.fn(), el = box(), ref = refTo(el);
    renderHook(() => kit.useSwipe(ref, run), strict);
    const swipe = (x: number, y: number) => { pointer("pointerdown", el, { clientX: 100, clientY: 100 }); pointer("pointerup", window, { clientX: 100 + x, clientY: 100 + y }); };
    swipe(-80, 5); swipe(80, 5); swipe(10, 0); swipe(0, 90);
    expect(run.mock.calls).toEqual([["left"], ["right"]]);
    expect(el.style.touchAction).toBe("pan-y");
  });
  it("useDrag stays inside its limits, with keys too", () => {
    const { result } = renderHook(() => kit.useDrag({ limits: { x: [0, 25] } }), strict);
    const press = (key: string) => act(() => result.current.dragProps.onKeyDown({ key, preventDefault() {} } as never));
    press("ArrowRight"); press("ArrowRight"); press("ArrowRight"); press("ArrowUp");
    expect([result.current.x, result.current.y]).toEqual([25, -10]);
    act(() => result.current.dragProps.onPointerDown({ button: 0, currentTarget: { setPointerCapture() {} }, pointerId: 1, clientX: 100, clientY: 100 } as never));
    act(() => result.current.dragProps.onPointerMove({ clientX: 90, clientY: 130 } as never));
    expect([result.current.x, result.current.y, result.current.dragging]).toEqual([15, 20, true]);
    act(() => result.current.dragProps.onPointerUp());
    act(() => result.current.reset());
    expect([result.current.x, result.current.dragging]).toEqual([0, false]);
  });
  it("useMouse", async () => {
    const el = box(), ref = refTo(el);
    el.getBoundingClientRect = () => ({ left: 10, top: 10, width: 50, height: 50 }) as DOMRect;
    const { result } = renderHook(() => kit.useMouse(ref), strict);
    pointer("pointermove", window, { clientX: 30, clientY: 40 });
    await vi.waitFor(() => expect(result.current).toEqual({ x: 20, y: 30, inside: true }));
  });
  it("useKeyPress ignores typing and lets go on blur", () => {
    const run = vi.fn(), field = document.body.appendChild(document.createElement("input"));
    const { result } = renderHook(() => kit.useKeyPress("a", run), strict);
    fireEvent.keyDown(field, { key: "a" });
    expect(result.current).toBe(false);
    fireEvent.keyDown(window, { key: "A" }); fireEvent.keyDown(window, { key: "a", repeat: true });
    expect([result.current, run.mock.calls.length]).toEqual([true, 1]);
    fireEvent.blur(window);
    expect(result.current).toBe(false);
  });
  it("useTypeahead", async () => {
    vi.useFakeTimers();
    let current = -1;
    const names = ["Ana", "Åsa", "Ben", "Bea Lee"];
    const { result, rerender } = renderHook(() => kit.useTypeahead(names, (i) => { current = i; }, { current }), strict);
    const type = (key: string) => { act(() => result.current({ key, preventDefault() {} } as never)); rerender(); };
    type("a"); expect(current).toBe(0);
    type("a"); expect(current).toBe(1);
    await later(700);
    for (const key of "bea l") type(key);
    expect(current).toBe(3);
  });
  it("useRovingFocus", () => {
    const Bar = () => { const { itemProps } = kit.useRovingFocus(3); return <div>{["a", "b", "c"].map((n, i) => <button key={n} {...itemProps(i)}>{n}</button>)}</div>; };
    render(<Bar />, strict);
    const [a, , c] = screen.getAllByRole("button");
    act(() => a!.focus());
    fireEvent.keyDown(a!, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(c);
    expect([a!.tabIndex, c!.tabIndex]).toEqual([-1, 0]);
    fireEvent.keyDown(c!, { key: "Home" });
    expect(document.activeElement).toBe(a);
  });
  it("useFileDrop filters and counts", () => {
    const run = vi.fn(), el = box(), ref = refTo(el);
    const { result } = renderHook(() => kit.useFileDrop(ref, run, { accept: "image/*,.pdf" }), strict);
    const files = [new File([""], "a.png", { type: "image/png" }), new File([""], "b.PDF"), new File([""], "c.txt", { type: "text/plain" })];
    const drag = (type: string) => act(() => { el.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { dataTransfer: { types: ["Files"], files } })); });
    drag("dragenter"); drag("dragenter"); drag("dragleave");
    expect(result.current).toBe(true);
    drag("drop");
    expect(result.current).toBe(false);
    expect(run.mock.calls[0]![0].map((f: File) => f.name)).toEqual(["a.png", "b.PDF"]);
  });
  it("usePaste and usePageLeave", () => {
    const run = vi.fn(), left = vi.fn();
    renderHook(() => { kit.usePaste(run); kit.usePageLeave(left); }, strict);
    act(() => { document.body.dispatchEvent(Object.assign(new Event("paste", { bubbles: true }), { clipboardData: { getData: () => "hello", files: [] } })); });
    expect(run.mock.calls[0]![0]).toEqual({ text: "hello", files: [] });
    fireEvent.mouseOut(document.body, { relatedTarget: document.documentElement });
    expect(left).not.toHaveBeenCalled();
    fireEvent.mouseOut(document.body, { relatedTarget: null });
    expect(left).toHaveBeenCalledTimes(1);
  });
});

describe("state", () => {
  it("useToggle works as a click handler", () => {
    const { result } = renderHook(() => kit.useToggle(), strict);
    act(() => (result.current[1] as (e: unknown) => void)({ type: "click" }));
    expect(result.current[0]).toBe(true);
    act(() => result.current[2](false));
    expect(result.current[0]).toBe(false);
  });
  it("useCounter", () => {
    const { result } = renderHook(() => kit.useCounter(1, { min: 0, max: 3, step: 2 }), strict);
    act(() => result.current.up()); act(() => result.current.up());
    expect([result.current.count, result.current.atMax]).toEqual([3, true]);
    act(() => result.current.set(-9));
    expect([result.current.count, result.current.atMin]).toEqual([0, true]);
    act(() => result.current.reset());
    expect(result.current.count).toBe(1);
  });
  it("usePrevious", () => {
    const { result, rerender } = renderHook(({ v }) => kit.usePrevious(v), { initialProps: { v: 1 }, ...strict });
    expect(result.current).toBeUndefined();
    rerender({ v: 2 }); rerender({ v: 2 });
    expect(result.current).toBe(1);
    rerender({ v: 5 });
    expect(result.current).toBe(2);
  });
  it("useDefault and useObjectState", () => {
    const { result } = renderHook(() => ({ d: kit.useDefault("Guest"), o: kit.useObjectState({ a: 1, b: 2 }) }), strict);
    act(() => { result.current.d[1]("Nora"); result.current.o[1]({ b: 3 }); result.current.o[1]((was) => ({ a: was.b })); });
    expect([result.current.d[0], result.current.o[0]]).toEqual(["Nora", { a: 3, b: 3 }]);
    act(() => { result.current.d[1](null); result.current.o[2](); });
    expect([result.current.d[0], result.current.o[0]]).toEqual(["Guest", { a: 1, b: 2 }]);
  });
  it("useList", () => {
    const { result } = renderHook(() => kit.useList(["a", "b", "c"]), strict);
    act(() => { const [, l] = result.current; l.add("d"); l.move(0, 2); l.remove(0); l.insert(0, "x"); l.update(1, "y"); });
    expect(result.current[0]).toEqual(["x", "y", "a", "d"]);
    act(() => result.current[1].reset());
    expect(result.current[0]).toEqual(["a", "b", "c"]);
  });
  it("useMap, useSet, useQueue", () => {
    const { result } = renderHook(() => ({ m: kit.useMap([["a", 1]]), s: kit.useSet(["a"]), q: kit.useQueue([1]) }), strict);
    act(() => { result.current.m[1].set("b", 2); result.current.m[1].remove("a"); result.current.s[1].toggle("a"); result.current.s[1].toggle("b"); result.current.q.add(2, 3); result.current.q.next(); });
    expect([[...result.current.m[0]], [...result.current.s[0]], result.current.q.items, result.current.q.first]).toEqual([[["b", 2]], ["b"], [2, 3], 2]);
  });
  it("useUndo", () => {
    const { result } = renderHook(() => kit.useUndo(0, 2), strict);
    for (const n of [1, 2, 3, 3]) act(() => result.current.set(n));
    act(() => result.current.undo()); act(() => result.current.undo()); act(() => result.current.undo());
    expect([result.current.value, result.current.canUndo, result.current.canRedo]).toEqual([1, false, true]);
    act(() => result.current.redo());
    expect(result.current.value).toBe(2);
    act(() => result.current.set(9));
    expect(result.current.canRedo).toBe(false);
  });
  it("useStep and usePagination stay in range", () => {
    const { result, rerender } = renderHook(({ total }) => ({ s: kit.useStep(3), p: kit.usePagination({ total, perPage: 10 }) }), { initialProps: { total: 25 }, ...strict });
    act(() => { result.current.s.goTo(99); result.current.p.goTo(99); });
    expect([result.current.s.step, result.current.s.isLast, result.current.s.progress]).toEqual([3, true, 1]);
    expect([result.current.p.page, result.current.p.from, result.current.p.to, result.current.p.hasNext]).toEqual([3, 20, 25, false]);
    rerender({ total: 12 });
    expect([result.current.p.page, result.current.p.to]).toEqual([2, 12]);
    act(() => result.current.p.back());
    expect(result.current.p.page).toBe(1);
  });
  it("useOptimisticList takes a failed change back", async () => {
    const { result } = renderHook(() => kit.useOptimisticList(["a"]), strict);
    let fail = () => {}, finish = () => {};
    let bad: Promise<boolean>, good: Promise<boolean>;
    act(() => { bad = result.current.run((l) => [...l, "bad"], () => new Promise((_, no) => { fail = () => no(new Error()); })); });
    act(() => { good = result.current.run((l) => [...l, "good"], () => new Promise<void>((yes) => { finish = yes; })); });
    expect([result.current.items, result.current.saving]).toEqual([["a", "bad", "good"], true]);
    await act(async () => { finish(); expect(await good).toBe(true); });
    await act(async () => { fail(); expect(await bad).toBe(false); });
    expect([result.current.items, result.current.saving]).toEqual([["a", "good"], false]);
  });
  it("storage is shared, survives rubbish and works when blocked", () => {
    const a = renderHook(() => kit.useLocalStorage("k", { n: 1 }), strict), b = renderHook(() => kit.useReadLocalStorage<{ n: number }>("k"));
    expect([a.result.current[0], b.result.current]).toEqual([{ n: 1 }, null]);
    act(() => { a.result.current[1]({ n: 2 }); a.result.current[1]((was) => ({ n: was.n + 1 })); });
    expect([a.result.current[0], b.result.current]).toEqual([{ n: 3 }, { n: 3 }]);
    act(() => { localStorage.setItem("k", "{oops"); window.dispatchEvent(new Event("storage")); });
    expect(a.result.current[0]).toEqual({ n: 1 });
    act(() => a.result.current[2]());
    expect(localStorage.getItem("k")).toBeNull();
    for (const name of ["getItem", "setItem"] as const) vi.spyOn(Storage.prototype, name).mockImplementation(() => { throw new Error("blocked"); });
    const s = renderHook(() => kit.useSessionStorage("s", 0), strict);
    act(() => s.result.current[1](7));
    expect(s.result.current[0]).toBe(7);
  });
  it("useUrlState", () => {
    history.replaceState(null, "", "/?keep=1#x");
    const { result } = renderHook(() => kit.useUrlState("tab", "all"), strict);
    act(() => result.current[1]("new & old"));
    expect([result.current[0], location.search, location.hash]).toEqual(["new & old", "?keep=1&tab=new+%26+old", "#x"]);
    act(() => result.current[1]("all"));
    expect(location.search).toBe("?keep=1");
  });
});

describe("timing", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  it("useDebounce and useThrottle", async () => {
    const { result, rerender } = renderHook(({ v }) => ({ d: kit.useDebounce(v, 100), t: kit.useThrottle(v, 100) }), { initialProps: { v: 0 }, ...strict });
    await later(100);
    for (const v of [1, 2, 3, 4]) { rerender({ v }); await later(40); }
    expect(result.current.d).toBe(0);
    expect(result.current.t).toBeGreaterThan(0);
    await later(100);
    expect(result.current).toEqual({ d: 4, t: 4 });
  });
  it("useDebouncedCallback", async () => {
    const run = vi.fn();
    const { result, unmount } = renderHook(() => kit.useDebouncedCallback(run, 100), strict);
    result.current(1); result.current(2);
    await later(100);
    expect(run.mock.calls).toEqual([[2]]);
    result.current(3); result.current.flush();
    result.current(4); result.current.cancel();
    result.current(5); unmount();
    await later(200);
    expect(run.mock.calls).toEqual([[2], [3]]);
  });
  it("useInterval, useRandomInterval, useTimeout", async () => {
    const [i, r, t] = [vi.fn(), vi.fn(), vi.fn()];
    const { rerender, result } = renderHook(({ on }) => { kit.useInterval(i, on ? 100 : null); kit.useRandomInterval(r, on ? [50, 100] : null); return kit.useTimeout(t, 150); }, { initialProps: { on: true }, ...strict });
    await later(140);
    result.current.restart();
    await later(140);
    expect([i.mock.calls.length, t.mock.calls.length]).toEqual([2, 0]);
    expect(r.mock.calls.length).toBeGreaterThanOrEqual(2);
    await later(20);
    expect(t).toHaveBeenCalledTimes(1);
    rerender({ on: false });
    const before = r.mock.calls.length, ticks = i.mock.calls.length;
    await later(1000);
    expect([i.mock.calls.length, r.mock.calls.length]).toEqual([ticks, before]);
  });
  it("useCountdown pauses and finishes once", async () => {
    const done = vi.fn();
    const { result } = renderHook(() => kit.useCountdown(5, { onDone: done }), strict);
    act(() => result.current.start());
    await later(2000);
    expect(result.current.left).toBe(3);
    act(() => result.current.pause());
    await later(5000);
    expect(result.current.left).toBe(3);
    act(() => result.current.start());
    await later(3200);
    expect([result.current.left, result.current.running, done.mock.calls.length]).toEqual([0, false, 1]);
    act(() => result.current.reset());
    expect(result.current.left).toBe(5);
  });
  it("useIdle", async () => {
    const { result } = renderHook(() => kit.useIdle(1000), strict);
    await later(900); fireEvent.keyDown(window); await later(900);
    expect(result.current).toBe(false);
    await later(200);
    expect(result.current).toBe(true);
    fireEvent.keyDown(window);
    expect(result.current).toBe(false);
  });
  it("useRetry", async () => {
    const attempt = vi.fn<() => Promise<boolean>>().mockResolvedValueOnce(false).mockRejectedValueOnce(new Error()).mockResolvedValue(true);
    const { result } = renderHook(() => kit.useRetry(attempt, { every: 100, grow: 2 }));
    await later(100); expect(result.current.tries).toBe(2);
    await later(100); expect(result.current.tries).toBe(2);
    await later(100);
    expect(result.current).toEqual({ tries: 3, done: true, gaveUp: false });
    const never = renderHook(() => kit.useRetry(() => false, { every: 10, max: 2 }));
    await later(100);
    expect(never.result.current).toEqual({ tries: 2, done: false, gaveUp: true });
  });
});

describe("browser", () => {
  it("useUpdateEffect skips the first render, in Strict Mode too", () => {
    const seen: number[] = [];
    const { rerender } = renderHook(({ v }) => kit.useUpdateEffect(() => void seen.push(v), [v]), { initialProps: { v: 1 }, ...strict });
    expect(seen).toEqual([]);
    rerender({ v: 2 });
    expect(seen).toEqual([2]);
  });

  it("useControllableState works alone and under a parent", () => {
    const heard: number[] = [];
    const { result, rerender } = renderHook(({ value }: { value?: number }) => kit.useControllableState({ value, defaultValue: 1, onChange: (v) => heard.push(v) }), { initialProps: {}, ...strict });
    act(() => { result.current[1]((n) => n + 1); result.current[1]((n) => n + 1); });
    expect(result.current[0]).toBe(3);
    rerender({ value: 10 });
    act(() => result.current[1](11));
    expect(result.current[0]).toBe(10);
    act(() => result.current[1](10));
    expect(heard).toEqual([2, 3, 11]);
  });

  it("useAsyncList searches, pages, and drops a late older answer", async () => {
    const asked: string[] = [];
    const { result } = renderHook(() => kit.useAsyncList<string, number>(async ({ filter, cursor = 0 }) => {
      asked.push(`${filter}@${cursor}`);
      await new Promise((done) => setTimeout(done, filter === "slow" ? 80 : 5));
      if (filter === "bad") throw new Error("no");
      return { items: [`${filter}${cursor}`], cursor: cursor < 1 ? cursor + 1 : null };
    }, { delay: 10 }), strict);
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.items).toEqual(["0"]));
    act(() => { result.current.loadMore(); result.current.loadMore(); });
    await waitFor(() => expect(result.current.items).toEqual(["0", "1"]));
    expect(result.current.hasMore).toBe(false);
    act(() => result.current.setFilter("slow"));
    await waitFor(() => expect(asked).toContain("slow@0"));
    act(() => { result.current.setFilter("q"); result.current.setFilter("quick"); });
    await waitFor(() => expect(result.current.items).toEqual(["quick0"]));
    await new Promise((done) => setTimeout(done, 100));
    expect(result.current.items).toEqual(["quick0"]);
    expect(asked).not.toContain("q@0");
    act(() => result.current.setFilter("bad"));
    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
  });

  it("useLatestRequest ignores a late older answer", async () => {
    const answers: Record<string, (v: string) => void> = {}, signals: AbortSignal[] = [];
    const { result } = renderHook(() => kit.useLatestRequest((q: string, signal) => { signals.push(signal); return new Promise<string>((yes) => { answers[q] = yes; }); }), strict);
    act(() => { void result.current.run("a"); void result.current.run("b"); });
    expect([result.current.loading, signals[0]!.aborted]).toEqual([true, true]);
    await act(async () => answers.b!("B"));
    await act(async () => answers.a!("A"));
    expect([result.current.data, result.current.loading]).toEqual(["B", false]);
  });
  it("useFetch", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url === "/bad" ? new Response("", { status: 404, statusText: "Not Found" }) : Response.json({ url }))));
    const { result, rerender } = renderHook(({ url }: { url: string | null }) => kit.useFetch<{ url: string }>(url), { initialProps: { url: null as string | null }, ...strict });
    expect(result.current.loading).toBe(false);
    rerender({ url: "/a" });
    expect(result.current.loading).toBe(true);
    await vi.waitFor(() => expect(result.current.data).toEqual({ url: "/a" }));
    rerender({ url: "/bad" });
    await vi.waitFor(() => expect(result.current.error?.message).toBe("404 Not Found"));
    expect(result.current.loading).toBe(false);
  });
  it("useNetworkState, usePreferredLanguage, useIsClient", () => {
    const { result } = renderHook(() => ({ ...kit.useNetworkState(), lang: kit.usePreferredLanguage(), client: kit.useIsClient() }), strict);
    expect(result.current).toMatchObject({ online: true, lang: "en-US", client: true });
    act(() => { set(navigator, "onLine", false); window.dispatchEvent(new Event("offline")); });
    expect(result.current.online).toBe(false);
    set(navigator, "onLine", true);
  });
  it("useBattery", async () => {
    expect(renderHook(() => kit.useBattery()).result.current).toEqual({ supported: false });
    const battery = Object.assign(new EventTarget(), { level: 0.5, charging: false });
    set(navigator, "getBattery", async () => battery);
    const { result } = renderHook(() => kit.useBattery(), strict);
    await vi.waitFor(() => expect(result.current).toEqual({ supported: true, level: 0.5, charging: false }));
    act(() => { battery.level = 0.4; battery.dispatchEvent(new Event("levelchange")); });
    expect(result.current.level).toBe(0.4);
  });
  it("useGeolocation only asks when it's on", () => {
    const watchPosition = vi.fn((ok: (p: unknown) => void) => { ok({ coords: { latitude: 1, longitude: 2, accuracy: 3 } }); return 1; });
    set(navigator, "geolocation", { watchPosition, clearWatch: vi.fn() });
    const { result, rerender } = renderHook(({ on }) => kit.useGeolocation(on), { initialProps: { on: false }, ...strict });
    expect(watchPosition).not.toHaveBeenCalled();
    rerender({ on: true });
    expect(result.current).toEqual({ position: { latitude: 1, longitude: 2, accuracy: 3 }, loading: false });
  });
  it("useDarkMode", () => {
    const el = box(), ref = refTo(el);
    const { result } = renderHook(() => kit.useDarkMode({ ref }), strict);
    expect([result.current.mode, el.dataset.theme]).toEqual(["system", "light"]);
    act(() => result.current.toggle());
    expect([result.current.mode, el.dataset.theme, document.documentElement.dataset.theme]).toEqual(["dark", "dark", undefined]);
  });
  it("useDocumentTitle and useFavicon put things back", () => {
    document.title = "Home";
    document.head.innerHTML += `<link rel="icon" href="/own.svg">`;
    const icons = () => [...document.querySelectorAll('link[rel~="icon"]')].map((l) => l.getAttribute("href"));
    const { rerender, unmount } = renderHook(({ n }) => { kit.useDocumentTitle(`(${n}) Inbox`); kit.useFavicon(`/${n}.svg`); }, { initialProps: { n: 1 }, ...strict });
    rerender({ n: 2 });
    expect([document.title, icons()]).toEqual(["(2) Inbox", ["/2.svg"]]);
    unmount();
    expect([document.title, icons()]).toEqual(["Home", ["/own.svg"]]);
  });
  it("useScript loads once", async () => {
    const a = renderHook(() => kit.useScript("/x.js"), strict), b = renderHook(() => kit.useScript("/x.js"));
    const tags = document.querySelectorAll<HTMLScriptElement>('script[src="/x.js"]');
    expect([tags.length, a.result.current]).toEqual([1, "loading"]);
    await act(async () => tags[0]!.onload!(new Event("load")));
    expect([a.result.current, b.result.current]).toEqual(["ready", "ready"]);
    const bad = renderHook(() => kit.useScript("/bad.js"));
    await act(async () => { document.querySelector<HTMLScriptElement>('script[src="/bad.js"]')!.onerror!(new Event("error")); });
    expect(bad.result.current).toBe("error");
    expect(document.querySelector('script[src="/bad.js"]')).toBeNull();
  });
  it("useUnsavedWarning", () => {
    const { rerender } = renderHook(({ on }) => kit.useUnsavedWarning(on), { initialProps: { on: true }, ...strict });
    const leave = () => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
    expect(leave()).toBe(true);
    rerender({ on: false });
    expect(leave()).toBe(false);
  });
});

describe("component life", () => {
  it("useEventCallback keeps its identity", () => {
    const { result, rerender } = renderHook(({ n }) => kit.useEventCallback(() => n), { initialProps: { n: 1 }, ...strict });
    const first = result.current;
    rerender({ n: 2 });
    expect([result.current === first, first()]).toEqual([true, 2]);
  });
  it("useIsMounted, useIsFirstRender, useRenderCount, useUnmount", () => {
    const gone = vi.fn();
    const { result, rerender, unmount } = renderHook(({ n }) => { kit.useUnmount(() => gone(n)); return { mounted: kit.useIsMounted(), first: kit.useIsFirstRender(), count: kit.useRenderCount() }; }, { initialProps: { n: 1 } });
    expect([result.current.mounted(), result.current.first, result.current.count]).toEqual([true, true, 1]);
    rerender({ n: 2 });
    expect([result.current.first, result.current.count]).toEqual([false, 2]);
    const { mounted } = result.current;
    unmount();
    expect([mounted(), gone.mock.calls]).toEqual([false, [[2]]]);
  });
  it("useRenderInfo and useLogger write to the console", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const { rerender, unmount } = renderHook(({ n }) => { kit.useRenderInfo("Card"); kit.useLogger("Cart", n); }, { initialProps: { n: 1 } });
    rerender({ n: 2 });
    unmount();
    const said = log.mock.calls.map((c) => c.join(" "));
    expect(said[0]).toBe("Card: render 1");
    expect(said).toEqual(expect.arrayContaining(["Cart appeared", "Cart changed 2", "Cart went away"]));
    expect(said.filter((s) => s.startsWith("Cart changed"))).toHaveLength(1);
  });
});

it("every hook can draw on the server", () => {
  const All = () => {
    const ref = useRef<HTMLDivElement>(null), no = () => {};
    kit.useWindowSize(); kit.useMeasure(ref); kit.useMediaQuery("print"); kit.useBreakpoint(); kit.useOrientation(); kit.useIsMobile(); kit.useScreen(); kit.useWindowScroll(); kit.useScrollDirection(); kit.useScrollLock(false); kit.useActiveHeading(["a"]); kit.useSafeArea(); kit.useFullscreen(ref); kit.usePageVisible(); kit.useInView(ref); kit.useScrollProgress(ref);
    kit.useClickOutside(ref, no); kit.useClickAnywhere(no); kit.useHover(ref); kit.useLongPress(no); kit.useSwipe(ref, no); kit.useDrag(); kit.useMouse(); kit.useKeyPress("a"); kit.useTypeahead([], no); kit.useRovingFocus(2); kit.useFileDrop(ref, no); kit.usePaste(no); kit.usePageLeave(no); kit.useEventListener("resize", no);
    kit.useToggle(); kit.useCounter(); kit.usePrevious(1); kit.useDefault(1); kit.useObjectState({}); kit.useList(); kit.useMap(); kit.useSet(); kit.useQueue(); kit.useUndo(1); kit.useStep(2); kit.usePagination({ total: 5 }); kit.useOptimisticList(); kit.useLocalStorage("a", 1); kit.useSessionStorage("a", 1); kit.useReadLocalStorage("a"); kit.useUrlState("a"); kit.useSave("x");
    kit.useUpdateEffect(no); kit.useControllableState({ defaultValue: 1 }); kit.useAsyncList(async () => ({ items: [] })); kit.useDebounce(1); kit.useDebouncedCallback(no); kit.useThrottle(1); kit.useInterval(no, 1); kit.useRandomInterval(no, null); kit.useTimeout(no, 1); kit.useCountdown(5); kit.useIdle();
    kit.useFetch(null); kit.useLatestRequest(async () => 1); kit.useRetry(() => true); kit.useNetworkState(); kit.useBattery(); kit.useGeolocation(false); kit.usePreferredLanguage(); kit.useDarkMode(); kit.useDocumentTitle("a"); kit.useFavicon("a"); kit.useScript(null); kit.useUnsavedWarning(false); kit.useCalm();
    kit.useIsMounted(); kit.useIsFirstRender(); kit.useRenderCount(); kit.useRenderInfo("a"); kit.useLogger("a"); kit.useUnmount(no);
    return <div ref={ref}>{String(kit.useIsClient())}</div>;
  };
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  expect(renderToString(<All />)).toBe("<div>false</div>");
  expect(error).not.toHaveBeenCalled();
});
