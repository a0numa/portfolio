// プロフィールと作品。ここを書き換えればページに反映される

export const profile = {
  name: "ふわーりあーりあん",
  initials: "ＦＵＷＡ",
  birth: { month: 10, day: 18, year: 2006 },
  github: "https://github.com/a0numa",
  x: "https://x.com/iPhonedakedayo",
  intro: [
    "マイコンカーとWeb制作が好きな学生です。",
    "フルスタックエンジニアを目指して勉強中です。",
    "お気軽にお声がけ下さい。",
  ],
  skills: [
    ["使える言語", "TypeScript・JavaScript・Python・C言語"],
    ["フロントエンド", "React・Next.js・Vite・Tailwind CSS"],
    ["バックエンド", "Hono・Node.js・Bun・PostgreSQL・Cloudflare Workers"],
    ["その他", "Git・Docker・Cloudflare・Claude Code 等々"],
  ],
  hamatteru: ["Claude Code", "Tailwind CSS v4", "キーボード自作"],
};

export type Work = { img: string; w: number; name: string; desc: string };

// 作品は準備中（D1 で管理する予定）
export const works: Work[] = [];

// 日記・作品がないときに出す「最終更新日」
export const SITE_UPDATED = "2026-12-22";

export const stack = ["Cloudflare Workers", "Hono・TypeScript", "Durable Objects", "Vite"];
