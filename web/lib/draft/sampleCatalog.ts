/** 小売チラシ向けの汎用サンプル（特定ブランドを連想させない名称） */

export const DEMO_TITLE = "週末セール（サンプル）";
export const DEMO_PERIOD = "5/9（土）〜5/15（金）";

export type SampleRow = {
  name: string;
  price: number;
  priceLabel?: string;
  shortNote?: string;
};

export const SAMPLE_ROWS: readonly SampleRow[] = [
  { name: "国産りんご 袋", price: 298, priceLabel: "税込", shortNote: "数量限定" },
  { name: "冷凍野菜ミックス", price: 228, priceLabel: "税込", shortNote: "お手軽調理" },
  { name: "大豆ミートパック", price: 198, priceLabel: "本体", shortNote: "プラントベース" },
  { name: "ヨーグルト 4P", price: 168, priceLabel: "税込", shortNote: "朝食に" },
  { name: "チーズスライス", price: 248, priceLabel: "税込", shortNote: "とろける" },
  { name: "食パン 5枚切", price: 138, priceLabel: "税込", shortNote: "焼きたて風" },
  { name: "鶏むね肉 2枚", price: 398, priceLabel: "税込", shortNote: "国内産" },
  { name: "豚バラスライス", price: 458, priceLabel: "税込", shortNote: "炒め物向け" },
  { name: "冷凍うどん 3食", price: 178, priceLabel: "税込", shortNote: "つるっと" },
  { name: "レトルトカレー", price: 158, priceLabel: "税込", shortNote: "中辛" },
  { name: "缶コーヒー 6本", price: 328, priceLabel: "税込", shortNote: "まとめ買い" },
  { name: "ミネラル水 2L×6", price: 498, priceLabel: "税込", shortNote: "水分補給" },
  { name: "おにぎりセット", price: 268, priceLabel: "税込", shortNote: "3個入" },
  { name: "サラダチキン", price: 218, priceLabel: "税込", shortNote: "高たんぱく" },
  { name: "バナナ 房", price: 188, priceLabel: "税込", shortNote: "完熟" },
  { name: "トマトパック", price: 268, priceLabel: "税込", shortNote: "酸味控えめ" },
  { name: "じゃがいも袋", price: 158, priceLabel: "税込", shortNote: "煮物に" },
  { name: "たまご 10個", price: 298, priceLabel: "税込", shortNote: "サイズ混合" },
  { name: "豆腐 2丁", price: 98, priceLabel: "税込", shortNote: "木綿" },
  { name: "納豆 3パック", price: 128, priceLabel: "税込", shortNote: "朝の定番" },
] as const;
