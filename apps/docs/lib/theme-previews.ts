/** Live previews are pages of their own: hand them the new theme too, in the same step, without their own fades. */
export const themePreviews = (theme: "light" | "dark") => {
  document.querySelectorAll("iframe").forEach((frame) => {
    try {
      const root = frame.contentDocument?.documentElement;
      if (!root) return;
      root.classList.add("yay-switching");
      root.dataset.theme = theme;
      setTimeout(() => root.classList.remove("yay-switching"), 100);
    } catch {
      // another site's frame: leave it alone
    }
  });
};
