"use client";

import { Input, useDefault } from "@yaykit/ui";

const Example = () => {
  const [name, setName] = useDefault("Guest");
  return (
    <div className="flex flex-col items-center gap-3">
      <Input aria-label="Your name" placeholder="Your name" onChange={(event) => setName(event.target.value || null)} />
      <p className="m-0">Hello, {name}</p>
    </div>
  );
};

export default Example;
