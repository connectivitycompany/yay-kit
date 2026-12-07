import { describe, expect, it } from "vitest";
import * as kit from "./index";
import * as interactions from "./components/interactions";
import * as motion from "./components/motion";

// `export *` loses silently to an explicit export with the same name.
// This catches a new component quietly replacing an older one.
describe("package exports", () => {
  it.each([["interactions", interactions], ["motion", motion]] as const)("nothing shadows %s", (_, mod) => {
    const shadowed = Object.keys(mod).filter((k) => (kit as Record<string, unknown>)[k] !== (mod as Record<string, unknown>)[k]);
    expect(shadowed).toEqual([]);
  });
});
