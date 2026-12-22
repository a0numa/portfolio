import type { Child } from "hono/jsx";

export type Kabe = "niji" | "ao";

/** 虹は流して動かすので、背景画像ではなく public/style.css の body.niji で描く */
export const KABE: Record<Kabe, { file?: string; bg: string; label: string }> = {
  niji: { bg: "#FF00FF", label: "虹" },
  ao: { file: "/img/kabe.gif", bg: "#0000FF", label: "青" },
};

/** ホームページビルダーが吐いたっぽい外側 */
export function Shell(props: { title: string; kabe: Kabe; children: Child }) {
  const k = KABE[props.kabe];
  return (
    <html lang="ja">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta http-equiv="Content-Style-Type" content="text/css" />
        <meta name="GENERATOR" content="JustSystems Homepage Builder Version 17.0.15.0 for Windows" />
        <meta name="Keywords" content="ふわーりあーりあん,ポートフォリオ,マイコンカー,Web制作,Hono,Cloudflare Workers,個人ホームページ,日記" />
        <meta name="Description" content="マイコンカーとWeb制作の個人ホームページ　日記・作品紹介" />
        <meta name="viewport" content="width=1100" />
        <title>{props.title}</title>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        {/* ドット文字のフォント。使う文字の分だけ Google Fonts から読み込まれる */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link rel="stylesheet" type="text/css" href="https://fonts.googleapis.com/css2?family=DotGothic16&display=swap" />
        <link rel="stylesheet" type="text/css" href="/style.css" />
      </head>
      <body class={props.kabe} bgcolor={k.bg} text="#FFFF99" link="#00FFFF" vlink="#FF99FF" alink="#FF0000" background={k.file}>
        <Gabigabi />
        {props.children}
      </body>
    </html>
  );
}

/**
 * 文字をガビガビにするフィルター（public/style.css の font から使う）。
 * ノイズで輪郭を数px ずらしてから、半透明のところをなくして画質を落とす。
 */
function Gabigabi() {
  return (
    <svg width="0" height="0" style="position : absolute;" aria-hidden="true">
      <filter id="gabigabi" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="8" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
        <feComponentTransfer>
          <feFuncA type="discrete" tableValues="0 1" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

/** 絶対配置のレイヤー（Layer1, Layer2 ...） */
export function Layer(props: {
  id: number;
  top: number;
  left: number;
  width: number;
  height?: number;
  center?: boolean;
  bg?: string;
  children: Child;
}) {
  const style =
    `width : ${props.width}px;${props.height ? `height : ${props.height}px;` : ""}top : ${props.top}px;left : ${props.left}px;\n` +
    `\tposition : absolute;\n\tz-index : ${props.id};\n\tvisibility : visible;\n` +
    (props.center ? "\ttext-align : center;\n" : "") +
    (props.bg ? `\tbackground-color : ${props.bg};\n` : "");
  return (
    <div style={style} id={`Layer${props.id}`} align={props.center ? "center" : undefined}>
      {props.children}
    </div>
  );
}

/** 黒いヘッダー帯 */
export function Header() {
  return (
    <div align="center">
      <table border={0} cellspacing={0} cellpadding={0} id="HPB_LAYOUT_H">
        <tbody>
          <tr>
            <td style="color : #ffffff;background-color : #000000;text-align : center;" height="150" width="953" align="center">
              <a href="/" target="_top">
                <img src="/img/title.gif" width="600" height="88" border="0" alt="ふわーりあーりあんの部屋" />
              </a>{" "}
              <br />
              {"　　　　　"}<img src="/img/sub.gif" border="0" alt="Web制作とマイコンカーを楽しく" />
              <br />
              <img src="/img/notice.gif" width="330" height="16" border="0" alt="リンクフリーです" />
              <br />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** 上からふってくる星 [左から何%, 大きさpx, 何秒でおちるか, 何秒ずらすか] */
const HOSHI = [
  [6, 24, 13, 0],
  [15, 40, 9, 5],
  [24, 18, 17, 9],
  [33, 32, 11, 2],
  [42, 24, 15, 12],
  [51, 44, 10, 7],
  [60, 20, 18, 3],
  [69, 34, 12, 10],
  [78, 26, 14, 6],
  [87, 42, 9, 1],
  [96, 22, 16, 13],
  [104, 30, 11, 8],
];

/** 足あとの数。12秒（style.css の aruku）で画面の左から右まで歩く */
const ASHI = 20;

/** 画面にかぶさって動くもの。クリックのじゃまはしない */
export function Nigiyaka() {
  return (
    <>
      {HOSHI.map(([left, size, sec, delay], i) => (
        <img
          class="hoshi"
          src={i % 2 ? "/img/kira2.gif" : "/img/kira.gif"}
          width={size}
          height={size}
          alt=""
          style={`left : ${left}%;animation-duration : ${sec}s;animation-delay : -${delay}s;`}
        />
      ))}
      {Array.from({ length: ASHI }, (_, i) => (
        <img
          class="ashi"
          src="/img/ashi.gif"
          width="40"
          height="20"
          alt=""
          style={
            `left : ${(i * 100) / ASHI}%;bottom : ${i % 2 ? 8 : 34}px;animation-delay : ${i * 0.45}s;` +
            (i % 2 ? "transform : scaleY(-1);" : "")
          }
        />
      ))}
    </>
  );
}

/** ヘッダーまわりに散らばるキラキラ（位置は固定なので画面幅で微妙にずれる） */
export function Kirakira() {
  const spots: [number, number, string][] = [
    [22, 310, "kira.gif"],
    [70, 980, "kira2.gif"],
    [12, 900, "kira.gif"],
    [118, 360, "kira2.gif"],
    [96, 1040, "kira.gif"],
    [40, 250, "kira2.gif"],
  ];
  return (
    <>
      {spots.map(([top, left, img], i) => (
        <div style={`top : ${top}px;left : ${left}px;position : absolute;z-index : ${20 + i};`}>
          <img src={`/img/${img}`} width="40" height="40" border="0" />
        </div>
      ))}
    </>
  );
}

export function Counter(props: { n: number }) {
  const s = String(props.n).padStart(6, "0");
  return (
    <>
      {[...s].map((d, i) => (
        <img class="pyon" style={`--i : ${i}`} src={`/img/d${d}.gif`} width="15" height="22" border="0" alt={d} />
      ))}
    </>
  );
}

/** 中身がまだないところに出す「只今準備中です」 */
export function Junbi(props: { what: string }) {
  return (
    <>
      <img src="/img/junbi.gif" width="260" height="40" border="0" alt="只今準備中です" />
      <br />
      <font color="#FFFF99" size="4">
        <b>{props.what}は只今準備中です。もうしばらくお待ち下さいm(_ _)m</b>
      </font>
      <br />
    </>
  );
}
