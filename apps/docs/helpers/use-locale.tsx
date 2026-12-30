"use client";

import { useLocale } from "@yaykit/ui";

const Example = () => {
  const locale = useLocale();
  return <p className="m-0">{new Intl.NumberFormat(locale).format(1234567.89)} in {locale}</p>;
};

export default Example;
