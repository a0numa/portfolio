# ふわーりあーりあんの部屋

平成のしょぼい個人ホームページ風ポートフォリオ。
見た目はホームページ・ビルダー製っぽい HTML 4.01、中身は Cloudflare Workers。

## 構成

| 役割 | 使っているもの |
|---|---|
| サーバー | Cloudflare Workers + Hono |
| HTML | hono/jsx（サーバー側で描画。ブラウザに JS は送らない） |
| 動き | `public/style.css` の CSS アニメーションと GIF。「ようこそ」は Popover API |
| 画像 | `public/img/`（Workers Static Assets） |
| アクセスカウンター | Durable Objects（`src/counter.ts`） |
| 日記・作品 | `src/content/diary/*.md`・`src/content/works/*.md`（ビルド時に取り込み） |
| 開発・ビルド | Vite + `@cloudflare/vite-plugin`、設定は `cloudflare.config.ts` |

## コマンド

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # 型生成 + tsc
npm run deploy     # ビルドして Cloudflare にデプロイ
npm run images     # GIF 素材を作り直す（Python + Pillow + IPA Pゴシック）
```

## コードを読みたいとき

[docs/code-reading.md](docs/code-reading.md) にリクエストの流れとコードの解説があります。

## 日記の書き方

`src/content/diary/` に Markdown を置くだけ。ファイル名がURLになる（`/diary/<ファイル名>`）。

```md
---
title: タイトル
date: 2026-12-19
weather: 晴れ
---
本文
```

## 作品の書き方

`src/content/works/` に Markdown を置くだけ。画像は `public/img/` に置いて、ファイル名を `img` に書く。
`desc`・`img`・`url` はなくてもいい。

```md
---
title: 作品の名前
date: 2026-12-22
desc: 一覧に出すひとこと
img: sakuhin1.jpg
url: https://example.com/
---
くわしい説明
```

## ページ

- `/` トップ
- `/diary` 過去ログ
- `/diary/:slug` 日記1件
- `/works` 作品集
- `/works/:slug` 作品1件
- `/kabe/niji` `/kabe/ao` 壁紙きりかえ（Cookie）
