import { marked } from "marked";

export type Diary = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  weather?: string;
  html: string;
};

// src/content/diary/*.md をビルド時に取り込む
const files = import.meta.glob<string>("./content/diary/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function parse(path: string, src: string): Diary {
  const slug = path.split("/").pop()!.replace(/\.md$/, "");
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = src;
  if (m) {
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    body = m[2];
  }
  return {
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? "1999-07-31",
    weather: meta.weather,
    html: marked.parse(body, { async: false }),
  };
}

export const diaries: Diary[] = Object.entries(files)
  .map(([p, src]) => parse(p, src))
  .sort((a, b) => b.date.localeCompare(a.date));

export const findDiary = (slug: string) => diaries.find((d) => d.slug === slug);

const YOUBI = ["日", "月", "火", "水", "木", "金", "土"];

/** 2026-12-19 → 2026.12.19（土） */
export function heiseiDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${date.replaceAll("-", ".")}（${YOUBI[d.getUTCDay()]}）`;
}

/** 2026-12-19 → 12/19 */
export const shortDate = (date: string) => date.slice(5).replace("-", "/").replace(/^0/, "");
