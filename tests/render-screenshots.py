#!/usr/bin/env python3
# 用办公工具箱插件真实渲染出的 panel.json，按 Obsidian 暗色主题复刻界面并出图
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(os.path.dirname(ROOT), "截图")
ICON_DIR = "/tmp/lucide"
DATA = json.load(open(os.path.join(ROOT, "tests/.tmp/panel.json"), encoding="utf-8"))

# ---------- 主题色 ----------
BG0 = "#1e1e1e"   # 主背景
BG1 = "#262626"   # 侧栏 / 面板
BG2 = "#161616"   # 标题栏
BORDER = "#3a3a3a"
HOVER = "#2f2f2f"
TEXT = "#dadada"
MUTED = "#9a9a9a"
FAINT = "#6b6b6b"
ACCENT = "#7f6df2"
GREEN = "#4caf50"

FONT_DIR = "/usr/share/fonts/opentype/noto"
REG = os.path.join(FONT_DIR, "NotoSansCJK-Regular.ttc")
MED = os.path.join(FONT_DIR, "NotoSansCJK-Medium.ttc")
BLD = os.path.join(FONT_DIR, "NotoSansCJK-Bold.ttc")
_fc = {}


def font(size, weight="regular"):
    key = (size, weight)
    if key not in _fc:
        path = {"regular": REG, "medium": MED, "bold": BLD}[weight]
        for idx in (2, 0):
            try:
                _fc[key] = ImageFont.truetype(path, size, index=idx)
                break
            except Exception:
                continue
        else:
            _fc[key] = ImageFont.load_default()
    return _fc[key]


_icon_cache = {}


def icon(name, size, color=TEXT):
    key = (name, size, color)
    if key in _icon_cache:
        return _icon_cache[key]
    src = os.path.join(ICON_DIR, f"{name}.png")
    if not os.path.exists(src):
        return None
    im = Image.open(src).convert("RGBA").resize((size, size), Image.LANCZOS)
    mask = im.split()[-1]
    solid = Image.new("RGBA", (size, size), color)
    solid.putalpha(mask)
    _icon_cache[key] = solid
    return solid


def paste_icon(base, name, xy, size, color=TEXT):
    ic = icon(name, size, color)
    if ic:
        base.paste(ic, xy, ic)


