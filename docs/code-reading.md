# コードの読み方ガイド

このサイトのコードを、自分で読めて直せるようになるためのガイド。
「リクエストが来てから HTML が返るまで」を、実際のコードを追いながら説明する。

---

## 0. まず全体像

### このサイトに「フロントエンド」はあるの？

ふつうの React アプリと一番違うところ。

| | ふつうの React アプリ | このサイト |
|---|---|---|
| HTML を作る場所 | **ブラウザ**（JS が動いて画面を作る） | **サーバー**（Worker が文字列として作る） |
| ブラウザに届くもの | 空っぽの HTML + 大きい JS | 完成した HTML + 画像だけ |
| JSX の役割 | 画面を動かす部品 | **HTML の文字列を作るテンプレート** |

つまり、このサイトの「フロントエンド」は **JSX で書いた HTML テンプレート**のこと。
ボタンを押して何かが動く、みたいな JS は1行も送っていない。
平成のサイトが「サーバーにある HTML をそのまま返す」だったのと同じで、それを毎回 Worker が作っているだけ。

### ファイルの地図

```
cloudflare.config.ts      ← Cloudflare の設定（入口・静的ファイル・Durable Object）
vite.config.ts            ← 開発サーバーとビルドの設定（Cloudflare プラグインを読むだけ）
public/img/               ← GIF などの画像。Worker を通らずにそのまま配信される
public/style.css          ← 見た目の調整とアニメーション全部（虹の壁紙・星・足あと・ようこそ）
public/favicon.ico        ← タブに出る虹色の「ふ」
src/
  index.tsx               ← ★入口。URL ごとに何をするか（ルーティング）
  counter.ts              ← アクセスカウンター（Durable Object）
  content.ts              ← 日記と作品の Markdown を読み込んで使える形にする
  content/diary/*.md      ← 日記の本文
  content/works/*.md      ← 作品の説明
  data.ts                 ← プロフィールのデータ
  components/
    Shell.tsx             ← ページの外側（<html><head><body>）と共通部品
    Side.tsx              ← 左のメニュー列
    Youkoso.tsx           ← 「ようこそ」ボタンと、押すと出るでっかい文字
  pages/
    Top.tsx               ← トップページ
    Diary.tsx             ← 過去ログ一覧・日記1件
    Works.tsx             ← 作品集一覧・作品1件
    NotFound.tsx          ← 404
tools/gen_images.py       ← GIF 素材を作る Python（サイト本体とは無関係）
```

**読む順番のおすすめ**：`index.tsx` → `counter.ts` → `content.ts` → `pages/Top.tsx` → `components/Shell.tsx`

---

## 1. リクエストの一生を追う

ブラウザで `https://サイト/` を開いたとき、何が起きるか。

### ステップ1：静的ファイルかどうか（Cloudflare が判断）

`cloudflare.config.ts`

```ts
assets: {
  notFoundHandling: "none",
},
```

Cloudflare はまず「`public/` にこのパスのファイルある？」を見る。

- `/img/title.gif` → `public/img/title.gif` がある → **そのまま返して終わり**。Worker のコードは1行も動かない。
- `/` や `/diary` → ファイルはない → `notFoundHandling: "none"` なので **Worker に回す**。

画像は Worker を通らないので速いし、Worker の実行回数（無料枠）も減らない。

### ステップ2：Worker の入口

`src/index.tsx`

```ts
const app = new Hono<Env>();
// ...ルートの登録...
export default app;
```

Workers は「`export default` されたものの `fetch` を呼ぶ」というルール。
Hono のアプリ（`app`）は `fetch` を持っているので、`export default app` するだけで Worker になる。

`cloudflare.config.ts` の `entrypoint` がこのファイルを指している。

```ts
import * as entrypoint from "./src/index.tsx" with { type: "cf-worker" };
// ...
entrypoint,
```

### ステップ3：ルーティング（URL ごとの振り分け）

`src/index.tsx`

