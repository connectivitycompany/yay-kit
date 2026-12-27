const LIMIT = 800;

/**
 * Called on every turn of a loop: throws when loops have kept the page busy for too long without a break.
 * A frame that never stops can't be brought back, not even by loading it again.
 */
export const makeTick = () => {
  let start = 0;
  return () => {
    if (!start) {
      start = performance.now();
      setTimeout(() => (start = 0));
    } else if (performance.now() - start > LIMIT) throw new Error("This loop never ends, so it was stopped.");
    return true;
  };
};

/** Adds the call above to `while` and `for (;;)` loops in plain JavaScript. Strings and comments stay as they are. */
export const guardLoops = (code: string) => {
  const skip = /"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|\/\/.*|\/\*[\s\S]*?\*\//.source;
  const forCheck = (open: number) => {
    let depth = 0;
    const parts = new RegExp(`${skip}|[()[\\]{};]`, "g");
    parts.lastIndex = open;
    for (let m = parts.exec(code); m; m = parts.exec(code)) {
      if ("([{".includes(m[0])) depth++;
      else if (")]}".includes(m[0])) {
        if (--depth === 0) return -1;
      } else if (m[0] === ";" && depth === 1) return m.index + 1;
    }
    return -1;
  };
  let out = "";
  let at = 0;
  for (const m of code.matchAll(new RegExp(`${skip}|(?<![.\\w$])(while|for)\\s*\\(`, "g"))) {
    if (!m[1]) continue;
    const end = m.index + m[0].length;
    const spot = m[1] === "while" ? end : forCheck(end - 1);
    if (spot < at) continue;
    out += code.slice(at, spot) + (/^\s*;/.test(code.slice(spot)) ? "__tick()" : "__tick(),");
    at = spot;
  }
  return out + code.slice(at);
};
