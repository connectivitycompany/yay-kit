"use client";

import { Button, useGeolocation, useToggle } from "@yaykit/ui";

const Example = () => {
  const [on, toggle] = useToggle();
  const { position, error, loading } = useGeolocation(on);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={toggle}>{on ? "Stop" : "Use my location"}</Button>
      <p role="status" className="m-0 h-6">{loading ? "Looking…" : error ? `No luck: ${error}` : position && on ? `${position.latitude.toFixed(2)}, ${position.longitude.toFixed(2)}` : ""}</p>
    </div>
  );
};

export default Example;