```ts
app.get("/", async (c) => page(c, <Top {...await common(c)} />));
app.get("/diary", async (c) => page(c, <DiaryList {...await common(c)} />));
app.get("/diary/:slug", async (c) => { ... });
app.get("/works", async (c) => page(c, <WorkList {...await common(c)} />));
app.get("/works/:slug", async (c) => { ... });
app.get("/kabe/:name", (c) => { ... });
app.notFound((c) => page(c, <NotFound />, 404));
```

`app.get(パス, 関数)` で「この URL に GET が来たらこの関数を動かす」と登録している。
上から順に見て、最初に合ったものが動く。どれにも合わなければ `notFound`。

`c` は **Context**（その1回のリクエストに関する全部）。よく使うのはこれくらい：

| 書き方 | 意味 |
|---|---|
| `c.req.param("slug")` | URL の `:slug` 部分（`/diary/abc` なら `"abc"`） |
| `c.req.header("Referer")` | リクエストのヘッダー |
| `c.req.url` | リクエストされた URL 全体 |
| `c.html(文字列, 200)` | HTML を返す |
| `c.redirect("/")` | 別の URL に飛ばす |

### ステップ4：全ページ共通の準備 `common()`

```ts
async function common(c: Context<Env>) {
  const counter = await exports.Counter.getByName("main").hit();
  const k = getCookie(c, "kabe");
  const kabe: Kabe = isKabe(k) ? k : "niji";
  return { counter, kiriban: isKiriban(counter), kabe };
}
```

やっていることは3つ：

1. **カウンターを1つ進める**（次の章で詳しく）
2. **Cookie から壁紙を読む**。変な値なら虹にする
3. 結果を `{ counter, kiriban, kabe }` というオブジェクトにまとめて返す

`<Top {...await common(c)} />` の `{...オブジェクト}` は **スプレッド構文**。
`<Top counter={...} kiriban={...} kabe={...} />` と全部書くのを1つにまとめている。

### ステップ5：JSX → HTML 文字列 → レスポンス `page()`

```ts
async function page(c: Context<Env>, el: JSX.Element, status: 200 | 404 = 200) {
  return c.html(DOCTYPE + (await el).toString(), status);
}
```

- `<Top ... />` は Hono の JSX なので、**HTML の文字列になるもの**（`JSX.Element`）。
- `await el` で中身を確定させて、`.toString()` で文字列にする。
- 先頭に `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 ...">` を足す（Hono の JSX は doctype を付けてくれないので手で）。
- `c.html()` で `Content-Type: text/html` 付きのレスポンスとして返す。

これでブラウザに HTML が届く。ブラウザはその中の `<img src="/img/...">` を見て画像を取りに来る（→ ステップ1で静的ファイルとして返る）。

---

## 2. アクセスカウンター（Durable Objects）

### コード

`src/counter.ts`

```ts
export class Counter extends DurableObject {
  async hit(): Promise<number> {
    const n = ((await this.ctx.storage.get<number>("hits")) ?? (await this.oldHits())) + 1;
    await this.ctx.storage.put("hits", n);
    return n;
  }
}
```

1. 保存しておいた `"hits"` を読む。まだ無ければ（`undefined`）`??` の右側の `oldHits()` を使う（ふつうは 0）
2. 1足す
3. 保存し直す
4. 新しい数を返す

`oldHits()` は引っこし用。前の版は 776 から数え始めて `"n"` に保存していたので、
それが残っていたら 776 を引いて、本当のアクセス数から続ける。

### 呼び出し側

`src/index.tsx`

```ts
const counter = await exports.Counter.getByName("main").hit();
```

- `exports.Counter` … この Worker が export している Durable Object クラスへの窓口
- `.getByName("main")` … `"main"` という名前のインスタンスを取る。**同じ名前なら世界中どこからでも同じ1個**
- `.hit()` … そのインスタンスのメソッドを呼ぶ。別の場所で動いているオブジェクトなのに、普通の関数みたいに呼べる（RPC）

### なぜ Durable Objects なのか

Worker は世界中のサーバーで同時にたくさん動く。普通の変数に `let count = 0` と書いても、
サーバーごとにバラバラだし、すぐ消える。

