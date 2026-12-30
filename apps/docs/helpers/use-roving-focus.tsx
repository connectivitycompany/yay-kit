"use client";

import { Button, useRovingFocus } from "@yaykit/ui";

const Example = () => {
  const tools = ["Bold", "Italic", "Link", "Quote"];
  const { itemProps } = useRovingFocus(tools.length);
  return (
    <div role="toolbar" aria-label="Text" className="flex flex-wrap gap-2">
      {tools.map((tool, i) => <Button key={tool} size="sm" variant="paper" {...itemProps(i)}>{tool}</Button>)}
    </div>
  );
};

export default Example;
