import type { LineItem } from "@/lib/domain/types";

/** チラシ面のスロット数（MVP は最大 20 枠） */
export function slotCountForTemplate(template: { maxItems: number }): number {
  return Math.min(template.maxItems, 20);
}

export function padLineItemsToSlotCount(
  lineItems: LineItem[],
  slotCount: number,
): (LineItem | null)[] {
  const trimmed = lineItems.slice(0, slotCount);
  const out: (LineItem | null)[] = [...trimmed];
  while (out.length < slotCount) {
    out.push(null);
  }
  return out;
}
