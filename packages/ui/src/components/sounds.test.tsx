import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoundProvider } from "./sounds";
import { LikeButton } from "./interactions";

/** A fake AudioContext that records whether anything tried to make sound. */
const fakeAudio = () => {
  const node = () => ({ connect: vi.fn(function (this: unknown) { return this; }), gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, start: vi.fn(), stop: vi.fn(), type: "" });
  const created = vi.fn();
  class FakeAC {
    state = "running";
    currentTime = 0;
    sampleRate = 8000;
    destination = {};
    constructor() {
      created();
    }
    resume() {}
    createGain = node;
    createOscillator = node;
    createBiquadFilter = node;
    createBufferSource = node;
    createBuffer = () => ({ getChannelData: () => new Float32Array(10) });
  }
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeAC;
  return created;
};

afterEach(() => {
  delete (window as unknown as { AudioContext?: unknown }).AudioContext;
});

describe("Sticker Sounds", () => {
  it("stay silent without an enabled provider", async () => {
    const created = fakeAudio();
    render(<LikeButton count={1} />);
    await userEvent.setup().click(screen.getByRole("button"));
    expect(created).not.toHaveBeenCalled();
  });

  it("play when enabled", async () => {
    const created = fakeAudio();
    render(
      <SoundProvider enabled>
        <LikeButton count={1} />
      </SoundProvider>,
    );
    await userEvent.setup().click(screen.getByRole("button"));
    expect(created).toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });
});
