import { describe, expect, it } from "vitest";
import { applyDemoFlyerContent, buildDemoLineItems } from "./demoFlyer";
import { DEMO_PERIOD, DEMO_TITLE, SAMPLE_ROWS } from "./sampleCatalog";
import { defaultTemplate } from "@/lib/domain/templates";
import { createDraftFlyer } from "@/lib/domain/flyer";

describe("buildDemoLineItems", () => {
  it("テンプレ上限と 20 を超えない件数を返す", () => {
    const t = { ...defaultTemplate(), maxItems: 5 };
    const rows = buildDemoLineItems(t);
    expect(rows).toHaveLength(5);
    expect(rows[0].name).toBe(SAMPLE_ROWS[0].name);
  });
});

describe("applyDemoFlyerContent", () => {
  it("空の見出しを補い、行を置き換える", () => {
    const f0 = createDraftFlyer("f1", defaultTemplate().id);
    const f1 = applyDemoFlyerContent(f0, defaultTemplate());
    expect(f1.title).toBe(DEMO_TITLE);
    expect(f1.salePeriod).toBe(DEMO_PERIOD);
    expect(f1.lineItems.length).toBe(
      Math.min(defaultTemplate().maxItems, 20, SAMPLE_ROWS.length),
    );
  });

  it("既存の見出しは上書きしない", () => {
    const f0 = { ...createDraftFlyer("f1", defaultTemplate().id), title: "既存" };
    const f1 = applyDemoFlyerContent(f0, defaultTemplate());
    expect(f1.title).toBe("既存");
  });
});
