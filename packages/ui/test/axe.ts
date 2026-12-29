import axe from "axe-core";
import { expect } from "vitest";

/**
 * Runs axe on a container and fails with a readable list of violations.
 * `color-contrast` is skipped: jsdom has no layout or computed colours, so
 * contrast is checked in Storybook (real browser) instead.
 */
export const expectNoA11yViolations = async (container: Element = document.body) => {
  const results = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
      // tests render fragments, not whole pages
      region: { enabled: false },
    },
  });
  const report = results.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.map((n) => n.html).join("\n  ")}`,
  );
  expect(report, report.join("\n\n")).toEqual([]);
};
