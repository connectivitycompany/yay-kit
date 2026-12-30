"use client";

import { Button, useFavicon, useToggle } from "@yaykit/ui";

const Example = () => {
  const [busy, toggle] = useToggle();
  const dot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="#e5484d"/></svg>')}`;
  useFavicon(busy ? dot : null);
  return <Button aria-pressed={busy} onClick={toggle}>{busy ? "Put the icon back" : "Red dot in the tab"}</Button>;
};

export default Example;
