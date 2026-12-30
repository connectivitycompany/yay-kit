import { Fragment } from "react";

/** Long names may break before a capital letter, so they fit on a phone. */
export const HelperName = ({ name }: { name: string }) => name.split(/(?=[A-Z])/).map((part, i) => <Fragment key={i}>{i ? <wbr /> : null}{part}</Fragment>);
