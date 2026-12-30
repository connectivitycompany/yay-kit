// Loaded by Next in place of its own list of fixes: see next.config.ts.
if (!("canParse" in URL)) {
  URL.canParse = (url, base) => {
    try {
      return Boolean(new URL(url, base));
    } catch {
      return false;
    }
  };
}
