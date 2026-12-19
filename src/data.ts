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

// ※作品はまだ仮
export const works = [
  { img: "works_portfolio.jpg", w: 188, name: "このホームページ", desc: "Workers + Hono で作成。平成風です。" },
  { img: "works_mycom.jpg", w: 188, name: "マイコンカー", desc: "ライントレース。県大会に出ました。" },
  { img: "works_bot.jpg", w: 188, name: "ＡＩチャットbot", desc: "Claude API を使った Discord bot" },
  { img: "works_cli.jpg", w: 168, name: "fuwa-cli", desc: "npm で公開中の小さいCLIツール" },
];

export const stack = ["Cloudflare Workers", "Hono・TypeScript", "Durable Objects", "Vite"];
