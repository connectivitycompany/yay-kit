"use client";

import { useEffect, useState } from "react";

/** Where someone is, once `on` is true. The browser asks them then, so turn it on after a click, not on page load. */
export const useGeolocation = (on: boolean, { highAccuracy = false } = {}) => {
  const [state, setState] = useState<{ position?: { latitude: number; longitude: number; accuracy: number }; error?: "denied" | "unavailable" | "timeout" }>({});
  useEffect(() => {
    if (!on) return;
    if (!navigator.geolocation) {
      setState({ error: "unavailable" });
      return;
    }
    const watch = navigator.geolocation.watchPosition(
      ({ coords: { latitude, longitude, accuracy } }) => setState({ position: { latitude, longitude, accuracy } }),
      ({ code }) => setState({ error: code === 1 ? "denied" : code === 3 ? "timeout" : "unavailable" }),
      { enableHighAccuracy: highAccuracy, timeout: 15_000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [on, highAccuracy]);
  return { ...state, loading: on && !state.position && !state.error };
};
