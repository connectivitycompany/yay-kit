"use client";

import { useSyncExternalStore } from "react";

const listen = () => () => {};

/** False on the server and while the page wakes up, then true. For things only a browser can show. */
export const useIsClient = () => useSyncExternalStore(listen, () => true, () => false);
