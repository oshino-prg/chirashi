"use client";

import { forwardRef } from "react";
import { SlotIllustration } from "@/components/SlotIllustration";
import type { Flyer, LineItem, Template } from "@/lib/domain/types";
import {
  A4_ARTBOARD_HEIGHT,
  A4_ARTBOARD_WIDTH,
} from "@/lib/render/a4";
import {
  formatPriceLine,
  resolveDisplayName,
  resolveDisplayShortNote,
} from "@/lib/render/display";
import {
  padLineItemsToSlotCount,
  slotCountForTemplate,
} from "@/lib/render/padSlots";

export type FlyerArtboardProps = {
  flyer: Flyer;
  template: Template;
};

function PhotoSlot({ item }: { item: LineItem }) {
  const isAi = item.imageMode === "ai_generate";
  if (isAi) {
    return (
      <div className="flex h-full w-full items-center justify-center overflow-hidden bg-white">
        <SlotIllustration seed={item.id} hint={item.aiImageHint} />
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-slate-50 to-slate-100 text-center text-[10px] font-medium leading-tight text-slate-700">
      <span className="rounded-full bg-white/90 px-2 py-0.5 text-[9px] uppercase tracking-wide text-slate-800">
        画像
      </span>
      <span className="px-2 text-[9px] text-slate-600">アップロード枠</span>
    </div>
  );
}

function ItemImage({ item }: { item: LineItem }) {
  const ref =
    item.uploadedImageRef &&
    /^(https?:\/\/|data:image\/)/.test(item.uploadedImageRef)
      ? item.uploadedImageRef
      : null;

  if (ref) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- 書き出し対象のラスタプレビュー
      <img
        src={ref}
        alt=""
        crossOrigin={ref.startsWith("data:") ? undefined : "anonymous"}
        className="h-full w-full object-cover"
      />
    );
  }

  return <PhotoSlot item={item} />;
}

function FlyerProductCell({
  item,
  slotIndex,
  size = "normal",
}: {
  item: LineItem;
  slotIndex: number;
  size?: "normal" | "hero";
}) {
  const name = resolveDisplayName(item.name, slotIndex);
  const price = formatPriceLine(item.price, item.priceLabel, slotIndex);
  const note = resolveDisplayShortNote(item.shortNote, slotIndex);
  const hero = size === "hero";

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-sm border border-neutral-400 bg-white shadow-sm ${
        hero ? "p-3" : "p-1.5"
      }`}
    >
      <div
        className={`flex min-h-0 w-full items-center justify-center overflow-hidden border border-dashed border-neutral-300 bg-neutral-50 ${
          hero ? "min-h-[200px]" : "aspect-square"
        }`}
      >
        <ItemImage item={item} />
      </div>
      <div
        className={`mt-1 line-clamp-2 font-semibold leading-tight text-neutral-900 ${
          hero ? "text-base" : "text-[11px]"
        }`}
      >
        {name}
      </div>
      <div
        className={`font-bold leading-tight text-red-600 ${
          hero ? "text-2xl" : "text-sm"
        }`}
      >
        {price}
      </div>
      {note ? (
        <div
          className={`mt-0.5 line-clamp-2 text-neutral-600 ${
            hero ? "text-sm" : "text-[9px]"
          }`}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
}

function FlyerEmptySlotCell({
  slotIndex,
  size = "normal",
}: {
  slotIndex: number;
  size?: "normal" | "hero";
}) {
  const hero = size === "hero";
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-sm border border-dashed border-neutral-300 bg-neutral-50/80 ${
        hero ? "p-3" : "p-1.5"
      }`}
    >
      <div
        className={`flex min-h-0 w-full items-center justify-center overflow-hidden bg-white ${
          hero ? "min-h-[200px]" : "aspect-square"
        }`}
      >
        <SlotIllustration seed={`empty-${slotIndex}`} />
      </div>
      <div
        className={`mt-1 font-medium text-neutral-400 ${
          hero ? "text-sm" : "text-[10px]"
        }`}
      >
        空きスロット
      </div>
      <div className={`text-neutral-300 ${hero ? "text-xs" : "text-[9px]"}`}>
        商品を追加すると表示
      </div>
    </div>
  );
}

