"use client";

import { useEffect, useState } from "react";

interface Battery extends EventTarget {
  level: number;
  charging: boolean;
}

/** The battery, from 0 to 1. Only Chrome and Edge tell, so `supported` is false in Safari and Firefox. */
export const useBattery = () => {
  const [state, setState] = useState<{ supported: boolean; level?: number; charging?: boolean }>({ supported: false });
  useEffect(() => {
    let battery: Battery | undefined, gone = false;
    const read = () => battery && setState({ supported: true, level: battery.level, charging: battery.charging });
    const ask = (navigator as Navigator & { getBattery?: () => Promise<Battery> }).getBattery;
    ask?.call(navigator).then((found) => {
      if (gone) return;
      battery = found;
      read();
      battery.addEventListener("levelchange", read);
      battery.addEventListener("chargingchange", read);
    }).catch(() => {});
    return () => {
      gone = true;
      battery?.removeEventListener("levelchange", read);
      battery?.removeEventListener("chargingchange", read);
    };
  }, []);
  return state;
};
