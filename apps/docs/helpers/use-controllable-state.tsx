"use client";

import { useState } from "react";
import { Button, useControllableState } from "@yaykit/ui";

interface HeartProps {
  value?: boolean;
  defaultValue?: boolean;
  onChange?: (value: boolean) => void;
}

const Heart = ({ value, defaultValue = false, onChange }: HeartProps) => {
  const [on, setOn] = useControllableState({ value, defaultValue, onChange });
  return <Button variant="paper" aria-pressed={on} onClick={() => setOn((was) => !was)}>{on ? "♥ Liked" : "♡ Like"}</Button>;
};

const Example = () => {
  const [liked, setLiked] = useState(true);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Heart />
      <Heart value={liked} onChange={setLiked} />
      <span>The page knows the second one is {liked ? "on" : "off"}.</span>
    </div>
  );
};

export default Example;
