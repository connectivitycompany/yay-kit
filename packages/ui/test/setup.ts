import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});

/* ---- jsdom gaps that Radix primitives rely on --------------------------- */

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;

const proto = window.HTMLElement.prototype;
proto.scrollIntoView ??= function scrollIntoView() {};
proto.hasPointerCapture ??= function hasPointerCapture() {
  return false;
};
proto.setPointerCapture ??= function setPointerCapture() {};
proto.releasePointerCapture ??= function releasePointerCapture() {};

window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;
