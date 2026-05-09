import { describe, expect, it } from "vitest";
import { padLineItemsToSlotCount, slotCountForTemplate } from "./padSlots";
import type { LineItem } from "@/lib/domain/types";

function item(id: string): LineItem {
  return {
    id,
    name: "x",
    price: 1,
    imageMode: "ai_generate",
  };
}

describe("slotCountForTemplate", () => {
  it("最大 20 に抑える", () => {
    expect(slotCountForTemplate({ maxItems: 20 })).toBe(20);
    expect(slotCountForTemplate({ maxItems: 99 })).toBe(20);
  });
});

describe("padLineItemsToSlotCount", () => {
  it("不足分を null で埋める", () => {
    expect(padLineItemsToSlotCount([item("a")], 3)).toEqual([
      item("a"),
      null,
      null,
    ]);
  });

  it("空配列は null のみ", () => {
    expect(padLineItemsToSlotCount([], 2)).toEqual([null, null]);
  });

  it("超過分は打ち切る", () => {
    expect(padLineItemsToSlotCount([item("a"), item("b"), item("c")], 2)).toEqual([
      item("a"),
      item("b"),
    ]);
  });
});
