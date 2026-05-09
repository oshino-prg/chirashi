# AI 開発基盤（エージェント向け）

人間と AI が同じ前提で自律作業できるようにするための、**リポジトリ内の置き場所**と**拡張のしかた**をまとめる。

## レイヤー構造

| レイヤー | パス | 役割 |
|----------|------|------|
| 入口・コマンド | [`AGENT.md`](../../AGENT.md) | 毎セッションで読む短いガイド、セットアップ、正本へのリンク |
| 常時ルール | [`.cursor/rules/*.mdc`](../../.cursor/rules/) | Cursor が会話に取り込む短文ルール（全体 or ファイルパターン別） |
| カスタムコマンド | [`.cursor/commands/*.md`](../../.cursor/commands/) | 繰り返し使う手順を Slash コマンド化（任意） |
| 仕様・決定 | [`docs/product/`](../product/)、[`docs/architecture/`](../architecture/)、[`docs/adr/`](../adr/) | 再利用する合意の正本 |
| メタ方針 | [`documentation-strategy.md`](../documentation-strategy.md) | ドキュメントの置き場・更新ルール |

**グローバルスキル**（各開発者の `~/.cursor/skills` 等）はリポジトリに含めない。Next.js 性能など共通スキルはローカルで有効化し、**プロジェクト固有のルールだけを `.cursor/rules` と `docs/` に書く**と二重管理を防げる。

## エージェントに期待するワークフロー（最小）

1. **読む**: `AGENT.md` → タスクに関係する `docs/product/` / `docs/architecture/`。
2. **実装する**: 変更は必要最小限。既存の命名・構成に合わせる。
3. **検証する**: `web/` を触ったら `npm run build`。UI は可能ならブラウザで確認。
4. **記録する**: 仕様や境界が変わったら同じコミットで `docs/` を更新。大きい決定は `docs/adr/` に ADR。

## `.cursor/rules` の追加方針

- **1 ファイル 1 テーマ**。長文化したらファイルを分割する。
- **alwaysApply: true** は本当に常に必要な数行だけに抑える（ノイズが増えると遵守率が下がる）。
- ファイル種別ごとのルールは **`globs`** で絞る（例: `web/**/*.tsx`）。

## カスタムコマンドの追加

`.cursor/commands/` に Markdown を置くと、Cursor のコマンドパレットから呼び出せる（詳細は [Cursor ドキュメント](https://cursor.com/docs) の Custom Commands を参照）。

このリポジトリでは例として **`verify-web`** を置く（`web` の本番ビルド確認）。

## 見直しタイミング

- 技術スタックやデプロイ手順が変わったら `docs/architecture/overview.md` と `AGENT.md` を更新する。
- ルールが矛盾したら `.mdc` 側を優先して短く直し、長い説明は `docs/` に逃がす。

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-05-09 | 初版: レイヤー構造とワークフロー |
