# Vercel 運用メモ

このリポジトリのアプリ本体は `web/` にある Next.js アプリである。Vercel を扱うエージェントは、デプロイや障害調査の前にこの前提を確認する。

## 正しいプロジェクト設定

| 項目 | 値 |
|------|----|
| Project | `chirashi` |
| Production URL | `https://chirashi-beryl.vercel.app/` |
| Root Directory | `web` |
| Framework Preset | `Next.js` |
| Build Command | デフォルト（`npm run build` または `next build`） |
| Output Directory | Next.js default |

`Root Directory` が `web` でも、`Framework Preset` が `Other` だと Next.js の出力として配信されず、production URL が `404 NOT_FOUND` になることがある。

## 基本確認

ローカルで確認する。

```bash
cd web
npm test
npm run build
```

Vercel 側を確認する。

```bash
npx vercel project inspect chirashi --scope progress-all
npx vercel inspect https://chirashi-beryl.vercel.app --scope progress-all
curl -I https://chirashi-beryl.vercel.app/
```

期待値は次のとおり。

- `project inspect` の `Root Directory` が `web`
- `project inspect` の `Framework Preset` が `Next.js`
- `vercel inspect` の `status` が `Ready`
- `curl -I` が `HTTP/2 200` を返し、`x-matched-path: /` が見える

## デプロイ

このプロジェクトは Vercel 側で `Root Directory: web` を持つため、リポジトリルートから実行する。

```bash
npx vercel deploy --prod --yes --scope progress-all --logs
```

`web/` から実行すると、Vercel が `web/web` を探して失敗することがある。作業ディレクトリは必ずリポジトリルートにする。

## よくある失敗: 404 NOT_FOUND

症状:

- `https://chirashi-beryl.vercel.app/` が Vercel の `404: NOT_FOUND`
- ブラウザコンソールにはアプリ固有のエラーがない
- `curl -I` で `x-vercel-error: NOT_FOUND`
- `vercel inspect` の build が `.` だけ、または Next.js の output items が見えない

確認:

```bash
npx vercel project inspect chirashi --scope progress-all
```

`Framework Preset` が `Other` なら、Vercel の Project Settings で `Next.js` に戻してから再デプロイする。

CLI/MCP で直せない場合は、Vercel Dashboard の `Project Settings` → `General` で次を設定する。

- `Root Directory`: `web`
- `Framework Preset`: `Next.js`
- Build / Output / Install Command: デフォルト

## Vercel MCP が使えない場合

Vercel MCP の認証が使えない場合でも、Vercel CLI で十分に確認できる。`npx vercel whoami` がログインを要求した場合は、ユーザーの許可を得てデバイスログインを完了する。

CLI でログイン済みなら、必要に応じて Vercel REST API を使える。ただし token は秘密情報なので、表示・記録・コミットしない。

```bash
node -e 'const fs=require("fs"); const auth=JSON.parse(fs.readFileSync(process.env.HOME+"/.local/share/com.vercel.cli/auth.json","utf8")); const project=JSON.parse(fs.readFileSync(".vercel/project.json","utf8")); const body={framework:"nextjs",buildCommand:null,outputDirectory:null,installCommand:null}; fetch(`https://api.vercel.com/v9/projects/${project.projectId}?teamId=${project.orgId}`,{method:"PATCH",headers:{Authorization:`Bearer ${auth.token}`,"Content-Type":"application/json"},body:JSON.stringify(body)}).then(async r=>{const t=await r.text(); if(!r.ok) throw new Error(t); console.log("updated");})'
```

この API 変更はプロジェクト設定を変える操作なので、実行前に現在値を `project inspect` で確認する。

## 本番ブラウザ確認

デプロイ後はブラウザで次を確認する。

1. `https://chirashi-beryl.vercel.app/` で「チラシ用 商品一覧」が表示される。
2. コンソールにアプリ固有のエラーがない。
3. ネットワークに 404/500 の失敗がない。
4. 「サンプル約20点を読み込む」で `20 / 20 行` になり、プレビューが埋まる。
5. 「PNG を保存」でエラー表示が出ず、ボタンが通常状態に戻る。

ダウンロード自体はブラウザ自動化環境では直接確認しにくいことがある。その場合でも、UI エラーの有無とコンソール・ネットワークを確認する。

## 変更履歴

| 日付 | 内容 |
|------|------|
| 2026-05-09 | 初版: Vercel の Next.js 設定、404 調査、再デプロイ、ブラウザ確認手順を追加 |
