import { SAMPLE_ROWS } from "@/lib/draft/sampleCatalog";

export function draftNameForSlot(slotIndex: number): string {
  const row = SAMPLE_ROWS[slotIndex % SAMPLE_ROWS.length];
  return row?.name ?? "（仮）商品名";
}

export function draftPriceForSlot(slotIndex: number): string {
  const row = SAMPLE_ROWS[slotIndex % SAMPLE_ROWS.length];
  if (!row) return "¥128";
  return `¥${row.price.toLocaleString("ja-JP")}`;
}

export function draftShortNoteForSlot(slotIndex: number): string | null {
  const row = SAMPLE_ROWS[slotIndex % SAMPLE_ROWS.length];
  const n = row?.shortNote?.trim();
  return n && n.length > 0 ? n : null;
}

/** 画面・印刷用の表示文字列（未入力はスロットに応じた仮表記。入力値はそのまま） */

export function resolveDisplayName(
  name: string | null,
  slotIndex = 0,
): string {
  if (typeof name === "string" && name.trim().length > 0) {
    return name.trim();
  }
  return draftNameForSlot(slotIndex);
}

export function resolveDisplayPrice(
  price: string | number | null,
  slotIndex = 0,
): string {
  if (
    price !== null &&
    price !== undefined &&
    String(price).trim().length > 0
  ) {
    return String(price).trim();
  }
  return draftPriceForSlot(slotIndex);
}

export function resolveDisplayShortNote(
  shortNote: string | null | undefined,
  slotIndex: number,
): string | null {
  if (typeof shortNote === "string" && shortNote.trim().length > 0) {
    return shortNote.trim();
  }
  return draftShortNoteForSlot(slotIndex);
}

export function formatPriceLine(
  price: string | number | null,
  priceLabel?: string,
  slotIndex = 0,
): string {
  const p = resolveDisplayPrice(price, slotIndex);
  if (priceLabel && priceLabel.trim().length > 0) {
    return `${p}（${priceLabel.trim()}）`;
  }
  return p;
}
