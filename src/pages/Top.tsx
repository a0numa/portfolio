import { raw } from "hono/html";
import { Header, Junbi, Kirakira, Layer, Nigiyaka, Shell, type Kabe } from "../components/Shell";
import { Side } from "../components/Side";
import { diaries, heiseiDate, shortDate } from "../content";
import { profile, SITE_UPDATED, works } from "../data";

const MOJIBAKE =
  "窶ｻ縺薙・繝壹・繧ｸ縺ｯ譁・ｭ怜喧縺代＠縺ｾ縺帙ｓ縲ゅ♀縺九＠縺・凾縺ｯ陦ｨ遉ｺ竊偵お繝ｳ繧ｳ繝ｼ繝俄・閾ｪ蜍暮∈謚槭↓縺励※縺ｭ";

export function Top(props: { counter: number; kiriban: boolean; kabe: Kabe }) {
  const latest = diaries.slice(0, 3);
  const ticker =
    diaries
      .slice(0, 4)
      .map((d) => `★${shortDate(d.date)}　日記「${d.title}」をUPしました`)
      .join("　　　") || "★ホームページ開設しました★　日記と作品集は只今準備中です。もうしばらくお待ち下さいm(_ _)m";

  return (
    <Shell title="ふわーりあーりあんの部屋" kabe={props.kabe}>
      <Side counter={props.counter} kiriban={props.kiriban} kabe={props.kabe} />

      {/* 日記 → 自己紹介 → 作品 を1つのレイヤーに縦に流す。中身が少なければ勝手に詰まる */}
      <Layer id={3} top={185} left={306} width={753}>
        {/* ===================== 日記 ===================== */}
        <a href="/diary" name="nikki">
          <img class="yurayura" src="/img/logo_nikki.gif" width="420" height="44" border="0" alt="ふわーりの日記" />
        </a>
        <img src="/img/kira2.gif" width="24" height="24" border="0" />
        <br />
        <marquee scrollamount="5" bgcolor="#000000" width="700">
          <font color="#00FF00" size="3">
            <b>{ticker}</b>
          </font>
        </marquee>
        <br />
        <img src="/img/line_niji.gif" width="600" height="8" border="0" />
        <br />
        <table border={0} cellpadding={4} cellspacing={0} bgcolor="#000080" width="740">
          <tbody>
            <tr>
              <td>
                {latest.length === 0 && <Junbi what="日記" />}
                {latest.map((d, i) => (
                  <>
                    <font color="#FFCC00" size="5">
                      <b>
                        {heiseiDate(d.date)}　<a href={`/diary/${d.slug}`}><font color="#FFCC00">{d.title}</font></a>
                      </b>
                    </font>{" "}
                    {i === 0 && <img src="/img/anim_new.gif" width="34" height="15" border="0" align="top" />}
                    <br />
                    <font color="#FFFF99" size="4">
                      <b>{raw(d.html)}</b>
                    </font>
                  </>
                ))}
                <img src="/img/yaji.gif" width="14" height="14" border="0" />
                <font color="#FFCC00" size="4">
                  <b>
                    <a href="/diary">過去の日記はこちら</a>
                  </b>
                </font>
              </td>
            </tr>
          </tbody>
        </table>
        <br />

        {/* ===================== 自己紹介 ===================== */}
        <a name="jiko"></a>
        <img class="yurayura" src="/img/logo_annai.gif" border="0" alt="管理人のご案内" />
        <img src="/img/kira.gif" width="24" height="24" border="0" />
        <br />
        <table border={0} cellpadding={5} cellspacing={0} bgcolor="#000080" width="740">
          <tbody>
            <tr>
              <td valign="top" width="190">
                <img class="guru" src="/img/kanrinin.jpg" border="2" width="180" height="128" />
                <br />
                <font color="#FFFF00">
                  <strong>
                    管理人　{profile.initials}
                    <br />
                    担当　Ｗｅｂほか全部
                    <br />
                    趣味　はんだ付け
                  </strong>
                </font>
              </td>
              <td valign="top">
                <font class="nijimoji" size="6" face="ＤＨＰ平成ゴシックW5">
                  {profile.name}のご案内
                </font>
                <br />
                <font color="#FFFF99" size="4">
                  <strong>
                    {profile.intro.map((l) => (
                      <>
                        {l}
                        <br />
                      </>
                    ))}
                    <br />
                    {profile.skills.map(([k, v]) => (
                      <>
                        ■{k}
                        <br />
                        {"　　"}{v}
                        <br />
                        <br />
                      </>
                    ))}
                  </strong>
                </font>
                <font size="5">
                  <strong>
                    <a href={profile.github} target="_blank">
                      <font color="#00FFFF">ＧｉｔＨｕｂ</font>
                    </a>
                    <br />
                    <a href={profile.x} target="_blank">
                      <font color="#00FFFF">Ｔｗｉｔｔｅｒ(旧Ｘ)</font>
                    </a>
                  </strong>
                </font>
              </td>
            </tr>
          </tbody>
        </table>
        <br />

        {/* ===================== 作品 ===================== */}
        <a name="sakuhin"></a>
        <img class="yurayura" src="/img/logo_sakuhin.gif" border="0" alt="作品のご紹介" />
        <img src="/img/kira.gif" width="24" height="24" border="0" />
        <br />
        {works.length === 0 ? (
          <table border={0} cellpadding={4} cellspacing={0} bgcolor="#000080" width="740">
            <tbody>
              <tr>
                <td>
                  <Junbi what="作品集" />
                </td>
              </tr>
            </tbody>
          </table>
        ) : (
          <>
            <img src="/img/anim_chumoku.gif" width="181" height="37" border="0" alt="注目の新作" />
            <br />
            <table border={1} cellspacing={0} cellpadding={2} bgcolor="#000080" width="740">
              <tbody>
                <tr>
                  <td align="center" style="text-align : center;">
                    {works.map((w) => (
                      <img src={`/img/${w.img}`} width={w.w} height="113" border="0" alt={w.name} />
                    ))}
                  </td>
                </tr>
                <tr>
                  <td>
                    <font color="#FFFF99" size="3">
                      <b>
                        {works.map((w) => (
                          <>
                            ★{w.name}　　　　　{w.desc}
                            <br />
                          </>
                        ))}
                      </b>
                    </font>
                  </td>
                </tr>
              </tbody>
            </table>
          </>
        )}
        <br />

        <img src="/img/line_niji.gif" width="600" height="8" border="0" />
        <br />
        <div class="fuchi">
          <font color="#ffffff" size="2">
            <b>※当サイトの画像・文章の無断転載はご遠慮下さい</b>
          </font>
          <br />
          <font color="#ffffff" size="2">
            <b>最終更新日：{(diaries[0]?.date ?? SITE_UPDATED).replaceAll("-", "/")}</b>
          </font>{" "}
          <img src="/img/up.gif" width="28" height="15" border="0" />
          <br />
          <font color="#C0C0C0" size="2">
            {MOJIBAKE}
          </font>
        </div>
        <br />
        <br />
      </Layer>

      <Kirakira />
      <Nigiyaka />
      <Header />
    </Shell>
  );
}
