import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const src = join(process.cwd(), "src");
const files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));

describe("reduced motion", () => {
  // `data-[state=open]:animate-x` is more specific than `motion-reduce:animate-none`, so without the
  // trailing "!" the animation keeps playing for people who asked for less motion.
  it("wins over animations that depend on a state", () => {
    const losing = files.filter((f) => {
      const code = readFileSync(join(src, f), "utf8");
      return /data-\[[^\]]+\]:animate-/.test(code) && (!code.includes("motion-reduce:animate-none!") || /motion-reduce:animate-none(?!!)/.test(code));
    });
    expect(losing).toEqual([]);
  });
});