def rrect(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def text(d, xy, s, f, fill=TEXT, anchor="la"):
    d.text(xy, s, font=f, fill=fill, anchor=anchor)


def ellipsize(d, s, f, maxw):
    if d.textlength(s, font=f) <= maxw:
        return s
    while s and d.textlength(s + "…", font=f) > maxw:
        s = s[:-1]
    return s + "…"


def upto(d, s, f, maxw):
    lines, cur = [], ""
    for ch in s:
        if d.textlength(cur + ch, font=f) > maxw:
            lines.append(cur)
            cur = ch
        else:
            cur += ch
    if cur:
        lines.append(cur)
    return lines


W, H = 1680, 1080
TITLE_H = 36
SIDE_RIBBON = 46
TREE_W = 260
PANEL_W = 384
EDIT_X = SIDE_RIBBON + TREE_W
EDIT_W = W - PANEL_W - EDIT_X
PANEL_X = W - PANEL_W


def draw_chrome(img, sel=None, tab="项目计划.md"):
    d = ImageDraw.Draw(img)
    # 标题栏
    d.rectangle([0, 0, W, TITLE_H], fill=BG2)
    for i, c in enumerate(["#ff5f57", "#febc2e", "#28c840"]):
        d.ellipse([16 + i * 20, 12, 28 + i * 20, 24], fill=c)
    text(d, (W // 2, 18), "我的笔记库 — Obsidian", font(12), MUTED, anchor="mm")

    # ribbon
    d.rectangle([0, TITLE_H, SIDE_RIBBON, H], fill=BG0)
    d.line([SIDE_RIBBON, TITLE_H, SIDE_RIBBON, H], fill=BORDER)
    ribbon = [("folder", False), ("search", False), ("star", False), ("files", False), ("briefcase", True), ("settings", False)]
    y = TITLE_H + 14
    for name, active in ribbon:
        box = [9, y, 9 + 28, y + 28]
        if active:
            rrect(d, box, 7, fill="#3b3358")
            paste_icon(img, name, (15, y + 6), 16, "#b3a6ff")
        else:
            paste_icon(img, name, (15, y + 6), 16, MUTED)
        y += 34
    # 顶部 tab 栏
    d.rectangle([EDIT_X, TITLE_H, W - PANEL_W, TITLE_H + 40], fill="#1c1c1c")
    d.line([EDIT_X, TITLE_H + 40, W - PANEL_W, TITLE_H + 40], fill=BORDER)
    rrect(d, [EDIT_X + 10, TITLE_H + 6, EDIT_X + 190, TITLE_H + 34], 6, fill=HOVER)
    paste_icon(img, "file-text", (EDIT_X + 20, TITLE_H + 12), 14, MUTED)
    text(d, (EDIT_X + 40, TITLE_H + 20), tab, font(12), TEXT, anchor="lm")
    d.line([PANEL_X, TITLE_H, PANEL_X, H], fill=BORDER)

    # 文件树
    d.rectangle([SIDE_RIBBON, TITLE_H, EDIT_X, H], fill=BG1)
    d.line([EDIT_X, TITLE_H, EDIT_X, H], fill=BORDER)
    text(d, (SIDE_RIBBON + 16, TITLE_H + 22), "我的笔记库", font(13, "bold"), TEXT, anchor="lm")
    paste_icon(img, "chevron-down", (EDIT_X - 28, TITLE_H + 15), 14, FAINT)

    tree = [
        (0, "folder", "日记", False),
        (0, "folder", "会议", False),
        (0, "folder", "项目", False),
        (1, "file-text", "项目计划.md", True),
        (1, "file-text", "需求拆解.md", False),
        (0, "folder", "画布", False),
        (1, "file", "产品架构.canvas", True),
        (0, "folder", "模板", False),
        (0, "folder", "网页嵌入", False),
        (0, "folder", "代码", False),
        (0, "file-text", "README.md", False),
    ]
    ty = TITLE_H + 46
    for lvl, ic, name, is_file in tree:
        row = [SIDE_RIBBON + 8, ty, EDIT_X - 8, ty + 26]
        if sel and name == sel:
            rrect(d, row, 6, fill="#3b3358" if is_file else HOVER)
        x = SIDE_RIBBON + 16 + lvl * 18
        paste_icon(img, ic, (x, ty + 6), 14, MUTED if not (sel and name == sel) else "#b3a6ff")
        text(d, (x + 22, ty + 13), name, font(12), TEXT if is_file else MUTED, anchor="lm")
        ty += 26

    # 编辑器正文
    ex = EDIT_X + 44
    ey = TITLE_H + 40 + 40
    text(d, (ex, ey), "项目计划", font(24, "bold"), TEXT, anchor="la")
    ey += 40
    text(d, (ex, ey), "2026-12-08   ·   项目   ·   #项目", font(12), MUTED, anchor="la")
    ey += 24
    d.line([ex, ey, EDIT_X + EDIT_W - 44, ey], fill=BORDER)
    ey += 22

    body = [
        ("h", "本周目标"),
        ("p", "把「模板、嵌入、代码」三件事收进一个面板，不再每次翻命令面板。"),
        ("h", "任务"),
        ("li", "01", ".md 文件右键出现「办公工具箱」入口"),
        ("li", "02", ".canvas 文件右键 → 转成大纲笔记"),
        ("li", "03", "左侧 ribbon 常驻按钮，点一下开面板"),
        ("h", "备注"),
        ("p", "三个插件共用一套模板与补全逻辑，配置都写在 data.json 里。"),
    ]
    for row in body:
        kind = row[0]
        s = row[1] if len(row) == 2 else row[1:]
        if kind == "h":
            text(d, (ex, ey), s, font(14, "bold"), TEXT, anchor="la")
            ey += 28
        elif kind == "li":
            num, label = s
            rrect(d, [ex, ey + 2, ex + 22, ey + 20], 4, fill="#2b2b2b")
            text(d, (ex + 11, ey + 11), num, font(10), MUTED, anchor="mm")
            text(d, (ex + 32, ey + 11), label, font(13), TEXT, anchor="lm")
            ey += 28
        else:
            for line in upto(d, s, font(13), EDIT_W - 100):
                text(d, (ex, ey), line, font(13), "#b8b8b8", anchor="la")
                ey += 22
            ey += 6

    # 面板背板
    d.rectangle([PANEL_X, TITLE_H, W, H], fill=BG1)


def draw_canvas_view(img):
    d = ImageDraw.Draw(img)
    x0, y0 = EDIT_X, TITLE_H + 40
    x1, y1 = W - PANEL_W, H
    d.rectangle([x0, y0, x1, y1], fill=BG0)
    # 点阵
    for gx in range(x0 + 12, x1, 24):
        for gy in range(y0 + 12, y1, 24):
            d.point((gx, gy), fill="#2a2a2a")
    nodes = [
        (x0 + 60, y0 + 420, 220, 84, "想法：把模板、嵌入、\n代码收进一个面板", "#b3a6ff"),
        (x0 + 430, y0 + 180, 250, 80, "三个子插件：\n固定模板 / 代码辅助 / 网页嵌入", "#dadada"),
        (x0 + 430, y0 + 420, 250, 80, "第四层：办公工具箱\n面板 + 右键入口", "#7ee0a8"),
    ]
    # 连线
    d.line([x0 + 280, y0 + 462, x0 + 430, y0 + 220], fill="#8a8a8a", width=2)
    d.line([x0 + 280, y0 + 462, x0 + 430, y0 + 460], fill="#8a8a8a", width=2)
    for nx, ny, nw, nh, label, color in nodes:
        rrect(d, [nx, ny, nx + nw, ny + nh], 8, fill="#2b2b2b", outline="#454545")
        text(d, (nx + 14, ny + 14), label.split("\n")[0], font(12, "medium"), color, anchor="la")
        if "\n" in label:
            text(d, (nx + 14, ny + 34), label.split("\n")[1], font(12), "#c8c8c8", anchor="la")
    # 左下角工具条
    for i, name in enumerate(["plus", "search", "settings"]):
        rrect(d, [x0 + 16, y1 - 130 + i * 36, x0 + 52, y1 - 94 + i * 36], 7, fill="#2b2b2b", outline="#454545")
        paste_icon(img, "briefcase" if name == "plus" else name, (x0 + 24, y1 - 122 + i * 36), 14, MUTED)


def draw_panel(img):
    d = ImageDraw.Draw(img)
    pad = 14
    x0 = PANEL_X + pad
    w = PANEL_W - pad * 2
    y = TITLE_H + 14

    # 头部
    rrect(d, [x0, y, x0 + 26, y + 26], 7, fill=HOVER)
    paste_icon(img, "briefcase", (x0 + 6, y + 6), 14, "#b3a6ff")
    text(d, (x0 + 36, y + 5), DATA["head"]["title"], font(16, "bold"), TEXT, anchor="la")
    y += 26 + 3
    text(d, (x0, y), DATA["head"]["sub"], font(11), MUTED, anchor="la")
    y += 15 + 14

    # 搜索框
    rrect(d, [x0, y, x0 + w, y + 32], 7, fill=BG0, outline=BORDER)
    paste_icon(img, "search", (x0 + 10, y + 9), 14, FAINT)
    text(d, (x0 + 32, y + 16), DATA["search"], font(12), FAINT, anchor="lm")
    y += 32 + 14

    for sec in DATA["sections"]:
        text(d, (x0, y), sec["title"].upper(), font(11, "bold"), MUTED, anchor="la")
        y += 14 + 3
        if sec.get("desc"):
            text(d, (x0, y), sec["desc"], font(11), FAINT, anchor="la")
            y += 16
        y += 8

        if sec.get("kind") == "grid":
            cw = (w - 8) // 2
            ch = 51
            icons = {"📔": "calendar", "🗒️": "clipboard-list", "🎯": "target", "📚": "book-open", "⌨️": "code",
                     "🧠": "graduation-cap", "🔧": "wrench", "📊": "chart-column", "💡": "lightbulb", "✂️": "scissors"}
            for i, it in enumerate(sec["items"]):
                col, row = i % 2, i // 2
                cx = x0 + col * (cw + 8)
                cy = y + row * (ch + 8)
                rrect(d, [cx, cy, cx + cw, cy + ch], 8, fill=BG0, outline=BORDER)
                ic = icons.get(it["icon"], "file-text")
                paste_icon(img, ic, (cx + 10, cy + 10), 16, "#b3a6ff" if i < 2 else TEXT)
                tx = cx + 34
                text(d, (tx, cy + 9), ellipsize(d, it["title"], font(13), cw - 44), font(13, "medium"), TEXT, anchor="la")
                text(d, (tx, cy + 28), ellipsize(d, it["sub"], font(11), cw - 44), font(11), MUTED, anchor="la")
            y += ((len(sec["items"]) + 1) // 2) * (ch + 8) - 8

        elif sec.get("kind") == "embed":
            rrect(d, [x0, y, x0 + w - 96, y + 34], 7, fill=BG0, outline=BORDER)
            text(d, (x0 + 10, y + 17), sec["placeholder"], font(12), FAINT, anchor="lm")
            rrect(d, [x0 + w - 88, y, x0 + w, y + 34], 7, fill=ACCENT)
            text(d, (x0 + w - 44, y + 17), sec["button"], font(13, "bold"), "#ffffff", anchor="mm")
            y += 34 + 8
            # chips
            cx = x0
            for c in sec.get("chips", []):
                tw = d.textlength(c, font=font(12)) + 20
                rrect(d, [cx, y, cx + tw, y + 24], 12, fill=BG0, outline=BORDER)
                text(d, (cx + 10, y + 12), c, font(12), MUTED, anchor="lm")
                cx += tw + 6
            y += 24

        elif sec.get("kind") == "list":
            for it in sec["items"]:
                rrect(d, [x0, y, x0 + w, y + 40], 7, fill=BG0, outline=BORDER)
                text(d, (x0 + 10, y + 7), it["title"], font(13), TEXT, anchor="la")
                text(d, (x0 + 10, y + 23), ellipsize(d, it["sub"], font(11), w - 20), font(11), MUTED, anchor="la")
                y += 40 + 6
            y -= 6

        else:  # chips only
            cx = x0
            for c in sec.get("chips", []):
                tw = d.textlength(c, font=font(12)) + 20
                if cx + tw > x0 + w:
                    cx = x0
                    y += 24 + 6
                rrect(d, [cx, y, cx + tw, y + 24], 12, fill=BG0, outline=BORDER)
                text(d, (cx + 10, y + 12), c, font(12), MUTED, anchor="lm")
                cx += tw + 6
            y += 24

        y += 14

    # footer
    d.line([x0, y, x0 + w, y], fill=BORDER)
    y += 10
    cx = x0
    for f in DATA["foot"]:
        text(d, (cx, y), f["text"], font(11), GREEN if f["on"] else FAINT, anchor="la")
        cx += d.textlength(f["text"], font=font(11)) + 14


def draw_menu(img, items, x, y, cursor_note):
    d = ImageDraw.Draw(img)
    mw, ih, seph, pad = 352, 30, 8, 6
    total = pad * 2 + sum(seph if i.get("separator") else ih for i in items)
    # 阴影
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ds = ImageDraw.Draw(shadow)
    for i, alpha in enumerate([60, 45, 30]):
        off = 3 + i
        ds.rounded_rectangle([x - off, y - off + 2, x + mw + off, y + total + off + 2], radius=10, fill=(0, 0, 0, alpha))
    base = Image.alpha_composite(img.convert("RGBA"), shadow).convert("RGB")
    img.paste(base, (0, 0))
    rrect(d, [x, y, x + mw, y + total], 8, fill="#2b2b2b", outline="#4a4a4a")
    icons = {"briefcase": "briefcase", "calendar-plus": "calendar-plus", "file-plus": "file-plus",
             "scissors": "scissors", "sparkles": "sparkles", "list-tree": "list-tree",
             "folder-kanban": "folder-kanban", "eraser": "eraser"}
    cy = y + pad
    for it in items:
        if it.get("separator"):
            d.line([x + 10, cy + seph // 2, x + mw - 10, cy + seph // 2], fill="#3f3f3f")
            cy += seph
            continue
        paste_icon(img, icons.get(it.get("icon"), "file-text"), (x + 14, cy + 7), 14, "#b3a6ff")
        text(d, (x + 38, cy + ih // 2), it["title"], font(12), TEXT, anchor="lm")
        cy += ih
    if cursor_note:
        text(d, (x + mw - 2, y + total + 8), cursor_note, font(10), "#7a7a7a", anchor="ra")


def build(sel, tab, menu=None, name="shot.png", note="", canvas_view=False):
    img = Image.new("RGB", (W, H), BG0)
    draw_chrome(img, sel=sel, tab=tab)
    if canvas_view:
        draw_canvas_view(img)
    draw_panel(img)
    if menu:
        row_y = None
        tree_y = TITLE_H + 46
        for lvl, ic, nm, is_file in [
            (0, "folder", "日记", False), (0, "folder", "会议", False), (0, "folder", "项目", False),
            (1, "file-text", "项目计划.md", True), (1, "file-text", "需求拆解.md", False),
            (0, "folder", "画布", False), (1, "file", "产品架构.canvas", True),
            (0, "folder", "模板", False), (0, "folder", "网页嵌入", False), (0, "folder", "代码", False),
            (0, "file-text", "README.md", False),
        ]:
            if nm == sel:
                row_y = tree_y
            tree_y += 26
        draw_menu(img, menu, EDIT_X + 10, row_y - 6, "")
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    img.save(path, "PNG")
    print("saved", path)


if __name__ == "__main__":
    build(None, "项目计划.md", None, "01-面板总览.png")
    build("项目计划.md", "项目计划.md", DATA["mdMenu"], "02-md文件右键菜单.png", "右键 .md 文件")
    build("产品架构.canvas", "产品架构.canvas", DATA["canvasMenu"], "03-canvas文件右键菜单.png", canvas_view=True)
