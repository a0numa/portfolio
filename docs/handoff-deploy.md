# ローカルのセッションへの引き継ぎ：aoicake.com へのデプロイ

この下の「依頼文」を、自分の PC の Claude Code にそのまま貼って使う。
クラウドのセッションからは、Static Assets（画像）のアップロードが通らなかったので、PC からデプロイする。

---

## 依頼文

このリポジトリ（a0numa/portfolio）の新しいサイトを Cloudflare Workers にデプロイして、aoicake.com で公開したい。
今 aoicake.com には古いポートフォリオ（Cloudflare Pages のプロジェクト「portfolio」）が出ているので、それと入れ替える。
以下の手順で進めて。Cloudflare の操作は `cf` CLI（このリポジトリの devDependency）を使い、コマンド名がわからないときは `npx cf cli search "<やりたいこと>"` で探すこと。

### 前提

- ブランチ `claude/bold-planck-civmn7` を使う（`main` にはまだマージしない。理由は下）
- Node.js 22.19 以上
- Cloudflare アカウントは aoicake.com と 2524036.xyz が入っているもの

### 1. 準備（ここまでは公開中のサイトに影響なし）

```bash
git fetch origin claude/bold-planck-civmn7
git switch claude/bold-planck-civmn7
npm ci
npx cf auth login
npm run typecheck
npm run build
npx cf deploy --prebuilt --dry-run
```

- `npm run dev` で http://localhost:5173 を開いて、虹色の壁紙のトップ・`/diary`・存在しないURLの404 が出ることを確認
- dry-run がエラーなく終わることを確認

### 2. aoicake.com を Pages から外す（ここから数分だけサイトが見えなくなる）

`cloudflare.config.ts` に `domains: ["aoicake.com"]` が入っている。
Worker のカスタムドメインは、同じ名前の DNS レコードが残っていると作れないので、先に外す。

1. Pages プロジェクト「portfolio」のカスタムドメインから `aoicake.com` を削除
2. aoicake.com ゾーンの DNS レコード `CNAME aoicake.com → portfolio-byl.pages.dev` を削除

**触らないもの**：aoicake.com の MX と TXT（メール）、`mc.aoicake.com` の A レコード、`_discord` などの TXT。

### 3. デプロイ

```bash
npm run deploy
```

（中身は `vite build && cf deploy --prebuilt`。Worker 名は `fuwa-room`。DNS と証明書は自動で作られ、workers.dev では公開されない）

### 4. 確認

- https://aoicake.com/ が虹色の平成風ページになっている（証明書の発行に数分かかることがある）
- リロードするとアクセスカウンターが増える
- https://aoicake.com/img/title.gif が画像として返る
- https://aoicake.com/diary が過去ログ（「只今準備中です」）
- https://2524036.xyz/ が https://aoicake.com/ に 301 で転送される
  （2524036.xyz のリダイレクトルールが元からあるので、何も変えなくていい。動いていなければ報告だけして、勝手に直さない）
- aoicake.com の MX レコードが残っている

### 5. 古い Pages を消す（4 が全部 OK のときだけ）

Pages プロジェクト「portfolio」（`portfolio-byl.pages.dev`）を削除する。
デプロイ履歴が多くて消せないと言われたら、古いデプロイを消してから再度削除。

**これを消してから** `claude/bold-planck-civmn7` を `main` にマージすること。
Pages は `main` に push されるたびにビルドするので、先にマージすると新しいコードを Pages が古いやり方でビルドしようとして失敗する（か、変なものを portfolio-byl.pages.dev に出す）。

### うまくいかなかったとき（元に戻す）

デプロイが失敗して aoicake.com が見えないままになったら、古いサイトに戻す：

1. aoicake.com ゾーンに `CNAME aoicake.com → portfolio-byl.pages.dev`（プロキシ有効）を作り直す
2. Pages プロジェクト「portfolio」のカスタムドメインに `aoicake.com` を追加し直す
3. ドメインの状態が active になるまで待つ（数分）

Worker 側で途中まで作られたもの（`fuwa-room`）は、原因がわかるまで消さずに残して報告して。

### 終わったら

何をしたか、各確認項目の結果、残っている問題を短く報告して。

---

## 背景メモ（人間向け）

- クラウドのセッションから `cf deploy` すると、画像アップロードの段階で 401 になる。
  中継プロキシが `api.cloudflare.com` 宛ての Authorization ヘッダーをアカウントの鍵で上書きするため、アップロード専用の一時トークン（JWT）が使えない。
- 2026-12-22 に一度切り替えを試し、失敗したので aoicake.com は Pages に戻してある（active を確認済み）。Worker は作られていない。
- 今後は GitHub Actions で `main` への push 時に自動デプロイするのがおすすめ（API トークンとアカウント ID をリポジトリの Secrets に登録）。
