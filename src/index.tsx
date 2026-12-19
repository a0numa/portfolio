import { exports } from "cloudflare:workers";
import { Hono, type Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { JSX } from "hono/jsx/jsx-runtime";
import { Counter, isKiriban } from "./counter";
import { KABE, type Kabe } from "./components/Shell";
import { findDiary } from "./content";
import { DiaryList, DiaryPage } from "./pages/Diary";
import { NotFound } from "./pages/NotFound";
import { Top } from "./pages/Top";

export { Counter };

type Env = { Bindings: Cloudflare.Env };
const app = new Hono<Env>();

const DOCTYPE = '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">\n';

/** カウンターを1つ回して、ページ共通の値を作る */
async function common(c: Context<Env>) {
  const counter = await exports.Counter.getByName("main").hit();
  const k = getCookie(c, "kabe");
  const kabe: Kabe = k && k in KABE ? (k as Kabe) : "niji";
  return { counter, kiriban: isKiriban(counter), kabe };
}

async function page(c: Context<Env>, el: JSX.Element, status: 200 | 404 = 200) {
  return c.html(DOCTYPE + (await el).toString(), status);
}

app.get("/", async (c) => page(c, <Top {...await common(c)} />));

app.get("/diary", async (c) => page(c, <DiaryList {...await common(c)} />));

app.get("/diary/:slug", async (c) => {
  const diary = findDiary(c.req.param("slug"));
  if (!diary) return page(c, <NotFound />, 404);
  return page(c, <DiaryPage {...await common(c)} diary={diary} />);
});

// 壁紙きりかえ
app.get("/kabe/:name", (c) => {
  const name = c.req.param("name");
  if (name in KABE) setCookie(c, "kabe", name, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  // 同じサイト内から来たときだけ元のページに戻す
  const ref = c.req.header("Referer");
  const back = ref && new URL(ref).origin === new URL(c.req.url).origin ? new URL(ref).pathname : "/";
  return c.redirect(back);
});

app.notFound((c) => page(c, <NotFound />, 404));

export default app;
