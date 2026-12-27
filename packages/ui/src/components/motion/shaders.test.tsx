import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { CrumpledFoil, Glitter, InkPull, Lenticular, Marbling, Misprint, SatinStitch, Linocut, Sequins, Shader, StainedGlass, Terrazzo, Watercolor, Silk, BrushedMetal, Letterpress, CarbonWeave, CrackleGlaze, Airbrush, Guilloche, PoolLight } from ".";

afterEach(cleanup);

describe("shaders", () => {
  it("are hidden from screen readers and never catch clicks", () => {
    for (const Look of [CrumpledFoil, Glitter, InkPull, Lenticular, Marbling, Misprint, SatinStitch, Terrazzo, StainedGlass, Sequins, Linocut, Watercolor, Silk, BrushedMetal, Letterpress, CarbonWeave, CrackleGlaze, Airbrush, Guilloche, PoolLight]) {
      const { container } = render(<Look className="absolute" />);
      const box = container.querySelector('[data-slot="shader"]')!;
      expect(box.getAttribute("aria-hidden")).toBe("true");
      expect(box.className).toContain("pointer-events-none");
      expect(box.className).toContain("absolute");
      cleanup();
    }
  });

  it("show the ground colour until the picture is ready, and pass props on", () => {
    const { container } = render(<Shader paint="vec3 paint(vec2 px) { return u_c[0]; }" colors={["rgb(1, 2, 3)"]} data-testid="x" style={{ opacity: 0.5 }} />);
    const box = container.querySelector<HTMLElement>('[data-testid="x"]')!;
    expect(box.style.backgroundColor).toBe("rgb(1, 2, 3)");
    expect(box.style.opacity).toBe("0.5");
  });

  it("fall back to a gradient without WebGL", () => {
    const stop = vi.fn();
    const ctx = { setTransform() {}, clearRect() {}, fillRect() {}, createLinearGradient: () => ({ addColorStop: stop }), getImageData: () => ({ data: [255, 0, 0, 255] }), canvas: null as unknown };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement, kind: string) {
      return (kind === "2d" ? { ...ctx, canvas: this } : null) as never;
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
    render(<div data-motion="reduce"><Marbling /></div>);
    expect(stop).toHaveBeenCalledWith(0, "rgb(255 0 0)");
    vi.restoreAllMocks();
  });
});
