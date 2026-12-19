import { profile, stack } from "../data";
import { Counter, KABE, Layer, type Kabe } from "./Shell";

/** 左の「使用技術」箱とボタン列（Layer1 / Layer2） */
export function Side(props: { counter: number; kiriban: boolean; kabe: Kabe }) {
  return (
    <>
      <Layer id={1} top={312} left={140} width={158} height={69} center bg="#ccce75">
        <font color="#ffffff">
          <b>使用技術</b>
        </font>
        <br />
        <font color="#000080" size="2">
          <b>
            {stack.map((s) => (
              <>
                {s}
                <br />
              </>
            ))}
          </b>
        </font>
      </Layer>

      <Layer id={2} top={436} left={132} width={163} height={1072} center>
        <img src="/img/anim_youkoso.gif" width="60" height="60" border="0" />
        <br />
        <font color="#ffffff" size="2">
          <b>あなたは</b>
        </font>
        <br />
        <Counter n={props.counter} />
        <br />
        <font color="#ffffff" size="2">
          <b>人目のお客様です</b>
        </font>
        <br />
        {props.kiriban && (
          <>
            <img src="/img/kiriban.gif" width="160" height="22" border="0" alt="キリ番おめでとう" />
            <br />
            <font color="#FFFF00" size="2">
              <b>スクショしてXで教えてね！！</b>
            </font>
            <br />
          </>
        )}
        <a href="/#jiko">
          <img src="/img/btn_jiko.gif" width="105" height="33" border="0" alt="自己紹介" />
        </a>
        <a href="/diary">
          <img src="/img/btn_nikki.gif" width="105" height="33" border="0" alt="日記" />
        </a>
        <br />
        <br />
        <a href="/#sakuhin">
          <img src="/img/btn_sakuhin.gif" width="105" height="33" border="0" alt="作品集" />
        </a>
        <a href="/#mycom">
          <img src="/img/btn_mycom.gif" width="105" height="33" border="0" alt="マイコンカー" />
        </a>
        <a href={profile.github} target="_blank">
          <img src="/img/btn_github.gif" width="105" height="33" border="0" alt="GitHub" />
        </a>
        <a href={profile.x} target="_blank">
          <img src="/img/btn_x.gif" width="105" height="33" border="0" alt="X" />
        </a>
        <br />
        <a href="/" target="_parent">
          <img src="/img/bnr_top.gif" width="158" height="37" border="0" align="middle" />
        </a>
        <font color="#ffffff">
          <b>
            <br />
            管理人の写真
          </b>
        </font>
        <img src="/img/kanrinin.jpg" width="160" height="205" border="0" />
        <font color="#ffffff">
          <b>
            <br />
            マイコンカー大会の様子
            <br />
          </b>
        </font>
        <img src="/img/works_mycom.jpg" width="160" height="96" border="0" />
        <font color="#ffffff">
          <b>
            <br />
            最近ハマってるもの
            <br />
          </b>
        </font>
        <font color="#FFFF00" size="2">
          <b>
            {profile.hamatteru.map((h) => (
              <>
                {h}
                <br />
              </>
            ))}
          </b>
        </font>
        <br />
        <font color="#ffffff" size="2">
          <b>壁紙をかえる：</b>
        </font>
        {(Object.keys(KABE) as Kabe[]).map((k) => (
          <>
            {" "}
            <a href={`/kabe/${k}`}>
              <font color={k === props.kabe ? "#FF0000" : "#000080"} size="2">
                <b>{KABE[k].label}</b>
              </font>
            </a>
          </>
        ))}
        <br />
        <br />
        <img src="/img/mail.gif" width="40" height="30" border="0" alt="メール" />
        <font color="#ffffff" size="2">
          <b>ご連絡はXのDMへ</b>
        </font>
        <br />
        <br />
        <a href="/#link">
          <img src="/img/btn_link.gif" width="90" height="34" border="0" alt="LINK" />
        </a>
        <font color="#ffffff">
          <b>
            <font size="-1">
              <br />
              お世話になってるサイト
              <br />
            </font>
          </b>
        </font>
      </Layer>
    </>
  );
}
