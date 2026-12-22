"""
サイト用の「ホームページビルダーで作ったっぽい」GIF/JPEG素材を生成して public/img に書き出す。
アンチエイリアスなし・少ない色数・ベタな影でわざとガタガタにしている。

  python3 tools/gen_images.py   （IPA Pゴシックが必要）
"""
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "img"
OUT.mkdir(exist_ok=True)
FONT = "/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf"
random.seed(19)


def font(size):
    return ImageFont.truetype(FONT, size)


def jag(draw):
    draw.fontmode = "1"  # アンチエイリアスなし
    return draw


def save_gif(img, name, transparent=None):
    p = img.convert("P", palette=Image.ADAPTIVE, colors=32) if img.mode != "P" else img
    if transparent is not None:
        # 透過色のインデックスを探す
        rgb = img.convert("RGB")
        idx = None
        pal = p.getpalette()
        for i in range(len(pal) // 3):
            if tuple(pal[i * 3:i * 3 + 3]) == transparent:
                idx = i
                break
        p.save(OUT / name, transparency=idx) if idx is not None else p.save(OUT / name)
    else:
        p.save(OUT / name)


# ---------------------------------------------------------------- 壁紙
def wallpaper():
    w = h = 48
    img = Image.new("RGB", (w, h), (0, 0, 204))
    px = img.load()
    for y in range(h):
        for x in range(w):
            r = random.random()
            if r < 0.30:
                px[x, y] = (0, 0, 255)
            elif r < 0.45:
                px[x, y] = (0, 0, 153)
            elif r < 0.47:
                px[x, y] = (102, 102, 255)
    # ちいさい星
    for _ in range(3):
        x, y = random.randrange(2, w - 2), random.randrange(2, h - 2)
        for dx, dy in [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]:
            px[x + dx, y + dy] = (255, 255, 204)
    # つなぎ目がうっすら見える（シームレスになってない壁紙）
    for i in range(w):
        px[i, h - 1] = (0, 0, 136)
        px[w - 1, i] = (51, 51, 255)
    save_gif(img, "kabe.gif")


# ---------------------------------------------------------------- ロゴ
def banded_text(text, size, bands, outline, shadow, shadow_off=4, bg=None, pad=10):
    f = font(size)
    tmp = ImageDraw.Draw(Image.new("L", (1, 1)))
    l, t, r, b = tmp.textbbox((0, 0), text, font=f, stroke_width=outline[1])
    w, h = r - l + pad * 2 + shadow_off, b - t + pad * 2 + shadow_off
    key = (1, 2, 3)
    img = Image.new("RGB", (w, h), bg or key)
    d = jag(ImageDraw.Draw(img))
    ox, oy = pad - l, pad - t
    # 影
    d.text((ox + shadow_off, oy + shadow_off), text, font=f, fill=shadow,
           stroke_width=outline[1], stroke_fill=shadow)
    # 縁
    d.text((ox, oy), text, font=f, fill=outline[0], stroke_width=outline[1], stroke_fill=outline[0])
    # 中身（横じまグラデーション）
    mask = Image.new("1", (w, h), 0)
    md = jag(ImageDraw.Draw(mask))
    md.text((ox, oy), text, font=f, fill=1)
    fill = Image.new("RGB", (w, h))
    fd = ImageDraw.Draw(fill)
    top, bottom = oy + t, oy + b
    step = max(1, (bottom - top) // len(bands) + 1)
    for i, c in enumerate(bands):
        fd.rectangle([0, top + i * step, w, top + (i + 1) * step], fill=c)
    fd.rectangle([0, 0, w, top], fill=bands[0])
    fd.rectangle([0, top + len(bands) * step, w, h], fill=bands[-1])
    img.paste(fill, (0, 0), mask)
    return img, (None if bg else key)


def logos():
    img, _ = banded_text("ふわーりあーりあんの部屋", 60,
                         [(255, 255, 0), (255, 204, 0), (255, 153, 0), (255, 102, 0)],
                         ((255, 0, 0), 3), (0, 0, 255), 5, bg=(0, 0, 0))
    save_gif(img, "title.gif")

    img, _ = banded_text("Ｗｅｂ制作とマイコンカーを楽しく", 30,
                         [(0, 255, 0), (0, 204, 0), (0, 153, 0)],
                         ((255, 255, 255), 2), (102, 0, 102), 3, bg=(0, 0, 0))
    save_gif(img, "sub.gif")

    img = Image.new("RGB", (330, 16), (0, 0, 0))
    d = jag(ImageDraw.Draw(img))
    d.text((2, 1), "※当ホームページはリンクフリーです。ご自由にどうぞ", font=font(12), fill=(255, 255, 255))
    save_gif(img, "notice.gif")

    sections = [
        ("logo_nikki.gif", "★ふわーりの日記★", [(255, 153, 255), (255, 102, 204), (255, 0, 153)], (255, 255, 255)),
        ("logo_sakuhin.gif", "◆作品のご紹介◆", [(0, 255, 255), (0, 204, 255), (0, 153, 255)], (255, 255, 0)),
        ("logo_annai.gif", "■管理人のご案内■", [(255, 255, 153), (255, 255, 0), (255, 204, 0)], (255, 0, 0)),
        ("logo_yotei.gif", "２７年１月の更新予定はこちら", [(255, 255, 255), (204, 255, 204), (153, 255, 153)], (0, 128, 0)),
    ]
    for name, text, bands, outline in sections:
        img, key = banded_text(text, 34, bands, (outline, 2), (0, 0, 0), 3)
        save_gif(img, name, transparent=key)


# ---------------------------------------------------------------- ボタン
def bevel_button(text, w, h, base, light, dark, fg=(255, 255, 255), size=16):
    img = Image.new("RGB", (w, h), base)
    d = jag(ImageDraw.Draw(img))
    for i in range(3):
        d.line([(i, i), (w - 1 - i, i)], fill=light)
        d.line([(i, i), (i, h - 1 - i)], fill=light)
        d.line([(i, h - 1 - i), (w - 1 - i, h - 1 - i)], fill=dark)
        d.line([(w - 1 - i, i), (w - 1 - i, h - 1 - i)], fill=dark)
    f = font(size)
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    x, y = (w - (r - l)) // 2 - l, (h - (b - t)) // 2 - t
    d.text((x + 1, y + 1), text, font=f, fill=(0, 0, 0))
    d.text((x, y), text, font=f, fill=fg)
    return img


def buttons():
    specs = [
        ("btn_jiko.gif", "自己紹介", (255, 102, 0), (255, 204, 153), (153, 51, 0)),
        ("btn_nikki.gif", "日記", (255, 0, 153), (255, 153, 204), (128, 0, 64)),
        ("btn_sakuhin.gif", "作品集", (0, 153, 0), (153, 255, 153), (0, 64, 0)),
        ("btn_mycom.gif", "ﾏｲｺﾝｶｰ", (153, 0, 204), (204, 153, 255), (64, 0, 102)),
        ("btn_github.gif", "GitHub", (64, 64, 64), (192, 192, 192), (0, 0, 0)),
        ("btn_x.gif", "X(旧Twitter)", (0, 153, 204), (153, 221, 255), (0, 51, 102)),
    ]
    for name, text, base, light, dark in specs:
        save_gif(bevel_button(text, 105, 33, base, light, dark), name)
    save_gif(bevel_button("ＬＩＮＫ", 90, 34, (204, 204, 0), (255, 255, 153), (102, 102, 0), (0, 0, 128)), "btn_link.gif")
    save_gif(bevel_button("ふわーりの部屋", 158, 37, (255, 255, 0), (255, 255, 204), (153, 153, 0), (255, 0, 0), 18), "bnr_top.gif")


# ---------------------------------------------------------------- アニメGIF
def anim(name, frames_spec, w, h, size, duration=400):
    frames = []
    for bg, fg in frames_spec:
        img = Image.new("RGB", (w, h), bg)
        d = jag(ImageDraw.Draw(img))
        f = font(size)
        text = frames_spec_text[name]
        l, t, r, b = d.textbbox((0, 0), text, font=f)
        d.text(((w - (r - l)) // 2 - l, (h - (b - t)) // 2 - t), text, font=f, fill=fg)
        frames.append(img.convert("P", palette=Image.ADAPTIVE, colors=8))
    frames[0].save(OUT / name, save_all=True, append_images=frames[1:], duration=duration, loop=0)


frames_spec_text = {
    "anim_chumoku.gif": "注目の新作！！",
    "anim_new.gif": "NEW",
    "anim_youkoso.gif": "ようこそ",
}


def anims():
    anim("anim_chumoku.gif", [((255, 0, 0), (255, 255, 0)), ((255, 255, 0), (255, 0, 0))], 181, 37, 24)
    anim("anim_new.gif", [((255, 0, 0), (255, 255, 255)), ((0, 0, 255), (255, 255, 0))], 34, 15, 12, 300)
    # まるいやつ
    frames = []
    for i, (bg, fg) in enumerate([((255, 102, 0), (255, 255, 0)), ((255, 255, 0), (255, 0, 0)), ((0, 204, 0), (255, 255, 255))]):
        img = Image.new("RGB", (60, 60), (0, 0, 204))
        d = jag(ImageDraw.Draw(img))
        d.ellipse([2, 2, 57, 57], fill=bg, outline=(0, 0, 0), width=2)
        f = font(13)
        d.text((8, 22), "ようこそ", font=f, fill=fg)
        frames.append(img.convert("P", palette=Image.ADAPTIVE, colors=8))
    frames[0].save(OUT / "anim_youkoso.gif", save_all=True, append_images=frames[1:], duration=350, loop=0)


# ---------------------------------------------------------------- 作品写真（低画質JPEG）
def shots():
    specs = [
        ("works_portfolio.jpg", "ふわーりの部屋", (0, 0, 204), (255, 255, 0)),
        ("works_mycom.jpg", "ﾏｲｺﾝｶｰ 2026", (40, 40, 40), (0, 255, 0)),
        ("works_bot.jpg", "AIチャットbot", (240, 240, 240), (0, 0, 0)),
        ("works_cli.jpg", "$ npx fuwa-cli", (0, 0, 0), (0, 255, 0)),
    ]
    for name, title, bg, fg in specs:
        img = Image.new("RGB", (188, 113), (192, 192, 192))
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, 187, 14], fill=(0, 0, 128))
        d.text((4, 1), "ブラウザ", font=font(11), fill=(255, 255, 255))
        d.rectangle([3, 17, 184, 109], fill=bg)
        d.text((10, 30), title, font=font(18), fill=fg)
        for i in range(4):
            d.rectangle([10, 60 + i * 11, 10 + random.randint(60, 160), 65 + i * 11], fill=fg)
        img.save(OUT / name, quality=12)  # わざと汚く


# ---------------------------------------------------------------- ピカピカ追加分
NIJI = [(255, 0, 0), (255, 153, 0), (255, 255, 0), (0, 255, 0), (0, 255, 255), (0, 0, 255), (204, 0, 255)]


def save_anim(frames, name, duration, transparent_key=None):
    ps = []
    for f in frames:
        p = f.convert("P", palette=Image.ADAPTIVE, colors=32)
        ps.append(p)
    kw = {}
    if transparent_key is not None:
        # 透過色を各フレームのパレットで探す（最初のフレーム基準）
        pal = ps[0].getpalette()
        for i in range(len(pal) // 3):
            if tuple(pal[i * 3:i * 3 + 3]) == transparent_key:
                kw["transparency"] = i
                break
    ps[0].save(OUT / name, save_all=True, append_images=ps[1:], duration=duration, loop=0, disposal=2, **kw)


def wallpaper_niji():
    """虹色の横じま壁紙。わざとグラデーションにせずベタ塗りの帯＋境目にディザ"""
    band = 18
    w, h = 16, band * len(NIJI)
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        i = y // band
        c = NIJI[i]
        nxt = NIJI[(i + 1) % len(NIJI)]
        for x in range(w):
            # 帯の下3pxだけ市松ディザで次の色と混ぜる
            if y % band >= band - 3 and (x + y) % 2 == 0:
                px[x, y] = nxt
            else:
                px[x, y] = c
    # つなぎ目
    for y in range(h):
        px[w - 1, y] = tuple(min(255, v + 60) for v in px[w - 1, y])
    save_gif(img, "kabe_niji.gif")


def title_anim():
    """タイトルロゴの色がぐるぐる変わる"""
    frames = []
    cycle = [(255, 255, 0), (255, 153, 0), (255, 0, 255), (0, 255, 255), (0, 255, 0)]
    for k in range(len(cycle)):
        bands = [cycle[(k + j) % len(cycle)] for j in range(4)]
        img, _ = banded_text("ふわーりあーりあんの部屋", 60, bands, ((255, 0, 0), 3), (0, 0, 255), 5, bg=(0, 0, 0))
        frames.append(img)
    save_anim(frames, "title.gif", 220)


def kirakira():
    """4方向にのびるキラキラ（透過）"""
    key = (1, 2, 3)
    frames = []
    sizes = [2, 6, 10, 6, 2, 0]
    for i, r in enumerate(sizes):
        img = Image.new("RGB", (24, 24), key)
        d = ImageDraw.Draw(img)
        c = [(255, 255, 255), (255, 255, 0), (255, 255, 255), (0, 255, 255), (255, 255, 255), key][i]
        if r:
            d.line([(12 - r, 12), (12 + r, 12)], fill=c)
            d.line([(12, 12 - r), (12, 12 + r)], fill=c)
            if r > 4:
                d.line([(9, 9), (15, 15)], fill=c)
                d.line([(9, 15), (15, 9)], fill=c)
            d.point((12, 12), fill=(255, 255, 255))
        frames.append(img)
    save_anim(frames, "kira.gif", 120, transparent_key=key)
    # タイミングずらし版
    save_anim(frames[3:] + frames[:3], "kira2.gif", 150, transparent_key=key)


def line_niji():
    """虹色のライン素材（流れる）"""
    w, h = 600, 8
    frames = []
    for k in range(7):
        img = Image.new("RGB", (w, h))
        d = ImageDraw.Draw(img)
        seg = 20
        for x in range(0, w + seg, seg):
            c = NIJI[((x // seg) + k) % len(NIJI)]
            d.rectangle([x, 0, x + seg - 1, h - 1], fill=c)
        d.line([(0, 0), (w, 0)], fill=(255, 255, 255))
        frames.append(img)
    save_anim(frames, "line_niji.gif", 90)


def digits():
    """カウンター用の数字（緑のデジタル数字っぽく）"""
    for n in range(10):
        img = Image.new("RGB", (15, 22), (0, 0, 0))
        d = jag(ImageDraw.Draw(img))
        d.rectangle([0, 0, 14, 21], outline=(80, 80, 80))
        d.text((3, 1), str(n), font=font(18), fill=(0, 255, 0))
        save_gif(img, f"d{n}.gif")


def small_icons():
    # UP!
    frames = []
    for bg, fg in [((0, 204, 0), (255, 255, 255)), ((255, 255, 0), (255, 0, 0))]:
        img = Image.new("RGB", (28, 15), bg)
        d = jag(ImageDraw.Draw(img))
        d.text((3, 1), "UP!", font=font(12), fill=fg)
        frames.append(img)
    save_anim(frames, "up.gif", 350)
    # ▶ の点滅矢印
    key = (1, 2, 3)
    frames = []
    for c in [(255, 0, 0), (255, 255, 0), key]:
        img = Image.new("RGB", (14, 14), key)
        d = ImageDraw.Draw(img)
        d.polygon([(2, 1), (12, 7), (2, 13)], fill=c)
        frames.append(img)
    save_anim(frames, "yaji.gif", 250, transparent_key=key)
    # キリ番おめでとう
    frames = []
    for bg, fg in [((255, 0, 255), (255, 255, 0)), ((255, 255, 0), (255, 0, 255)), ((0, 255, 255), (255, 0, 0))]:
        img = Image.new("RGB", (220, 30), bg)
        d = jag(ImageDraw.Draw(img))
        d.text((8, 4), "キリ番おめでとう！！", font=font(20), fill=fg)
        frames.append(img)
    save_anim(frames, "kiriban.gif", 200)


def junbi():
    """「只今準備中です」の点滅GIF"""
    frames = []
    for bg, fg in [((0, 0, 0), (255, 255, 0)), ((255, 255, 0), (255, 0, 0))]:
        img = Image.new("RGB", (260, 40), bg)
        d = jag(ImageDraw.Draw(img))
        d.rectangle([0, 0, 259, 39], outline=fg, width=2)
        d.text((14, 7), "只今準備中です…", font=font(24), fill=fg)
        frames.append(img)
    save_anim(frames, "junbi.gif", 600)


if __name__ == "__main__":
    wallpaper()
    wallpaper_niji()
    logos()
    buttons()
    anims()
    title_anim()
    kirakira()
    line_niji()
    digits()
    small_icons()
    junbi()
    print("done:", sorted(p.name for p in OUT.iterdir()))
