import { exports } from "cloudflare:workers";
import { Hono, type Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { JSX } from "hono/jsx/jsx-runtime";
import { Counter, isKiriban } from "./counter";
import { KABE, type Kabe } from "./components/Shell";
import { findDiary, findWork } from "./content";
import { DiaryList, DiaryPage } from "./pages/Diary";
import { NotFound } from "./pages/NotFound";
import { Top } from "./pages/Top";
import { WorkList, WorkPage } from "./pages/Works";

export { Counter };

type Env = { Bindings: Cloudflare.Env };
const app = new Hono<Env>();

const DOCTYPE = '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">\n';

/** 壁紙の名前として正しいか。`in` だと "toString" なども通ってしまうので Object.hasOwn を使う */
const isKabe = (v: string | undefined): v is Kabe => v !== undefined && Object.hasOwn(KABE, v);

/** カウンターを1つ回して、ページ共通の値を作る */
async function common(c: Context<Env>) {
  const counter = await exports.Counter.getByName("main").hit();
  const k = getCookie(c, "kabe");
  const kabe: Kabe = isKabe(k) ? k : "niji";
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

app.get("/works", async (c) => page(c, <WorkList {...await common(c)} />));

app.get("/works/:slug", async (c) => {
  const work = findWork(c.req.param("slug"));
  if (!work) return page(c, <NotFound />, 404);
  return page(c, <WorkPage {...await common(c)} work={work} />);
});

// 壁紙きりかえ
app.get("/kabe/:name", (c) => {
  const name = c.req.param("name");
  if (isKabe(name)) setCookie(c, "kabe", name, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  // 同じサイト内から来たときだけ元のページに戻す
  return c.redirect(sameSitePath(c.req.header("Referer"), c.req.url));
});

/** Referer が同じサイトならそのパス、それ以外（なし・外部・壊れたURL）は "/" */
function sameSitePath(ref: string | undefined, current: string): string {
  if (!ref) return "/";
  try {
    const u = new URL(ref);
    return u.origin === new URL(current).origin ? u.pathname : "/";
  } catch {
    return "/";
  }
}

app.notFound((c) => page(c, <NotFound />, 404));

export default app;
