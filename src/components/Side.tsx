import { profile, stack } from "../data";
import { Counter, KABE, Layer, type Kabe } from "./Shell";
import { Youkoso } from "./Youkoso";

const MENU = [
  ["/diary", "btn_nikki.gif", "日記"],
  ["/#jiko", "btn_jiko.gif", "自己紹介"],
  ["/#sakuhin", "btn_sakuhin.gif", "作品集"],
];

/** 左の「使用技術」箱とボタン列（Layer1 / Layer2） */
export function Side(props: { counter: number; kiriban: boolean; kabe: Kabe }) {
  return (
    <>
      <Layer id={1} top={190} left={140} width={158} height={69} center bg="#ccce75">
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

      <Layer id={2} top={318} left={132} width={163} center>
        <div class="fuchi">
          <Youkoso />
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
                <b>スクショしてTwitterで教えてね！！</b>
              </font>
              <br />
            </>
          )}
          {MENU.map(([href, img, alt], i) => (
            <>
              <a href={href}>
                <img class="pyon" style={`--i : ${i + 6}`} src={`/img/${img}`} width="105" height="33" border="0" alt={alt} />
              </a>
              <br />
            </>
          ))}
          <a href="/" target="_parent">
            <img src="/img/bnr_top.gif" width="158" height="37" border="0" align="middle" />
          </a>
          <font color="#ffffff">
            <b>
              <br />
              管理人の写真
            </b>
          </font>
          <img class="guru" src="/img/kanrinin.jpg" width="160" height="205" border="0" />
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
                <font color={k === props.kabe ? "#FFFF00" : "#00FFFF"} size="2">
                  <b>{KABE[k].label}</b>
                </font>
              </a>
            </>
          ))}
          <br />
          <br />
          <a name="link"></a>
          <img src="/img/btn_link.gif" width="90" height="34" border="0" alt="LINK" />
          <br />
          <a href={profile.github} target="_blank">
            <img class="pyon" style="--i : 9" src="/img/btn_github.gif" width="105" height="33" border="0" alt="GitHub" />
          </a>
          <br />
          <a href={profile.x} target="_blank">
            <img class="pyon" style="--i : 10" src="/img/btn_x.gif" width="105" height="33" border="0" alt="Twitter(旧X)" />
          </a>
          <br />
          <font color="#ffffff" size="2">
            <b>
              ご連絡は
              <br />
              TwitterのDMへ
            </b>
          </font>
        </div>
      </Layer>
    </>
  );
}