| 保存先 | カウンターに使うと |
|---|---|
| Worker の変数 | サーバーごとにバラバラ、すぐ消える ✗ |
| KV | 書き込みが世界中に届くまで時間がかかる。同時アクセスで数が飛ぶ・かぶる ✗ |
| D1（SQL） | できる。ただ、このくらいなら大げさ △ |
| **Durable Objects** | **1個のインスタンスにリクエストが順番に届く**ので、絶対にずれない ○ |

「キリ番は1人にだけ出てほしい」ので、順番が保証される Durable Objects を使っている。

### キリ番判定

```ts
export function isKiriban(n: number): boolean {
  const s = String(n);
  if (n % 100 === 0) return true;                          // 100の倍数
  if (s.length >= 3 && /^(\d)\1+$/.test(s)) return true;   // ゾロ目 777, 1111
  if (s.length >= 4 && "1234567890".includes(s)) return true; // 連番 1234, 4567
  return false;
}
```

`/^(\d)\1+$/` は「最初の1文字（`(\d)`）と同じ文字（`\1`）が最後まで続く」という正規表現。

### 設定側

`cloudflare.config.ts`

```ts
exports: {
  Counter: exports.durableObject({ storage: "sqlite" }),
},
```

「`Counter` という export は Durable Object として使う。保存先は SQLite」と Cloudflare に教えている。
`src/index.tsx` の `export { Counter };` とセットで必要。

---

## 3. 日記（Markdown をビルド時に取り込む）

### 取り込み

`src/content.ts`

```ts
const diaryFiles = import.meta.glob<string>("./content/diary/*.md", { query: "?raw", import: "default", eager: true });
```

これは Vite の機能。**ビルドするときに** `content/diary/*.md` を全部探して、中身の文字列を Worker のコードに埋め込む。

結果はこんな形のオブジェクトになる：

```ts
{
  "./content/diary/2026-12-19-renewal.md": "---\ntitle: ホームページ リニューアルしました\n...",
  "./content/diary/2026-12-15-claude-code.md": "---\n...",
}
```

ポイント：**Worker が動いているときにファイルを読みに行っているわけではない**。
だから日記を足したら、ビルドしてデプロイし直す必要がある。

### 1件ずつ分解

```ts
function parse(path: string, src: string) {
  const slug = path.split("/").pop()!.replace(/\.md$/, "");   // ファイル名 → URL 用の名前
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);   // --- の間と、その後ろに分ける
  // ...「title: ○○」の行を { title: "○○" } にする...
  return {
    meta,
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? "1999-07-31",
    html: marked.parse(body, { async: false }),  // 本文の Markdown → HTML
  };
}
```

### 並べて公開

```ts
export const diaries: Diary[] = Object.entries(diaryFiles)
  .map(([p, src]) => {
    const { meta, ...rest } = parse(p, src);
    return { ...rest, weather: meta.weather };     // 日記だけの項目を足す
  })
  .sort(newestFirst);   // 新しい順
```

`Object.entries` でオブジェクトを `[パス, 中身]` の配列にして、`map` で全部 `parse` して、`sort` で日付の新しい順に並べる。
ほかのファイルはこの `diaries` 配列を `import` して使う。

作品（`works`）もまったく同じ仕組み。`parse` を共有していて、足す項目が `weather` ではなく `desc`・`img`・`url` なだけ。

---

## 4. 画面（JSX テンプレート）

### 部品（コンポーネント）は「props を受け取って JSX を返す関数」

`src/components/Shell.tsx`

```tsx
export function Counter(props: { n: number }) {
  const s = String(props.n).padStart(6, "0");   // 784 → "000784"
  return (
    <>
      {[...s].map((d) => (
        <img src={`/img/d${d}.gif`} width="15" height="22" border="0" alt={d} />
      ))}
    </>
  );
}
```

- `props` は呼び出し側が渡した値。`<Counter n={784} />` なら `props.n === 784`
- `[...s]` で文字列を1文字ずつの配列に（`["0","0","0","7","8","4"]`）
- `.map()` で1文字ごとに `<img>` を作る → 数字の GIF が6個並ぶ
- `<>...</>` は「タグを増やさずに複数のものをまとめる」ための箱（Fragment）

### ページは部品の組み合わせ

`src/pages/Top.tsx`（骨組みだけ抜き出し）

