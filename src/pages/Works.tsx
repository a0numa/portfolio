import { raw } from "hono/html";
import { Header, Junbi, Kirakira, Layer, Nigiyaka, Shell, type Kabe } from "../components/Shell";
import { Side } from "../components/Side";
import { heiseiDate, works, type Work } from "../content";

type Common = { counter: number; kiriban: boolean; kabe: Kabe };

/** 一覧の1行：左に写真、右に名前とひとこと */
export function WorkRow(props: { work: Work; isNew: boolean }) {
  const w = props.work;
  const href = `/works/${w.slug}`;
  return (
    <tr>
      <td width="200" align="center">
        {w.img ? (
          <a href={href}>
            <img src={`/img/${w.img}`} width="188" border="0" alt={w.title} />
          </a>
        ) : (
          <font color="#C0C0C0" size="2">
            画像なし
          </font>
        )}
      </td>
      <td valign="top">
        <img src="/img/yaji.gif" width="14" height="14" border="0" />
        <font size="5">
          <b>
            <a href={href}>{w.title}</a>
          </b>
        </font>{" "}
        {props.isNew && <img src="/img/anim_new.gif" width="34" height="15" border="0" />}
        <br />
        <font color="#FFCC00" size="2">
          <b>{heiseiDate(w.date)}</b>
        </font>
        <br />
        <font color="#FFFF99" size="4">
          <b>{w.desc}</b>
        </font>
      </td>
    </tr>
  );
}

/** 作品いちらん */
export function WorkList(props: Common) {
  return (
    <Shell title="ふわーりの作品集" kabe={props.kabe}>
      <Side {...props} />
      <Layer id={3} top={185} left={306} width={753}>
        <img class="yurayura" src="/img/logo_sakuhin.gif" border="0" alt="作品のご紹介" />
        <img src="/img/kira.gif" width="24" height="24" border="0" />
        <br />
        <font class="fuchi" color="#FFFFFF" size="4">
          <b>作品集（全{works.length}件）</b>
        </font>
        <br />
        <img src="/img/line_niji.gif" width="600" height="8" border="0" />
        <br />
        <table border={works.length ? 1 : 0} cellpadding={6} cellspacing={0} bgcolor="#000080" width="740">
          <tbody>
            {works.length === 0 && (
              <tr>
                <td>
                  <Junbi what="作品集" />
                </td>
              </tr>
            )}
            {works.map((w, i) => (
              <WorkRow work={w} isNew={i === 0} />
            ))}
          </tbody>
        </table>
        <br />
        <a class="fuchi" href="/">
          <font size="4">
            <b>≪トップへ戻る</b>
          </font>
        </a>
      </Layer>
      <Kirakira />
      <Nigiyaka />
      <Header />
    </Shell>
  );
}

/** 作品1件 */
export function WorkPage(props: Common & { work: Work }) {
  const w = props.work;
  const i = works.indexOf(w);
  const newer = works[i - 1];
  const older = works[i + 1];
  return (
    <Shell title={`${w.title}　〜ふわーりの作品集〜`} kabe={props.kabe}>
      <Side {...props} />
      <Layer id={3} top={185} left={306} width={753}>
        <img class="yurayura" src="/img/logo_sakuhin.gif" border="0" alt="作品のご紹介" />
        <br />
        <img src="/img/line_niji.gif" width="600" height="8" border="0" />
        <br />
        <table border={0} cellpadding={6} cellspacing={0} bgcolor="#000080" width="740">
          <tbody>
            <tr>
              <td>
                <font class="nijimoji" size="6">
                  <b>{w.title}</b>
                </font>
                <br />
                <font color="#FFCC00" size="3">
                  <b>{heiseiDate(w.date)}</b>
                </font>
                <br />
                <br />
                {w.img && (
                  <>
                    <img src={`/img/${w.img}`} width="480" border="2" alt={w.title} />
                    <br />
                    <br />
                  </>
                )}
                <font color="#FFFF99" size="4">
                  <b>{raw(w.html)}</b>
                </font>
                {w.url && (
                  <>
                    <br />
                    <img src="/img/yaji.gif" width="14" height="14" border="0" />
                    <font size="5">
                      <b>
                        <a href={w.url} target="_blank">
                          作品を見る
                        </a>
                      </b>
                    </font>
                  </>
                )}
              </td>
            </tr>
          </tbody>
        </table>
        <br />
        <font class="fuchi" size="4">
          <b>
            {older && <a href={`/works/${older.slug}`}>≪前の作品</a>}　｜　
            <a href="/works">一覧</a>　｜　
            {newer && <a href={`/works/${newer.slug}`}>次の作品≫</a>}
          </b>
        </font>
      </Layer>
      <Kirakira />
      <Nigiyaka />
      <Header />
    </Shell>
  );
}
