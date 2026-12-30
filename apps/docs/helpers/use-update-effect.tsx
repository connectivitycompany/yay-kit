"use client";

import { useState } from "react";
import { Switch, toast, useUpdateEffect } from "@yaykit/ui";

const Example = () => {
  const [news, setNews] = useState(true);
  // quiet when the page opens, only speaks up on a change
  useUpdateEffect(() => {
    toast(news ? "You'll get our news" : "No more news");
  }, [news]);
  return (
    <label className="flex items-center gap-3">
      <Switch checked={news} onCheckedChange={setNews} /> Send me news
    </label>
  );
};

export default Example;
