"use client";

import { Button, useToggle } from "@yaykit/ui";

const Example = () => {
  const [on, toggle] = useToggle();
  return <Button aria-pressed={on} onClick={toggle}>{on ? "Following" : "Follow"}</Button>;
};

export default Example;
