export type ImageMode = "upload" | "ai_generate";

export type OutputPreset = "a4_png_300dpi";

export type LayoutKind = "uniform_grid" | "hero_grid" | "sale_emphasis";

export type Template = {
  id: string;
  label: string;
  maxItems: number;
  layoutKind: LayoutKind;
  hasHeroSlot: boolean;
};

export type LineItem = {
  id: string;
  name: string | null;
  price: string | number | null;
  priceLabel?: string;
  shortNote?: string;
  imageMode: ImageMode;
  uploadedImageRef?: string;
  aiImageHint?: string;
};

export type Flyer = {
  id: string;
  title?: string;
  salePeriod?: string;
  templateId: string;
  outputPreset: OutputPreset;
  lineItems: LineItem[];
};
