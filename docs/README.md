# ドキュメント索引

| ドキュメント | 内容 |
|--------------|------|
| [documentation-strategy.md](documentation-strategy.md) | `AGENT.md` と `docs/` の役割分担、更新ルール |
| [meta/ai-development.md](meta/ai-development.md) | AI エージェント向け基盤（`.cursor/rules`、コマンド、ワークフロー） |
| [product/mvp.md](product/mvp.md) | MVP の目的、入力出力、制約、テンプレ方針 |
| [product/data-model.md](product/data-model.md) | Flyer / LineItem / Template のフィールド案 |
| [architecture/overview.md](architecture/overview.md) | スタック（Next.js / `web/`）、論理パイプライン、Vercel 手順 |
| [operations/vercel.md](operations/vercel.md) | Vercel のプロジェクト設定、404 調査、再デプロイ、ブラウザ確認手順 |

## アプリケーションコード

| 場所 | 内容 |
|------|------|
| [`web/`](../web/) | Next.js（App Router）アプリ。ローカルは `cd web && npm run dev` |

## 今後追加予定（スタブ）
- `docs/adr/0001-*.md` — 記録に値する決定（必要時）
