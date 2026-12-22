import { marked } from "marked";

export type Diary = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  weather?: string;
  html: string;
};

export type Work = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  desc?: string; // 一覧に出すひとこと
  img?: string; // public/img/ に置いた画像のファイル名
  url?: string; // 作品そのものへのリンク
  html: string;
};

// src/content/ の Markdown をビルド時に取り込む
const diaryFiles = import.meta.glob<string>("./content/diary/*.md", { query: "?raw", import: "default", eager: true });
const workFiles = import.meta.glob<string>("./content/works/*.md", { query: "?raw", import: "default", eager: true });

/** ファイル名を slug に、--- で囲まれた「名前: 値」を meta に、残りを HTML にする */
function parse(path: string, src: string) {
  const slug = path.split("/").pop()!.replace(/\.md$/, "");
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: Record<string, string | undefined> = {};
  let body = src;
  if (m) {
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    body = m[2];
  }
  return {
    meta,
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? "1999-07-31",
    html: marked.parse(body, { async: false }),
  };
}

const newestFirst = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date);

export const diaries: Diary[] = Object.entries(diaryFiles)
  .map(([p, src]) => {
    const { meta, ...rest } = parse(p, src);
    return { ...rest, weather: meta.weather };
  })
  .sort(newestFirst);

export const works: Work[] = Object.entries(workFiles)
  .map(([p, src]) => {
    const { meta, ...rest } = parse(p, src);
    return { ...rest, desc: meta.desc, img: meta.img, url: meta.url };
  })
  .sort(newestFirst);

export const findDiary = (slug: string) => diaries.find((d) => d.slug === slug);
export const findWork = (slug: string) => works.find((w) => w.slug === slug);

const YOUBI = ["日", "月", "火", "水", "木", "金", "土"];

/** 2026-12-19 → 2026.12.19（土） */
export function heiseiDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${date.replaceAll("-", ".")}（${YOUBI[d.getUTCDay()]}）`;
}

/** 2026-12-19 → 12/19 */
export const shortDate = (date: string) => date.slice(5).replace("-", "/").replace(/^0/, "");
