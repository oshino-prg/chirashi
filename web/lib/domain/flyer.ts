import type { Flyer, LineItem, Template } from "./types";

export function trimLineItemsToMax(
  lineItems: LineItem[],
  max: number,
): LineItem[] {
  if (lineItems.length <= max) return lineItems;
  return lineItems.slice(0, max);
}

export function createEmptyLineItem(id: string): LineItem {
  return {
    id,
    name: null,
    price: null,
    imageMode: "ai_generate",
  };
}

export function createDraftFlyer(id: string, templateId: string): Flyer {
  return {
    id,
    templateId,
    outputPreset: "a4_png_300dpi",
    lineItems: [],
  };
}

export function addLineItem(
  flyer: Flyer,
  template: Template,
  partial?: Partial<LineItem>,
): Flyer {
  if (flyer.lineItems.length >= template.maxItems) {
    return flyer;
  }
  const id = partial?.id ?? crypto.randomUUID();
  const base = createEmptyLineItem(id);
  const next: LineItem = { ...base, ...partial, id };
  return {
    ...flyer,
    lineItems: [...flyer.lineItems, next],
  };
}

export function removeLineItem(flyer: Flyer, lineId: string): Flyer {
  return {
    ...flyer,
    lineItems: flyer.lineItems.filter((r) => r.id !== lineId),
  };
}

export function applyTemplateChange(flyer: Flyer, template: Template): Flyer {
  return {
    ...flyer,
    templateId: template.id,
    lineItems: trimLineItemsToMax(flyer.lineItems, template.maxItems),
  };
}