```tsx
<Shell title="ふわーりあーりあんの部屋" kabe={props.kabe}>   ← <html><head><body>
  <Side counter={props.counter} ... />                       ← 左のメニュー
  <Layer id={3} top={185} left={306} width={753}>            ← 右側。日記 → 自己紹介 → 作品 の順に流す
    ...
  </Layer>
  <Kirakira />                                                ← ヘッダーのキラキラ
  <Nigiyaka />                                                ← ふってくる星と足あと
  <Header />                                                  ← 黒い帯
</Shell>
```

`<Shell>...</Shell>` の間に書いたものは、`Shell` の中で `props.children` として受け取って `<body>` の中に置かれる。

### よく出てくる書き方

**配列を並べる（`map`）**

```tsx
{latest.map((d, i) => (
  <>
    <font color="#FFCC00" size="5"><b>{heiseiDate(d.date)}　{d.title}</b></font>
    ...
  </>
))}
```

**条件で出し分ける（`&&`）**

```tsx
{i === 0 && <img src="/img/anim_new.gif" ... />}      // 1件目だけ NEW
{props.kiriban && (<>...キリ番おめでとう...</>)}      // キリ番のときだけ
```

`条件 && 中身` は、条件が true のときだけ中身が出る。

**エスケープと `raw()`**

```tsx
<title>{props.title}</title>        // 自動でエスケープされる（< は &lt; になる）
<b>{raw(d.html)}</b>                // raw() はエスケープしないでそのまま入れる
```

JSX に `{}` で入れた文字は、HTML として危ない文字が自動で無害化される（XSS 対策）。
Markdown から作った HTML（`<p>` など）は「タグとして効いてほしい」ので `raw()` を使っている。
**`raw()` に入れていいのは、自分で書いた中身だけ**。訪問者が入力したものを `raw()` に入れると危ない。

### 古いタグが書ける理由

`<font>`、`<marquee>`、`bgcolor` は今の HTML では非推奨だけど、Hono の JSX は知らないタグや属性も通すので書ける。
ただし型が決まっているものもあって、`<table>` の `border` `cellpadding` `cellspacing` は数値なので `border={0}` と書く。

### 絶対配置の Layer

`src/components/Shell.tsx`

```tsx
export function Layer(props: { id: number; top: number; left: number; width: number; ... }) {
  const style = `width : ${props.width}px;...top : ${props.top}px;left : ${props.left}px;\n\tposition : absolute;...`;
  return <div style={style} id={`Layer${props.id}`}>{props.children}</div>;
}
```

ホームページ・ビルダーの「レイヤー」の再現。`position: absolute` で **ページの左上からの固定位置** に置く。
上の黒い帯は中央寄せなので、画面の幅が変わると帯とレイヤーがずれる。それがわざとの「崩れ」。

日記・自己紹介・作品は、1つのレイヤーの中に上から順に置いている。
別々のレイヤーにして `top` を決め打ちすると、中身が少ないときに大きな空白ができてしまうから。

### JS なしで開く「ようこそ」

`src/components/Youkoso.tsx`

```tsx
<button popovertarget="youkoso">...</button>
<div id="youkoso" popover="auto">
  <button popovertarget="youkoso" popovertargetaction="hide">ようこそ</button>
</div>
```

`popover` を付けた要素は最初は隠れていて、`popovertarget` で名前を指定したボタンを押すと一番手前に出る（Popover API）。
中身は画面いっぱいの透明なボタンなので、どこを押しても閉じる。Esc でも閉じる。

1文字ずつ出るのは CSS だけ。文字ごとに `--i`（0, 1, 2, 3）を渡して、`animation-delay` をずらしている。

```css
animation-delay: calc(var(--i) * 0.45s);
```

---

## 5. 壁紙の切り替えと、直したバグ2つ

`/kabe/ao` にアクセスすると Cookie に `kabe=ao` を保存して元のページに戻る。
次のアクセスから `common()` が Cookie を読んで青い壁紙にする。

```ts
const isKabe = (v: string | undefined): v is Kabe => v !== undefined && Object.hasOwn(KABE, v);
```

### バグ1：`in` で調べると `"toString"` が通る

