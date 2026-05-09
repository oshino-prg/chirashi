import { describe, expect, it } from "vitest";
import {
  EDITOR_WORKFLOW_STEPS,
  calculatePreviewScale,
} from "./flyerEditorExperience";

describe("flyer editor experience", () => {
  it("guides first-time users through template, item, and export steps", () => {
    expect(EDITOR_WORKFLOW_STEPS.map((step) => step.title)).toEqual([
      "テンプレ選択",
      "商品追加",
      "PNG 書き出し",
    ]);
    expect(EDITOR_WORKFLOW_STEPS.map((step) => step.step)).toEqual([1, 2, 3]);
  });

  it("scales the preview to the available pane width within readable bounds", () => {
    expect(calculatePreviewScale(360)).toBeCloseTo(0.4);
    expect(calculatePreviewScale(720)).toBeGreaterThan(0.7);
    expect(calculatePreviewScale(1400)).toBe(0.82);
  });
});
