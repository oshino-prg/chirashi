# chirashi — エージェント向けガイド

日本の小売向けチラシに近い **A4 片面相当のビジュアル** を、商品一覧を入力として素早く生成する MVP を開発するリポジトリ。

## 最初に読むもの

1. [`docs/README.md`](docs/README.md) — ドキュメント一覧
2. [`docs/product/mvp.md`](docs/product/mvp.md) — MVP の合意内容（仕様のたたき台）
3. [`docs/product/data-model.md`](docs/product/data-model.md) — データモデル案
4. [`docs/architecture/overview.md`](docs/architecture/overview.md) — 論理アーキテクチャ
5. [`docs/operations/vercel.md`](docs/operations/vercel.md) — Vercel の設定・デプロイ・障害調査
6. [`docs/documentation-strategy.md`](docs/documentation-strategy.md) — 新規ドキュメントの置き場所
7. [`docs/meta/ai-development.md`](docs/meta/ai-development.md) — AI 基盤（ルール・コマンド・ワークフロー）

## AI 開発基盤（ルール・コマンド）

- **Cursor ルール**: [`.cursor/rules/`](.cursor/rules/)（常時＋ `web/` 向けなど）
- **カスタムコマンド例**: [`.cursor/commands/verify-web.md`](.cursor/commands/verify-web.md)
- **運用の説明（正本）**: [`docs/meta/ai-development.md`](docs/meta/ai-development.md)

エージェントは上記に沿い、推測で仕様を広げない。拡張するときは `ai-development.md` を先に更新してからルールやコマンドを足すと一貫しやすい。

## ドキュメント更新

仕様・スコープ・非目標が変わったら、**コード変更と同じ変更セットで** 該当する `docs/` を更新する。判断の経緯が大きい場合は `docs/adr/` に ADR を追加する。

## セットアップ・コマンド

アプリは **`web/`** 以下の Next.js プロジェクトである。

```bash
cd web
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開く。本番相当のビルド確認は `npm run build` のあと `npm start`。

**Vercel**: リポジトリ接続時に **Root Directory を `web`**、**Framework Preset を Next.js** に設定する。調査・再デプロイ・本番ブラウザ確認は [`docs/operations/vercel.md`](docs/operations/vercel.md) を参照する。

## プロダクト上の固定方針（要約）

- 価値の主眼は **チラシをすばやく作れる** こと。
- 成果物の第一形態は **高解像度画像**（PDF は必須としない）。
- AI 生成画像は **実在のブランド品・パッケージに見えない** 方針とする。

詳細は `docs/product/mvp.md` を正とする。
