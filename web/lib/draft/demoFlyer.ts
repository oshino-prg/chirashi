import type { Flyer, LineItem, Template } from "@/lib/domain/types";
import { DEMO_PERIOD, DEMO_TITLE, SAMPLE_ROWS } from "./sampleCatalog";

export function buildDemoLineItems(template: Template): LineItem[] {
  const n = Math.min(template.maxItems, 20, SAMPLE_ROWS.length);
  return Array.from({ length: n }, (_, i) => {
    const row = SAMPLE_ROWS[i];
    return {
      id: `demo-${template.id}-${i}`,
      name: row.name,
      price: row.price,
      priceLabel: row.priceLabel,
      shortNote: row.shortNote,
      imageMode: "ai_generate" as const,
    };
  });
}

/** 見出しが空ならサンプル文言を入れ、行はデモカタログで置き換える */
export function applyDemoFlyerContent(flyer: Flyer, template: Template): Flyer {
  return {
    ...flyer,
    templateId: template.id,
    title: flyer.title?.trim() ? flyer.title : DEMO_TITLE,
    salePeriod: flyer.salePeriod?.trim() ? flyer.salePeriod : DEMO_PERIOD,
    lineItems: buildDemoLineItems(template),
  };
}
