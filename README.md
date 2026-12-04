# 真剣愛（マジラブ）

恋人に伝えにくい本音を喜・怒・哀・楽のカードに整理し、編集してPNGで保存する日本語Webサイトです。

## セットアップ

- Node.js 24以上

```powershell
npm install
npm run dev
```

`http://127.0.0.1:5173` を開きます。

## 操作

1. 本音を入力するか、入力例を選びます。
2. 「喜怒哀楽に整理する」を押すと、明示された感情語を使ってブラウザー内で候補を整理します。心理診断やAI生成ではありません。
3. カードごとにタイトル、場面、気持ち、お願い、文章を編集します。
4. カードが表示領域に収まるとPNG保存できます。出力サイズは800×1200pxです。

本音・カード・アンケート入力は送信も永続保存もせず、ページを再読み込みすると消えます。アンケート送信機能は未接続のため無効です。

## 検証

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

## Cloudflare Workers 配信

`wrangler.jsonc` の静的アセット設定を使用します。必要なCloudflareアカウントにログインした後、次でビルドしてデプロイします。

```powershell
npm run deploy
```

現在のデプロイ先: [真剣愛（マジラブ）](https://majilave-refine.gangbenmian048.workers.dev/)

旧D1/R2 migrationは履歴として残っていますが、このサイトでは使用しません。OpenAIキー、`.dev.vars`、DB/R2 bindingの設定は不要です。公開URLの表示は実デプロイ後に確認済みです。

## デザイン資料

- [仕様と画面要件](AI/DESIGN.md)
- [開発指針](AI/AGENTS.md)
- [既存プロジェクトのレポート](AI/PROJECT_REPORT.md)
