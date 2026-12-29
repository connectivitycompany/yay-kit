import { isDesignStyle, type DesignStyleId } from "./design-styles";

export const LOOK_KEY = "yay-look";
const DEFAULTS = { palette: "sage", style: "calm" };

/** Puts a ready-made style on the whole site and remembers it, or takes it off again. It stands in for palette, shape and season. */
export const wearStyle = (id: DesignStyleId | null) => {
  const { dataset } = document.documentElement;
  if (id) {
    dataset.look = id;
    delete dataset.palette;
    delete dataset.style;
    delete dataset.season;
  } else if (dataset.look) {
    delete dataset.look;
    dataset.palette ??= DEFAULTS.palette; // your own colours stay on
    dataset.style = DEFAULTS.style;
  }
  try {
    if (id) {
      localStorage.setItem(LOOK_KEY, id);
      for (const key of ["yay-palette", "yay-style", "yay-season"]) localStorage.removeItem(key);
    } else localStorage.removeItem(LOOK_KEY);
  } catch {
    // private windows can refuse storage: the style still shows until the next page load
  }
  window.dispatchEvent(new Event("yay-look"));
};

export const wornStyle = () => {
  const { look } = document.documentElement.dataset;
  return isDesignStyle(look) ? look : null;
};
