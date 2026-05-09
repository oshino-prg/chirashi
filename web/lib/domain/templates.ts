import type { Template } from "./types";

/** システム定義テンプレ（docs/product/data-model.md の案に沿う） */
export const SYSTEM_TEMPLATES: readonly Template[] = [
  {
    id: "grid_uniform",
    label: "均一グリッド",
    maxItems: 20,
    layoutKind: "uniform_grid",
    hasHeroSlot: false,
  },
  {
    id: "hero_plus_grid",
    label: "ヒーロー＋グリッド",
    maxItems: 20,
    layoutKind: "hero_grid",
    hasHeroSlot: true,
  },
  {
    id: "headline_sale",
    label: "特売見出し強め",
    maxItems: 20,
    layoutKind: "sale_emphasis",
    hasHeroSlot: false,
  },
] as const;

export function getTemplateById(id: string): Template | undefined {
  return SYSTEM_TEMPLATES.find((t) => t.id === id);
}

export function defaultTemplate(): Template {
  return SYSTEM_TEMPLATES[0];
}
