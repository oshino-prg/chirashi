import { describe, expect, it } from "vitest";
import { SAMPLE_ROWS } from "@/lib/draft/sampleCatalog";
import {
  draftNameForSlot,
  formatPriceLine,
  resolveDisplayName,
  resolveDisplayPrice,
} from "./display";

describe("draftNameForSlot", () => {
  it("スロットに応じてカタログ名を返す", () => {
    expect(draftNameForSlot(0)).toBe(SAMPLE_ROWS[0].name);
    expect(draftNameForSlot(1)).toBe(SAMPLE_ROWS[1].name);
  });
});

describe("resolveDisplayName", () => {
  it("入力がある場合は前後空白を除いてそのまま", () => {
    expect(resolveDisplayName("  牛乳  ", 0)).toBe("牛乳");
  });

  it("空の場合はスロット別の仮名", () => {
    expect(resolveDisplayName("", 2)).toBe(SAMPLE_ROWS[2].name);
    expect(resolveDisplayName(null, 2)).toBe(SAMPLE_ROWS[2].name);
  });
});

describe("resolveDisplayPrice", () => {
  it("数値・文字列はそのまま", () => {
    expect(resolveDisplayPrice(198, 0)).toBe("198");
    expect(resolveDisplayPrice("¥198", 0)).toBe("¥198");
  });

  it("空の場合はスロット別の仮価格", () => {
    expect(resolveDisplayPrice(null, 0)).toBe(
      `¥${SAMPLE_ROWS[0].price.toLocaleString("ja-JP")}`,
    );
  });
});

describe("formatPriceLine", () => {
  it("価格ラベルがあれば括弧で付与", () => {
    expect(formatPriceLine(198, "税込", 0)).toBe("198（税込）");
  });

  it("ラベルが空なら価格のみ", () => {
    expect(formatPriceLine(198, "", 0)).toBe("198");
  });
});
