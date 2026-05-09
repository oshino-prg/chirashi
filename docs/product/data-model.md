# データモデル（MVP たたき台）

[`mvp.md`](mvp.md) の合意に沿う。実装時の型名・必須項目はこのドキュメントと実装の差分を解消して更新する。

## エンティティ概要

| 名前 | 役割 |
|------|------|
| **Flyer** | 1 枚のチラシ生成単位。テンプレ選択・出力設定・商品行の束ね。 |
| **LineItem** | チラシに載せる 1 商品行。名前・価格・画像方針がコア。 |
| **Template** | レイアウトの型。スロット数・ヒーロー有無など。システム定義を想定。 |

## Flyer

チラシ 1 枚分のメタデータと、紐づく商品行の集合。

| フィールド | 型の目安 | 説明 |
|------------|----------|------|
| `id` | string (UUID) | 一意識別子 |
| `title` | string, optional | チラシ見出し（店名・キャンペーン名など） |
| `salePeriod` | string, optional | セール期間の表示用文字列（正規化は後続可） |
| `templateId` | string | 利用する `Template` の ID |
| `outputPreset` | enum | 例: `a4_png_300dpi` など。第一版は画像解像度のプリセットで足りる想定 |
| `lineItems` | LineItem[] | 商品行。MVP では最大件数はテンプレのスロット数で打ち切ってよい |

## LineItem

各アイテムは **アイテム名** と **値段** を中核とする（[`mvp.md`](mvp.md)）。

| フィールド | 型の目安 | 説明 |
|------------|----------|------|
| `id` | string (UUID) | 行の一意識別子 |
| `name` | string \| null | アイテム名。`null` なら生成時に AI が仮置き可 |
| `price` | string \| number \| null | 表示用の価格。`null` なら AI が仮値を埋めてよい。税込／本体は表示ラベルで区別するかは UI で固定でもよい |
| `priceLabel` | string, optional | 「税込」「本体」のような表記補助 |
| `shortNote` | string, optional | 短文キャッチ。未指定なら AI が埋めてもよい |
| `imageMode` | enum | `upload` \| `ai_generate` |
| `uploadedImageRef` | string, optional | `upload` 時。ストレージキーまたは URL。実装で決定 |
| `aiImageHint` | string, optional | `ai_generate` 時の補助プロンプト（任意） |

**並び順**: `lineItems` の配列順を初期の掲載順とする。生成後の並び替えは後続フェーズでもよい。

## Template

v1 では **2〜3 パターン**のシステム定義（[`mvp.md`](mvp.md)）。

| フィールド | 型の目安 | 説明 |
|------------|----------|------|
| `id` | string | 例: `grid_uniform`, `hero_plus_grid`, `headline_sale`（最終ラベルは実装時） |
| `label` | string | 人間向け表示名 |
| `maxItems` | number | 想定最大商品数（例: 20） |
| `layoutKind` | enum | 実装側の分岐用。例: `uniform_grid` \| `hero_grid` \| `sale_emphasis` |
| `hasHeroSlot` | boolean | 先頭を大きく見せる枠の有無 |

テンプレは **グリッド・禁止領域・価格ブロックの大枠** を固定し、AI はセル割当・短文・強調など **型の中** を担う（[`mvp.md`](mvp.md)）。

## 列挙型（案）

```text
ImageMode = upload | ai_generate
OutputPreset = a4_png_300dpi  （必要に応じて拡張）
LayoutKind = uniform_grid | hero_grid | sale_emphasis
```

## 実装時の注意

- ユーザー入力の価格・名称は **そのまま表示に用いる**。未入力のみ AI 仮置き（[`mvp.md`](mvp.md)）。
- `ai_generate` 画像は **実在ブランド品に見えない** ガードレールに従う（[`mvp.md`](mvp.md) の画像節）。
- Web MVP（`web/`）では、未入力の名称・価格・短文は **スロット位置に応じたカタログ由来の仮表記** で表示し、外部の LLM/画像生成 API は接続しない。`ai_generate` の枠は **ベクター図案のプレースホルダー** で表現する。

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-05-09 | 初版: Flyer / LineItem / Template のフィールド案 |
| 2026-05-09 | Web MVP の仮補完・図案プレースホルダー方針を実装時の注意に追記 |
