# アーキテクチャ概要（MVP）

## 採用スタック（Web・デプロイ）

| 項目 | 決定 |
|------|------|
| UI | **Web のみ**（デスクトップアプリなし） |
| フレームワーク | **Next.js**（App Router）+ TypeScript + Tailwind CSS |
| アプリの場所 | リポジトリ直下の **`web/`**（ドキュメント・エージェント用ファイルはルートに維持） |
| ローカル実行 | `cd web && npm install && npm run dev`（既定: http://localhost:3000） |
| 本番ビルド | `cd web && npm run build` のあと `npm start` |
| ホスティング | **Vercel** を第一候補とする（Next.js 公式と親和性が高い）。他の Node ホスティングでも `web` をルートにすれば同様にビルド可能。 |

### Vercel でデプロイするとき

1. Git リポジトリを Vercel に接続する。
2. プロジェクト設定の **Root Directory** を **`web`** にする（ルートに `package.json` がないため必須）。
3. Framework Preset は **Next.js** のまま（自動検出でよい）。
4. Build / Output はデフォルトのまま通常で動作する。

API キーをサーバ側に隠す Route Handler を追加する場合は、Vercel の **Environment Variables** に設定する。

運用時の確認コマンド、`404 NOT_FOUND` の切り分け、再デプロイ手順は [`docs/operations/vercel.md`](../operations/vercel.md) を正とする。

---

以下は従来どおり、[`mvp.md`](../product/mvp.md) を満たす**論理構成**と、まだ決めきれていない点である。

## 論理パイプライン

1. **商品一覧の管理** — Flyer に紐づく LineItem の CRUD（または同等の一括入力）。
2. **テンプレ選択** — Template ID の選択。スロット数・`hasHeroSlot` などで UI やバリデーションを制約。
3. **生成ジョブ** — ワンクリックで:
   - 未入力の `name` / `price` / 短文などを **LLM で仮補完**（方針は [`mvp.md`](../product/mvp.md)）。
   - `imageMode === ai_generate` の行について **画像生成 API** を呼ぶ（スタイルは実在品に見えない方向）。
   - **レイアウトエンジン**が Template の型の中でセル割当・強調を決め、最終的に **1 枚のラスタ画像**（A4 相当）を書き出す。
4. **成果物の返却** — ブラウザダウンロードまたはオブジェクトストレージ URL など。実装で決定。

## 論理コンポーネント

| コンポーネント | 責務 |
|----------------|------|
| **Catalog / Flyer API** | Flyer・LineItem の永続化と取得 |
| **Layout engine** | Template 定義に基づき、セル座標・タイポ・価格ブロックを確定（ルール＋必要なら LLM の構造化出力） |
| **Copy / placement assistant** | キャッチコピー、並びの提案、未入力フィールドの仮値（LLM） |
| **Image pipeline** | アップロード画像の取り込み、`ai_generate` 時の生成と合成 |
| **Render** | 最終ビットマップのレンダリング（Canvas / headless browser / 画像合成ライブラリ等はスタック決定後） |

## 決定が必要なこと（次の合意候補）

- **バックエンドの有無**: 生成をクライアントのみで行うか、API キー隠蔽のため Next.js の Route Handler（サーバ）経由にするか。
- **永続化**: MVP でローカルストレージで足りるか、DB を最初から入れるか。
- **画像生成・LLM**: プロバイダと、レート制限・コスト見積り。

決まったら本ファイルを更新し、大きな分岐は [`docs/adr/`](../adr/) に ADR を残す。

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-05-09 | 初版: 論理パイプラインと未決事項 |
| 2026-05-09 | Next.js（`web/`）・ローカル・Vercel の方針を追記 |
| 2026-05-09 | Vercel 運用手順への参照を追加 |
