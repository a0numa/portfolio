import { raw } from "hono/html";
import type { Child } from "hono/jsx";

export type Kabe = "niji" | "ao";

export const KABE: Record<Kabe, { file: string; bg: string; label: string }> = {
  niji: { file: "/img/kabe_niji.gif", bg: "#FF00FF", label: "虹" },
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
        <style type="text/css">{raw(`
<!--
body { font-family: "ＭＳ Ｐゴシック", "MS PGothic", "IPA Pゴシック", sans-serif; margin: 8px; }
a:hover { color: #FF0000; }
p { margin: 0 0 6px 0; }
-->
`)}</style>
      </head>
      <body bgcolor={k.bg} text="#FFFF99" link="#00FFFF" vlink="#FF99FF" alink="#FF0000" background={k.file}>
        {props.children}
      </body>
    </html>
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

/** 黒いヘッダー帯と、レイアウト用の空っぽのテーブル */
export function Header(props: { height: number }) {
  return (
    <>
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
      <div align="center">
        <table width="979" cellpadding={0} cellspacing={0} id="HPB_LAYOUTTABLE_06">
          <tbody>
            <tr>
              <td width="175" height={props.height}></td>
              <td width="804" height={props.height}>&nbsp;</td>
            </tr>
          </tbody>
        </table>
      </div>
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
      {[...s].map((d) => (
        <img src={`/img/d${d}.gif`} width="15" height="22" border="0" alt={d} />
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
