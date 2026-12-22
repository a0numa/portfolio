/**
 * 「ようこそ」ボタン。押すと画面いっぱいに虹色の「ようこそ」が1文字ずつ出る。
 * 開け閉めはブラウザの Popover API（popover / popovertarget 属性）がやるので JS はいらない。
 * どこかを押すか Esc で消える。動きは public/style.css の「ようこそ」のところ。
 */
export function Youkoso() {
  return (
    <>
      <button type="button" class="youkoso-btn" popovertarget="youkoso" title="押してね">
        <img src="/img/anim_youkoso.gif" width="60" height="60" border="0" alt="ようこそ" />
      </button>
      <div id="youkoso" popover="auto">
        <button type="button" class="youkoso-tojiru" popovertarget="youkoso" popovertargetaction="hide" title="押すと消えます">
          {[..."ようこそ"].map((c, i) => (
            <span style={`--i : ${i}`}>{c}</span>
          ))}
        </button>
      </div>
    </>
  );
}
