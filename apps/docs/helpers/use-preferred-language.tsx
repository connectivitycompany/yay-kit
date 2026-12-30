"use client";

import { usePreferredLanguage } from "@yaykit/ui";

const Example = () => {
  const language = usePreferredLanguage();
  return <p className="m-0">Your browser asks for <b>{new Intl.DisplayNames("en", { type: "language" }).of(language)}</b>.</p>;
};

export default Example;
