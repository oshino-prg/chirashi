"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FlyerArtboard } from "@/components/FlyerArtboard";
import { applyDemoFlyerContent } from "@/lib/draft/demoFlyer";
import { A4_ARTBOARD_HEIGHT } from "@/lib/render/a4";
import { exportFlyerArtboardToPng } from "@/lib/render/exportFlyerPng";
import {
  addLineItem,
  applyTemplateChange,
  createDraftFlyer,
  removeLineItem,
} from "@/lib/domain/flyer";
import {
  SYSTEM_TEMPLATES,
  defaultTemplate,
  getTemplateById,
} from "@/lib/domain/templates";
import type { Flyer, LineItem } from "@/lib/domain/types";

function updateLineItem(
  flyer: Flyer,
  lineId: string,
  patch: Partial<LineItem>,
): Flyer {
  return {
    ...flyer,
    lineItems: flyer.lineItems.map((row) =>
      row.id === lineId ? { ...row, ...patch } : row,
    ),
  };
}

export function FlyerEditor() {
  const artboardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [flyer, setFlyer] = useState<Flyer>(() =>
    createDraftFlyer(crypto.randomUUID(), defaultTemplate().id),
  );

  const template = useMemo(
    () => getTemplateById(flyer.templateId) ?? defaultTemplate(),
    [flyer.templateId],
  );

  const atCapacity = flyer.lineItems.length >= template.maxItems;

  const previewScale = 0.55;

  async function runDownloadPngFromNode(node: HTMLElement) {
    const blob = await exportFlyerArtboardToPng(node);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chirashi-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleExportPng() {
    const node = artboardRef.current;
    if (!node) return;
    setExporting(true);
    setExportError(null);
    try {
      await runDownloadPngFromNode(node);
    } catch (e) {
      console.error(e);
      setExportError(
        "PNG の書き出しに失敗しました。外部画像の CORS やブラウザの制限が原因のことがあります。",
      );
    } finally {
      setExporting(false);
    }
  }

  async function handleQuickDemoAndPng() {
    setExporting(true);
    setExportError(null);
    try {
      flushSync(() => {
        setFlyer((f) => applyDemoFlyerContent(f, template));
      });
      const node = artboardRef.current;
      if (!node) {
        throw new Error("アートボードがありません");
      }
      await runDownloadPngFromNode(node);
    } catch (e) {
      console.error(e);
      setExportError(
        "一括書き出しに失敗しました。外部画像の CORS やブラウザの制限が原因のことがあります。",
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header className="space-y-2 border-b border-[var(--chirashi-ink-faint)] pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--chirashi-rust)]">
          MVP 下書き
        </p>
        <h1 className="font-[family-name:var(--font-geist-sans)] text-3xl font-semibold tracking-tight text-[var(--chirashi-ink)]">
          チラシ用 商品一覧
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--chirashi-muted)]">
          テンプレと商品行を編集し、A4 片面のプレビュー（最大 20
          スロット）を確認して PNG を保存します。未入力の名称・価格はスロット別の仮表記で表示されます。
        </p>
        <div className="flex max-w-2xl flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className="rounded-md bg-[var(--chirashi-rust)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
            onClick={() => setFlyer((f) => applyDemoFlyerContent(f, template))}
          >
            サンプル約20点を読み込む
          </button>
          <button
            type="button"
            disabled={exporting}
            className="rounded-md border border-[var(--chirashi-rust)] bg-[var(--chirashi-paper)] px-4 py-2.5 text-sm font-semibold text-[var(--chirashi-rust)] shadow-sm transition hover:bg-[var(--chirashi-paper-2)] disabled:cursor-not-allowed disabled:opacity-50"
            onClick={handleQuickDemoAndPng}
          >
            {exporting ? "処理中…" : "サンプルで PNG まで一気に"}
          </button>
        </div>
        <p className="max-w-2xl text-xs leading-relaxed text-[var(--chirashi-muted)]">
          価格・法令表記の最終確認は利用者側の前提（リポジトリの{" "}
          <code className="rounded bg-[var(--chirashi-paper-2)] px-1">docs/product/mvp.md</code>
          ）。外部 URL 画像は環境によっては書き出せません。
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-[var(--chirashi-ink)]">チラシ見出し</span>
          <input
            className="rounded-md border border-[var(--chirashi-ink-faint)] bg-[var(--chirashi-paper)] px-3 py-2 text-[var(--chirashi-ink)] outline-none ring-[var(--chirashi-rust)] focus:ring-2"
            value={flyer.title ?? ""}
            onChange={(e) =>
              setFlyer((f) => ({ ...f, title: e.target.value || undefined }))
            }
            placeholder="例: 春の大市"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-[var(--chirashi-ink)]">セール期間（表示用）</span>
          <input
            className="rounded-md border border-[var(--chirashi-ink-faint)] bg-[var(--chirashi-paper)] px-3 py-2 text-[var(--chirashi-ink)] outline-none ring-[var(--chirashi-rust)] focus:ring-2"
            value={flyer.salePeriod ?? ""}
            onChange={(e) =>
              setFlyer((f) => ({ ...f, salePeriod: e.target.value || undefined }))
            }
            placeholder="例: 5/10〜5/16"
          />
        </label>
      </section>

      <section className="flex flex-col gap-2">
        <label className="text-sm font-medium text-[var(--chirashi-ink)]">テンプレート</label>
        <select
          className="max-w-md rounded-md border border-[var(--chirashi-ink-faint)] bg-[var(--chirashi-paper)] px-3 py-2 text-[var(--chirashi-ink)] outline-none ring-[var(--chirashi-rust)] focus:ring-2"
          value={flyer.templateId}
          onChange={(e) => {
            const next = getTemplateById(e.target.value);
            if (!next) return;
            setFlyer((f) => applyTemplateChange(f, next));
          }}
        >
          {SYSTEM_TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}（最大 {t.maxItems} 点
              {t.hasHeroSlot ? "・ヒーロー枠あり" : ""}）
            </option>
          ))}
        </select>
        <p className="text-xs text-[var(--chirashi-muted)]">
          レイアウト種別: {template.layoutKind} / 出力プリセット: {flyer.outputPreset}
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--chirashi-ink)]">商品行</h2>
            <p className="text-xs text-[var(--chirashi-muted)]">
              {flyer.lineItems.length} / {template.maxItems} 行
            </p>
          </div>
          <button
            type="button"
            disabled={atCapacity}
            className="rounded-md bg-[var(--chirashi-rust)] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            onClick={() =>
              setFlyer((f) => addLineItem(f, template, { id: crypto.randomUUID() }))
            }
          >
            行を追加
          </button>
        </div>

        {flyer.lineItems.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--chirashi-ink-faint)] bg-[var(--chirashi-paper-2)] px-4 py-8 text-center text-sm text-[var(--chirashi-muted)]">
            まだ行がありません。下のプレビューでは空きスロットが並びます。「行を追加」か
            「サンプル約20点を読み込む」から始められます。
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {flyer.lineItems.map((row, index) => (
              <li
                key={row.id}
                className="rounded-lg border border-[var(--chirashi-ink-faint)] bg-[var(--chirashi-paper)] p-4 shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-[var(--chirashi-muted)]">
                    #{index + 1}
                  </span>
                  <button
                    type="button"
                    className="text-xs text-[var(--chirashi-rust)] underline-offset-2 hover:underline"
                    onClick={() => setFlyer((f) => removeLineItem(f, row.id))}
                  >
                    削除
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-[var(--chirashi-ink)]">アイテム名</span>
                    <input
                      className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                      value={row.name ?? ""}
                      onChange={(e) =>
                        setFlyer((f) =>
                          updateLineItem(f, row.id, {
                            name: e.target.value === "" ? null : e.target.value,
                          }),
                        )
                      }
                      placeholder="未入力はプレビューで仮表記"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-[var(--chirashi-ink)]">価格（表示用）</span>
                    <input
                      className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                      value={row.price === null || row.price === undefined ? "" : String(row.price)}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFlyer((f) =>
                          updateLineItem(f, row.id, {
                            price: v === "" ? null : v,
                          }),
                        );
                      }}
                      placeholder="例: 198 または ¥198"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-[var(--chirashi-ink)]">価格ラベル</span>
                    <input
                      className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                      value={row.priceLabel ?? ""}
                      onChange={(e) =>
                        setFlyer((f) =>
                          updateLineItem(f, row.id, {
                            priceLabel: e.target.value || undefined,
                          }),
                        )
                      }
                      placeholder="税込 / 本体 など"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-[var(--chirashi-ink)]">短文キャッチ</span>
                    <input
                      className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                      value={row.shortNote ?? ""}
                      onChange={(e) =>
                        setFlyer((f) =>
                          updateLineItem(f, row.id, {
                            shortNote: e.target.value || undefined,
                          }),
                        )
                      }
                      placeholder="任意"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs sm:col-span-2">
                    <span className="font-medium text-[var(--chirashi-ink)]">画像</span>
                    <select
                      className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                      value={row.imageMode}
                      onChange={(e) =>
                        setFlyer((f) =>
                          updateLineItem(f, row.id, {
                            imageMode: e.target.value as LineItem["imageMode"],
                          }),
                        )
                      }
                    >
                      <option value="upload">事前アップロード</option>
                      <option value="ai_generate">AI 生成（非写実・図案寄り）</option>
                    </select>
                  </label>
                  {row.imageMode === "ai_generate" ? (
                    <label className="flex flex-col gap-1 text-xs sm:col-span-2">
                      <span className="font-medium text-[var(--chirashi-ink)]">AI 画像ヒント</span>
                      <input
                        className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                        value={row.aiImageHint ?? ""}
                        onChange={(e) =>
                          setFlyer((f) =>
                            updateLineItem(f, row.id, {
                              aiImageHint: e.target.value || undefined,
                            }),
                          )
                        }
                        placeholder="例: 柑橘のシルエット、フラットイラスト"
                      />
                    </label>
                  ) : (
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label className="flex flex-col gap-1 text-xs">
                        <span className="font-medium text-[var(--chirashi-ink)]">
                          画像ファイル（ローカル）
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="text-xs text-[var(--chirashi-ink)] file:mr-2 file:rounded file:border-0 file:bg-[var(--chirashi-paper-2)] file:px-2 file:py-1 file:text-xs"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              const dataUrl = reader.result;
                              if (typeof dataUrl !== "string") return;
                              setFlyer((f) =>
                                updateLineItem(f, row.id, {
                                  uploadedImageRef: dataUrl,
                                }),
                              );
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-xs">
                        <span className="font-medium text-[var(--chirashi-ink)]">
                          画像 URL（任意・CORS 注意）
                        </span>
                        <input
                          className="rounded border border-[var(--chirashi-ink-faint)] bg-white px-2 py-1.5 text-sm"
                          value={
                            row.uploadedImageRef?.startsWith("data:") ? "" : (row.uploadedImageRef ?? "")
                          }
                          onChange={(e) =>
                            setFlyer((f) =>
                              updateLineItem(f, row.id, {
                                uploadedImageRef: e.target.value || undefined,
                              }),
                            )
                          }
                          placeholder="https://..."
                        />
                      </label>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3 border-t border-[var(--chirashi-ink-faint)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--chirashi-ink)]">
              プレビュー & PNG
            </h2>
            <p className="text-xs text-[var(--chirashi-muted)]">
              A4 片面の見た目。保存時は約 300dpi 相当の解像度です。
            </p>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPng}
            className="rounded-md border border-[var(--chirashi-ink-faint)] bg-[var(--chirashi-paper)] px-4 py-2 text-sm font-semibold text-[var(--chirashi-ink)] shadow-sm transition hover:bg-[var(--chirashi-paper-2)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exporting ? "書き出し中…" : "PNG を保存"}
          </button>
        </div>
        {exportError ? (
          <p className="text-sm text-red-600" role="alert">
            {exportError}
          </p>
        ) : null}
        <div className="flex justify-center overflow-auto rounded-lg border border-[var(--chirashi-ink-faint)] bg-neutral-100/70 p-4 dark:bg-neutral-900/40">
          <div
            className="flex justify-center"
            style={{
              height: A4_ARTBOARD_HEIGHT * previewScale + 32,
            }}
          >
            <div
              style={{
                transform: `scale(${previewScale})`,
                transformOrigin: "top center",
              }}
            >
              <FlyerArtboard ref={artboardRef} flyer={flyer} template={template} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
