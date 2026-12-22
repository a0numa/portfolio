import { raw } from "hono/html";
import { Header, Junbi, Kirakira, Layer, Nigiyaka, Shell, type Kabe } from "../components/Shell";
import { Side } from "../components/Side";
import { diaries, heiseiDate, type Diary } from "../content";

type Common = { counter: number; kiriban: boolean; kabe: Kabe };

/** 過去の日記いちらん */
export function DiaryList(props: Common) {
  return (
    <Shell title="ふわーりの日記　過去ログ" kabe={props.kabe}>
      <Side {...props} />
      <Layer id={3} top={185} left={306} width={753}>
        <img class="yurayura" src="/img/logo_nikki.gif" width="420" height="44" border="0" alt="ふわーりの日記" />
        <img src="/img/kira.gif" width="24" height="24" border="0" />
        <br />
        <font class="fuchi" color="#FFFFFF" size="4">
          <b>過去ログ（全{diaries.length}件）</b>
        </font>
        <br />
        <img src="/img/line_niji.gif" width="600" height="8" border="0" />
        <br />
        {diaries.length === 0 && (
          <table border={0} cellpadding={6} cellspacing={0} bgcolor="#000080" width="700">
            <tbody>
              <tr>
                <td>
                  <Junbi what="日記" />
                </td>
              </tr>
            </tbody>
          </table>
        )}
        <table border={1} cellpadding={3} cellspacing={0} bgcolor="#000080" width="700">
          <tbody>
            {diaries.map((d, i) => (
              <tr>
                <td width="190">
                  <font color="#FFCC00" size="3">
                    <b>{heiseiDate(d.date)}</b>
                  </font>
                </td>
                <td>
                  <img src="/img/yaji.gif" width="14" height="14" border="0" />
                  <font size="4">
                    <b>
                      <a href={`/diary/${d.slug}`}>{d.title}</a>
                    </b>
                  </font>{" "}
                  {i === 0 && <img src="/img/anim_new.gif" width="34" height="15" border="0" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <br />
        <a href="/">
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

/** 日記1件 */
export function DiaryPage(props: Common & { diary: Diary }) {
  const d = props.diary;
  const i = diaries.indexOf(d);
  const newer = diaries[i - 1];
  const older = diaries[i + 1];
  return (
    <Shell title={`${d.title}　〜ふわーりの日記〜`} kabe={props.kabe}>
      <Side {...props} />
      <Layer id={3} top={185} left={306} width={753}>
        <img class="yurayura" src="/img/logo_nikki.gif" width="420" height="44" border="0" alt="ふわーりの日記" />
        <br />
        <img src="/img/line_niji.gif" width="600" height="8" border="0" />
        <br />
        <table border={0} cellpadding={6} cellspacing={0} bgcolor="#000080" width="740">
          <tbody>
            <tr>
              <td>
                <font color="#FFCC00" size="5">
                  <b>
                    {heiseiDate(d.date)}　{d.title}
                  </b>
                </font>
                <br />
                {d.weather && (
                  <font color="#00FFFF" size="3">
                    <b>天気：{d.weather}</b>
                    <br />
                  </font>
                )}
                <br />
                <font color="#FFFF99" size="4">
                  <b>{raw(d.html)}</b>
                </font>
              </td>
            </tr>
          </tbody>
        </table>
        <br />
        <font size="4">
          <b>
            {older && <a href={`/diary/${older.slug}`}>≪前の日記</a>}　｜　
            <a href="/diary">一覧</a>　｜　
            {newer && <a href={`/diary/${newer.slug}`}>次の日記≫</a>}
          </b>
        </font>
      </Layer>
      <Kirakira />
      <Nigiyaka />
      <Header />
    </Shell>
  );
}
