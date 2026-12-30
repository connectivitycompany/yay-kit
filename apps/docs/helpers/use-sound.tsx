"use client";

import { Button, SoundProvider, Switch, useSound, useToggle } from "@yaykit/ui";

const PopButton = () => {
  const play = useSound();
  return <Button onClick={() => play("pop")}>Pop</Button>;
};

const Example = () => {
  const [on, toggle] = useToggle();
  return (
    <SoundProvider enabled={on}>
      <div className="flex items-center gap-4">
        <label className="flex cursor-pointer items-center gap-3 font-semibold"><Switch checked={on} onCheckedChange={toggle} /> Sounds</label>
        <PopButton />
      </div>
    </SoundProvider>
  );
};

export default Example;
