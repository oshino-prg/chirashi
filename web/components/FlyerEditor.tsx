"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FlyerArtboard } from "@/components/FlyerArtboard";
import {
  Button,
  Callout,
  Field,
  Input,
  SectionHeader,
  Select,
  StepGuide,
} from "@/components/ui/EditorPrimitives";
import { applyDemoFlyerContent } from "@/lib/draft/demoFlyer";
import {
  A4_ARTBOARD_HEIGHT,
  A4_ARTBOARD_WIDTH,
} from "@/lib/render/a4";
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
import {
  EDITOR_WORKFLOW_STEPS,
  calculatePreviewScale,
} from "@/lib/ui/flyerEditorExperience";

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
  const previewPaneRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [previewScale, setPreviewScale] = useState(() =>
    calculatePreviewScale(640),
  );

  const [flyer, setFlyer] = useState<Flyer>(() =>
    createDraftFlyer(crypto.randomUUID(), defaultTemplate().id),
  );

  const template = useMemo(
    () => getTemplateById(flyer.templateId) ?? defaultTemplate(),
    [flyer.templateId],
  );

  const atCapacity = flyer.lineItems.length >= template.maxItems;

  useEffect(() => {
    const pane = previewPaneRef.current;
    if (!pane) return;

    const updateScale = () => {
      setPreviewScale(calculatePreviewScale(pane.clientWidth));
    };

    updateScale();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateScale);
      return () => window.removeEventListener("resize", updateScale);
    }

    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(pane);
    return () => resizeObserver.disconnect();
  }, []);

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
    <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-6">
      <header className="overflow-hidden rounded-[2rem] border border-[var(--chirashi-border)] bg-[var(--chirashi-paper)] p-5 shadow-[var(--chirashi-shadow-card)] sm:p-7">
        <div className="grid gap-6 lg:grid-cols-[1fr_430px] lg:items-end">
          <div className="space-y-4">
            <p className="inline-flex rounded-full bg-[var(--chirashi-yellow-soft)] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-[var(--chirashi-rust)]">
              MVP 下書き
            </p>
            <div className="space-y-2">
              <h1 className="text-3xl font-black tracking-tight text-[var(--chirashi-ink)] sm:text-5xl">
                チラシを最速で作る編集室
              </h1>
              <p className="max-w-3xl text-sm leading-relaxed text-[var(--chirashi-muted)] sm:text-base">
                テンプレを選び、商品を最大 20 点まで並べ、右の A4
                プレビューを見ながら PNG を保存します。未入力の名称・価格はスロット別の仮表記で埋まります。
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button
                type="button"
                onClick={() => setFlyer((f) => applyDemoFlyerContent(f, template))}
              >
                サンプル約20点を読み込む
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={exporting}
                onClick={handleQuickDemoAndPng}
              >
                {exporting ? "処理中…" : "サンプルで PNG まで一気に"}
              </Button>
            </div>
          </div>
          <div className="space-y-3">
            <StepGuide steps={EDITOR_WORKFLOW_STEPS} />
            <Callout tone="warning">
              価格・法令表記は利用者の最終確認が前提です。外部 URL
              画像は環境によって PNG 書き出しできない場合があります。
            </Callout>
          </div>
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,680px)_minmax(520px,1fr)]">
        <div className="space-y-5">

      <section className="rounded-[1.5rem] border border-[var(--chirashi-border)] bg-[var(--chirashi-paper)] p-4 shadow-[var(--chirashi-shadow-soft)]">
        <SectionHeader
          eyebrow="Step 1"
          title="テンプレと紙面の見出し"
          description="最初に型と見出しを決めると、右のチラシがその場で完成形に近づきます。"
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="チラシ見出し">
            <Input
            value={flyer.title ?? ""}
            onChange={(e) =>
              setFlyer((f) => ({ ...f, title: e.target.value || undefined }))
            }
            placeholder="例: 春の大市"
          />
          </Field>
          <Field label="セール期間（表示用）">
            <Input
            value={flyer.salePeriod ?? ""}
            onChange={(e) =>
              setFlyer((f) => ({ ...f, salePeriod: e.target.value || undefined }))
            }
            placeholder="例: 5/10〜5/16"
          />
          </Field>
          <Field label="テンプレート" className="sm:col-span-2">
            <Select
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
            </Select>
          </Field>
        </div>
        <p className="mt-3 rounded-2xl bg-[var(--chirashi-paper-2)] px-3 py-2 text-xs text-[var(--chirashi-muted)]">
          レイアウト種別: {template.layoutKind} / 出力プリセット: {flyer.outputPreset}
        </p>
      </section>

      <section className="space-y-3 rounded-[1.5rem] border border-[var(--chirashi-border)] bg-[var(--chirashi-paper)] p-4 shadow-[var(--chirashi-shadow-soft)]">
        <SectionHeader
          eyebrow="Step 2"
          title="商品行"
          description={`${flyer.lineItems.length} / ${template.maxItems} 行。商品名と価格だけでも、プレビュー側でチラシらしく整います。`}
          action={
            <Button
            type="button"
            disabled={atCapacity}
            onClick={() =>
              setFlyer((f) => addLineItem(f, template, { id: crypto.randomUUID() }))
            }
          >
            行を追加
            </Button>
          }
        />

        {flyer.lineItems.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--chirashi-border-strong)] bg-[var(--chirashi-paper-2)] px-4 py-8 text-center text-sm text-[var(--chirashi-muted)]">
            まだ行がありません。下のプレビューでは空きスロットが並びます。「行を追加」か
            「サンプル約20点を読み込む」から始められます。
          </p>
        ) : (
          <ul className="flex max-h-[76rem] flex-col gap-2 overflow-y-auto pr-1">
            {flyer.lineItems.map((row, index) => (
              <li
                key={row.id}
                className="rounded-2xl border border-[var(--chirashi-border)] bg-white/80 p-3 shadow-[var(--chirashi-shadow-soft)]"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--chirashi-yellow-soft)] px-2.5 py-1 text-xs font-black uppercase tracking-wide text-[var(--chirashi-rust)]">
                    #{index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-8 px-3 py-1 text-xs"
                    onClick={() => setFlyer((f) => removeLineItem(f, row.id))}
                  >
                    削除
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-[var(--chirashi-ink)]">アイテム名</span>
                    <Input
                      className="min-h-9 rounded-lg py-1.5"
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
                    <Input
                      className="min-h-9 rounded-lg py-1.5"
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
                    <Input
                      className="min-h-9 rounded-lg py-1.5"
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
                    <Input
                      className="min-h-9 rounded-lg py-1.5"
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
                    <Select
                      className="min-h-9 rounded-lg py-1.5"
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
                    </Select>
                  </label>
                  {row.imageMode === "ai_generate" ? (
                    <label className="flex flex-col gap-1 text-xs sm:col-span-2">
                      <span className="font-medium text-[var(--chirashi-ink)]">AI 画像ヒント</span>
                      <Input
                        className="min-h-9 rounded-lg py-1.5"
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
                          className="text-xs text-[var(--chirashi-ink)] file:mr-2 file:min-h-8 file:rounded-full file:border-0 file:bg-[var(--chirashi-paper-2)] file:px-3 file:py-1 file:text-xs file:font-bold"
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
                        <Input
                          className="min-h-9 rounded-lg py-1.5"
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

        </div>

      <section
        ref={previewPaneRef}
        className="space-y-3 rounded-[1.5rem] border border-[var(--chirashi-border)] bg-[var(--chirashi-paper)] p-4 shadow-[var(--chirashi-shadow-card)] xl:sticky xl:top-6"
      >
        <SectionHeader
          eyebrow="Step 3"
          title="プレビュー & PNG"
          description={`A4 片面の見た目。現在の表示倍率は ${Math.round(previewScale * 100)}% です。保存時は約 300dpi 相当で書き出します。`}
          action={
            <Button
            type="button"
            disabled={exporting}
            onClick={handleExportPng}
            variant="secondary"
          >
            {exporting ? "書き出し中…" : "PNG を保存"}
            </Button>
          }
        />
        {exportError ? (
          <Callout tone="error" role="alert">
            {exportError}
          </Callout>
        ) : null}
        <div className="overflow-auto rounded-[1.25rem] border border-[var(--chirashi-border)] bg-[var(--chirashi-paper-2)] p-3">
          <div
            className="relative mx-auto shrink-0"
            style={{
              width: A4_ARTBOARD_WIDTH * previewScale,
              height: A4_ARTBOARD_HEIGHT * previewScale,
            }}
          >
            <div
              className="absolute left-0 top-0"
              style={{
                width: A4_ARTBOARD_WIDTH,
                height: A4_ARTBOARD_HEIGHT,
                transform: `scale(${previewScale})`,
                transformOrigin: "top left",
              }}
            >
              <FlyerArtboard ref={artboardRef} flyer={flyer} template={template} />
            </div>
          </div>
        </div>
        <Callout>
          右側を見ながら編集できます。画面幅に合わせてプレビュー倍率を自動調整し、狭い画面ではスクロールで紙面全体を確認できます。
        </Callout>
      </section>
      </div>
    </div>
  );
}
