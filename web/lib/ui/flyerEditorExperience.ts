import { A4_ARTBOARD_WIDTH } from "@/lib/render/a4";

export type EditorWorkflowStep = {
  step: 1 | 2 | 3;
  title: string;
  description: string;
};

export const EDITOR_WORKFLOW_STEPS: readonly EditorWorkflowStep[] = [
  {
    step: 1,
    title: "テンプレ選択",
    description: "見出しと型を決める",
  },
  {
    step: 2,
    title: "商品追加",
    description: "20 点まで一気に整える",
  },
  {
    step: 3,
    title: "PNG 書き出し",
    description: "右のプレビューから保存",
  },
] as const;

const PREVIEW_HORIZONTAL_GUTTER = 42;
const MIN_PREVIEW_SCALE = 0.4;
const MAX_PREVIEW_SCALE = 0.82;

export function calculatePreviewScale(containerWidth: number): number {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0) {
    return MIN_PREVIEW_SCALE;
  }

  const availableWidth = Math.max(0, containerWidth - PREVIEW_HORIZONTAL_GUTTER);
  const rawScale = availableWidth / A4_ARTBOARD_WIDTH;
  const clamped = Math.min(
    MAX_PREVIEW_SCALE,
    Math.max(MIN_PREVIEW_SCALE, rawScale),
  );

  return Math.round(clamped * 100) / 100;
}