最初は `k in KABE` と書いていた。でも `in` は **親（プロトタイプ）から受け継いだもの** も true にする。
`"toString" in KABE` は true（全オブジェクトが `toString` を持っているから）。
すると Cookie に `kabe=toString` を入れられたとき、壁紙の設定として関数が出てきて壊れる。

→ **自分で持っているキーだけ** を見る `Object.hasOwn` に変えた。

### バグ2：壊れた Referer でエラーになる

```ts
function sameSitePath(ref: string | undefined, current: string): string {
  if (!ref) return "/";
  try {
    const u = new URL(ref);
    return u.origin === new URL(current).origin ? u.pathname : "/";
  } catch {
    return "/";
  }
}
```

`new URL("変な文字列")` は **例外を投げる**。最初は try がなかったので、変な Referer が来ると 500 エラーになっていた。
→ `try/catch` で囲んで、失敗したら `/` に戻すようにした。

ついでに、**同じサイトのときだけ** 元のページに戻している。外のサイトの URL に飛ばせてしまう「オープンリダイレクト」を防ぐため。

**教訓**：Cookie・ヘッダー・URL みたいに **外から来る値は全部疑う**。

---

## 6. 開発とデプロイの流れ

```bash
npm run dev        # ローカルで動かす（http://localhost:5173）
npm run typecheck  # 型チェック
npm run build      # 本番用にビルド（.cloudflare/output/ に出る）
npm run deploy     # ビルドして Cloudflare に上げる
```

- `npm run dev` は Vite と `@cloudflare/vite-plugin` が、本物と同じランタイム（workerd）をローカルで動かす。Durable Objects も動く。
- ローカルのカウンターの値は `.cloudflare/state/` の中に保存される（Git には入らない）。

---

## 7. 自分で触ってみる（おすすめ順）

読むだけより、変えて壊して戻すのが一番わかる。`npm run dev` を動かしたままやると、保存するたびに反映される。

1. **日記を1件足す**
   `src/content/diary/` に Markdown を1つ追加 → トップと `/diary` に出るのを確認。
   → `content.ts` の `import.meta.glob` が何をしているか体感できる。

2. **カウンターの初期値を変える**
   `counter.ts` の `oldHits()` が返す `0` を `98` にする → 数回リロードで 100 のキリ番を踏める。
   ※ローカルに保存済みの値があると初期値は使われない。`.cloudflare/state/v3/do/` を消すとリセット。

3. **プロフィールを本物にする**
   `src/data.ts` を書き換える。ページ側のコードは触らなくていいのを確認。
   → データと見た目を分けている理由がわかる。

4. **新しいページを足す**
   `/about` を作ってみる。`index.tsx` に `app.get("/about", ...)` を足して、`pages/About.tsx` を作る。
   `DiaryList` を真似すると早い。

5. **壁紙を1種類足す**
   `Shell.tsx` の `KABE` に1行足すだけで、メニューにも出て、`/kabe/○○` でも切り替わる。
   → `isKabe` と `KABE` がどうつながっているか追える。

6. **（ちょい難）日記ページだけカウンターを回さない**
   今は全ページで `common()` がカウンターを進めている。トップだけ進めるにはどう変える？

---

## 8. 用語メモ

| 用語 | ひとことで |
|---|---|
| Cloudflare Workers | 世界中の Cloudflare のサーバーで動く小さなサーバープログラム |
| Hono | Workers 向けの軽い Web フレームワーク。ルーティングとレスポンスを楽にする |
| JSX | HTML っぽく書ける JS の書き方。ここでは HTML 文字列を作るために使う |
| SSR | サーバーサイドレンダリング。HTML をサーバーで作って送ること。このサイトは全部これ |
| Static Assets | 画像などのファイルを、Worker を通さずそのまま配信する仕組み |
| Durable Objects | 名前ごとに1個だけ存在する、状態を持てるオブジェクト。順番が保証される |
| RPC | 別の場所で動いているものの関数を、手元の関数みたいに呼ぶこと |
| Context（`c`） | Hono で、その1回のリクエストとレスポンスに関する全部が入った入れ物 |
| Vite | 開発サーバーとビルドの道具。ここでは Cloudflare プラグイン経由で Worker を動かす |
