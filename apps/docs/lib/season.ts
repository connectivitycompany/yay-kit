export const SEASON_KEY = "yay-season";

/** Puts a season on the whole site and remembers it, or takes it off again. */
export const setSeason = (season: string | null) => {
  if (season) document.documentElement.dataset.season = season;
  else delete document.documentElement.dataset.season;
  try {
    if (season) localStorage.setItem(SEASON_KEY, season);
    else localStorage.removeItem(SEASON_KEY);
  } catch {
    // private windows can refuse storage: the season still shows until the next page load
  }
  window.dispatchEvent(new Event("yay-season"));
};