function UniformPadded({ padded }: { padded: (LineItem | null)[] }) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-4 content-start gap-2 overflow-hidden">
      {padded.map((cell, i) =>
        cell ? (
          <FlyerProductCell key={cell.id} item={cell} slotIndex={i} />
        ) : (
          <FlyerEmptySlotCell key={`empty-${i}`} slotIndex={i} />
        ),
      )}
    </div>
  );
}

function HeroPadded({ padded }: { padded: (LineItem | null)[] }) {
  const [hero, ...rest] = padded;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
      {hero ? (
        <FlyerProductCell item={hero} slotIndex={0} size="hero" />
      ) : (
        <FlyerEmptySlotCell slotIndex={0} size="hero" />
      )}
      <div className="grid min-h-0 flex-1 grid-cols-4 content-start gap-2 overflow-hidden">
        {rest.map((cell, j) => {
          const slotIndex = j + 1;
          return cell ? (
            <FlyerProductCell key={cell.id} item={cell} slotIndex={slotIndex} />
          ) : (
            <FlyerEmptySlotCell key={`empty-${slotIndex}`} slotIndex={slotIndex} />
          );
        })}
      </div>
    </div>
  );
}

function SalePadded({ flyer, padded }: { flyer: Flyer; padded: (LineItem | null)[] }) {
  const title = flyer.title?.trim() || "（仮）セール名";
  const period = flyer.salePeriod?.trim();
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
      <div className="shrink-0 rounded-md bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 px-4 py-3 text-white shadow-md">
        <div className="text-xs font-semibold uppercase tracking-[0.25em] text-white/90">
          SALE
        </div>
        <div className="text-2xl font-black leading-tight">{title}</div>
        {period ? (
          <div className="mt-1 text-sm font-medium text-white/95">{period}</div>
        ) : (
          <div className="mt-1 text-sm text-white/85">（仮）開催期間</div>
        )}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-4 content-start gap-2 overflow-hidden">
        {padded.map((cell, i) =>
          cell ? (
            <FlyerProductCell key={cell.id} item={cell} slotIndex={i} />
          ) : (
            <FlyerEmptySlotCell key={`empty-${i}`} slotIndex={i} />
          ),
        )}
      </div>
    </div>
  );
}

export const FlyerArtboard = forwardRef<HTMLDivElement, FlyerArtboardProps>(
  function FlyerArtboard({ flyer, template }, ref) {
    const slots = slotCountForTemplate(template);
    const padded = padLineItemsToSlotCount(flyer.lineItems, slots);

    return (
      <div
        ref={ref}
        className="box-border flex flex-col bg-white text-neutral-900 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]"
        style={{
          width: A4_ARTBOARD_WIDTH,
          height: A4_ARTBOARD_HEIGHT,
          padding: 24,
          fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
        }}
      >
        <header className="mb-3 shrink-0 border-b border-neutral-300 pb-3">
          <div className="text-[10px] font-semibold uppercase tracking-[0.35em] text-neutral-500">
            {template.label}
          </div>
          <div className="text-2xl font-bold leading-tight">
            {flyer.title?.trim() || "（仮）チラシ見出し"}
          </div>
          <div className="mt-1 text-sm text-neutral-600">
            {flyer.salePeriod?.trim() || "（仮）セール期間"}
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">
          {template.layoutKind === "hero_grid" ? (
            <HeroPadded padded={padded} />
          ) : template.layoutKind === "sale_emphasis" ? (
            <SalePadded flyer={flyer} padded={padded} />
          ) : (
            <UniformPadded padded={padded} />
          )}
        </main>
      </div>
    );
  },
);
