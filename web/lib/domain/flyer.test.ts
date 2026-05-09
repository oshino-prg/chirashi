import { describe, expect, it } from "vitest";
import {
  addLineItem,
  applyTemplateChange,
  createDraftFlyer,
  createEmptyLineItem,
  removeLineItem,
  trimLineItemsToMax,
} from "./flyer";
import { SYSTEM_TEMPLATES, defaultTemplate } from "./templates";
import type { LineItem } from "./types";

function makeItem(id: string): LineItem {
  return {
    id,
    name: null,
    price: null,
    imageMode: "ai_generate",
  };
}

describe("trimLineItemsToMax", () => {
  it("先頭から max 件だけ残す", () => {
    const items = [makeItem("a"), makeItem("b"), makeItem("c")];
    expect(trimLineItemsToMax(items, 2)).toEqual([makeItem("a"), makeItem("b")]);
  });

  it("件数が max 以下ならそのまま", () => {
    const items = [makeItem("a")];
    expect(trimLineItemsToMax(items, 20)).toEqual(items);
  });
});

describe("createDraftFlyer", () => {
  it("テンプレ ID と空の行を持つ", () => {
    const t = defaultTemplate();
    const f = createDraftFlyer("flyer-1", t.id);
    expect(f.id).toBe("flyer-1");
    expect(f.templateId).toBe(t.id);
    expect(f.outputPreset).toBe("a4_png_300dpi");
    expect(f.lineItems).toEqual([]);
  });
});

describe("createEmptyLineItem", () => {
  it("名前・価格は null、画像は ai_generate", () => {
    const row = createEmptyLineItem("row-1");
    expect(row).toMatchObject({
      id: "row-1",
      name: null,
      price: null,
      imageMode: "ai_generate",
    });
  });
});

describe("addLineItem", () => {
  it("上限未満なら行を追加する", () => {
    const t = SYSTEM_TEMPLATES.find((x) => x.id === "grid_uniform")!;
    let f = createDraftFlyer("f1", t.id);
    f = addLineItem(f, t, { id: "r1" });
    expect(f.lineItems).toHaveLength(1);
    expect(f.lineItems[0].id).toBe("r1");
  });

  it("上限に達している場合は追加しない", () => {
    const t = { ...defaultTemplate(), maxItems: 1 };
    let f = createDraftFlyer("f1", t.id);
    f = addLineItem(f, t, { id: "r1" });
    f = addLineItem(f, t, { id: "r2" });
    expect(f.lineItems).toHaveLength(1);
    expect(f.lineItems[0].id).toBe("r1");
  });
});

describe("removeLineItem", () => {
  it("指定 id の行だけ除く", () => {
    const t = defaultTemplate();
    let f = createDraftFlyer("f1", t.id);
    f = addLineItem(f, t, { id: "a" });
    f = addLineItem(f, t, { id: "b" });
    f = removeLineItem(f, "a");
    expect(f.lineItems.map((x) => x.id)).toEqual(["b"]);
  });
});

describe("applyTemplateChange", () => {
  it("テンプレ変更時に max を超える行は打ち切る", () => {
    const tWide = { ...defaultTemplate(), maxItems: 3 };
    let f = createDraftFlyer("f1", tWide.id);
    f = addLineItem(f, tWide, { id: "1" });
    f = addLineItem(f, tWide, { id: "2" });
    f = addLineItem(f, tWide, { id: "3" });
    const tNarrow = { ...tWide, id: "narrow", maxItems: 1 };
    f = applyTemplateChange(f, tNarrow);
    expect(f.templateId).toBe("narrow");
    expect(f.lineItems.map((x) => x.id)).toEqual(["1"]);
  });
});
