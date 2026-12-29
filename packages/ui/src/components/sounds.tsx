"use client";

import { createContext, use, useCallback, useMemo, type ReactNode } from "react";

/**
 * Sticker Sounds — tiny UI sounds made on the fly with the Web Audio API
 * (no files to download). They're OFF unless a <SoundProvider enabled> is
 * above, and they stay silent when the person asks for reduced motion.
 *
 *   <SoundProvider enabled={soundsOn}>…</SoundProvider>
 *   const play = useSound(); play("pop");
 */

export type SoundName = "pop" | "peel" | "slap" | "stamp" | "tick" | "success" | "error";

interface SoundContextValue {
  enabled: boolean;
  volume: number;
}
const SoundContext = createContext<SoundContextValue>({ enabled: false, volume: 0.5 });

export const SoundProvider = ({ enabled = false, volume = 0.5, children }: { enabled?: boolean; volume?: number; children: ReactNode }) => {
  const value = useMemo(() => ({ enabled, volume }), [enabled, volume]);
  return <SoundContext value={value}>{children}</SoundContext>;
};

let ctx: AudioContext | null = null;
const audio = () => {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

const tone = (a: AudioContext, out: AudioNode, { type = "sine", from, to, at = 0, dur, gain }: { type?: OscillatorType; from: number; to: number; at?: number; dur: number; gain: number }) => {
  const o = a.createOscillator();
  const g = a.createGain();
  const t = a.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
};

const noise = (a: AudioContext, out: AudioNode, { at = 0, dur, gain, from, to }: { at?: number; dur: number; gain: number; from: number; to: number }) => {
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  const t = a.currentTime + at;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(gain, t);
  src.connect(f).connect(g).connect(out);
  src.start(t);
};

/** Plays one sound right now (ignores the provider — prefer useSound). */
export const playSound = (name: SoundName, volume = 0.5) => {
  const a = audio();
  if (!a) return;
  const out = a.createGain();
  out.gain.value = volume;
  out.connect(a.destination);
  switch (name) {
    case "pop":
      tone(a, out, { from: 880, to: 380, dur: 0.09, gain: 0.5 });
      break;
    case "peel":
      noise(a, out, { dur: 0.28, gain: 0.35, from: 900, to: 4500 });
      break;
    case "slap":
      noise(a, out, { dur: 0.08, gain: 0.6, from: 1800, to: 600 });
      tone(a, out, { from: 180, to: 70, dur: 0.12, gain: 0.5 });
      break;
    case "stamp":
      tone(a, out, { type: "triangle", from: 140, to: 55, dur: 0.18, gain: 0.7 });
      noise(a, out, { dur: 0.05, gain: 0.3, from: 1200, to: 400 });
      break;
    case "tick":
      tone(a, out, { type: "square", from: 1800, to: 1600, dur: 0.025, gain: 0.15 });
      break;
    case "success":
      tone(a, out, { from: 660, to: 660, dur: 0.12, gain: 0.35 });
      tone(a, out, { from: 990, to: 990, at: 0.1, dur: 0.18, gain: 0.35 });
      break;
    case "error":
      tone(a, out, { type: "sawtooth", from: 220, to: 160, dur: 0.22, gain: 0.25 });
      break;
  }
};

/** Returns play(name): silent unless sounds are enabled and motion isn't reduced. */
export const useSound = () => {
  const { enabled, volume } = use(SoundContext);
  return useCallback(
    (name: SoundName) => {
      if (!enabled) return;
      if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      try {
        playSound(name, volume);
      } catch {
        /* audio unavailable */
      }
    },
    [enabled, volume],
  );
};
