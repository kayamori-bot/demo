# -*- coding: utf-8 -*-
"""生涯发展展示 PPT（成长叙事型 · 精简 9 页）—— 韦旖旎"""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn

# ---------------- 配色 ----------------
NAVY   = RGBColor(0x0B, 0x2B, 0x4A)
NAVY2  = RGBColor(0x12, 0x3A, 0x63)
BLUE   = RGBColor(0x1E, 0x6F, 0xB8)
CYAN   = RGBColor(0x18, 0xA9, 0xC6)
TEAL   = RGBColor(0x2E, 0xC4, 0xB6)
GOLD   = RGBColor(0xEF, 0xA2, 0x3C)
BG     = RGBColor(0xF4, 0xF7, 0xFB)
CARD   = RGBColor(0xFF, 0xFF, 0xFF)
INK    = RGBColor(0x1B, 0x2B, 0x3C)
MUTED  = RGBColor(0x5A, 0x6B, 0x7A)
LINEC  = RGBColor(0xD9, 0xE2, 0xEC)
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
NAVYBG = RGBColor(0x08, 0x20, 0x38)
SOFT   = RGBColor(0xBF, 0xD3, 0xE8)

FONT = "微软雅黑"
TOTAL = 9
CHAPTERS = 7

# ---------------- 工具 ----------------
def set_font(run, size=None, bold=None, color=None, italic=None, name=FONT):
    f = run.font
    f.name = name
    if size is not None: f.size = Pt(size)
    if bold is not None: f.bold = bold
    if italic is not None: f.italic = italic
    if color is not None: f.color.rgb = color
    rPr = run._r.get_or_add_rPr()
    latin = rPr.find(qn('a:latin'))
    ea = rPr.find(qn('a:ea'))
    if ea is None:
        ea = rPr.makeelement(qn('a:ea'), {'typeface': name})
        if latin is not None: latin.addnext(ea)
        else: rPr.append(ea)
    else:
        ea.set('typeface', name)
    cs = rPr.find(qn('a:cs'))
    if cs is None:
        cs = rPr.makeelement(qn('a:cs'), {'typeface': name})
        rPr.append(cs)
    else:
        cs.set('typeface', name)


def add_rect(slide, x, y, w, h, fill=None, line=None, line_w=None, shape=MSO_SHAPE.RECTANGLE, shadow=False, radius=None):
    sp = slide.shapes.add_shape(shape, x, y, w, h)
    if radius is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        try: sp.adjustments[0] = radius
        except Exception: pass
    if fill is None: sp.fill.background()
    else:
        sp.fill.solid(); sp.fill.fore_color.rgb = fill
    if line is None: sp.line.fill.background()
    else:
        sp.line.color.rgb = line; sp.line.width = Pt(line_w if line_w else 0.75)
    sp.shadow.inherit = shadow
    return sp


def add_text(slide, x, y, w, h, runs, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP,
             space_after=0, space_before=0, line_spacing=1.0, wrap=True):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.vertical_anchor = anchor
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    for i, para in enumerate(runs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(space_after)
        p.space_before = Pt(space_before)
        if line_spacing: p.line_spacing = line_spacing
        for text, style in para:
            r = p.add_run(); r.text = text
            set_font(r, **style)
    return tb


def P(text, size=14, color=INK, bold=False, italic=False):
    return (text, dict(size=size, color=color, bold=bold, italic=italic))


def card(slide, x, y, w, h, fill=CARD, line=LINEC, radius=0.05, line_w=1.0):
    return add_rect(slide, x, y, w, h, fill=fill, line=line, line_w=line_w,
                    shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=radius)


def chip(slide, x, y, text, fill=NAVY, txt_color=WHITE, size=11, w=None, h=0.36):
    w = w if w else Inches(0.22 + 0.16 * len(text))
    c = add_rect(slide, x, y, w, h, fill=fill, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    tf = c.text_frame; tf.word_wrap = False
    tf.margin_left = Inches(0.05); tf.margin_right = Inches(0.05)
    tf.margin_top = 0; tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = text
    set_font(r, size=size, color=txt_color, bold=True)
    return c


def new_slide(prs, bg=BG):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    add_rect(s, 0, 0, prs.slide_width, prs.slide_height, fill=bg)
    return s


def hex(slide, x, y, d, color, lw=1.3):
    add_rect(slide, Inches(x), Inches(y), Inches(d), Inches(d), fill=None,
             line=color, line_w=lw, shape=MSO_SHAPE.HEXAGON)


# ---------------- 章节页构件 ----------------
def chapter_header(slide, num, title, page):
    # 章节点号圆圈
    d = Inches(0.86)
    c = add_rect(slide, Inches(0.55), Inches(0.5), d, d, fill=TEAL, shape=MSO_SHAPE.OVAL)
    tf = c.text_frame; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = f"{num:02d}"
    set_font(r, size=22, color=WHITE, bold=True)
    # 章名 + 标题
    add_text(slide, Inches(1.65), Inches(0.48), Inches(9.5), Inches(0.32),
             [[P(f"第 {num} 章 · 成长叙事", 11.5, TEAL, bold=True)]])
    add_text(slide, Inches(1.65), Inches(0.78), Inches(10.8), Inches(0.6),
             [[P(title, 23, NAVY, bold=True)]])
    # 右上章节进度
    add_text(slide, Inches(11.3), Inches(0.62), Inches(1.5), Inches(0.4),
             [[P(f"{page} / {TOTAL}", 10, MUTED)]], align=PP_ALIGN.RIGHT)
    add_rect(slide, Inches(0.55), Inches(1.55), Inches(12.23), Inches(0.03), fill=LINEC)
    # 底部进度条（7 章）
    draw_progress(slide, num)


def draw_progress(slide, cur):
    bx = Inches(0.55); by = Inches(7.06)
    bw = Inches(12.23)
    add_rect(slide, bx, by, bw, Inches(0.04), fill=LINEC)
    step = bw / (CHAPTERS - 1) if CHAPTERS > 1 else bw
    for i in range(CHAPTERS):
        cx = bx + int(step * i)
        col = TEAL if (i + 1) <= cur else LINEC
        sz = Inches(0.16) if (i + 1) <= cur else Inches(0.11)
        add_rect(slide, cx - int(sz / 2), by - int(sz / 2) + Inches(0.02), sz, sz, fill=col, shape=MSO_SHAPE.OVAL)


def quote_block(slide, text, y=1.85):
    add_rect(slide, Inches(0.8), Inches(y), Inches(0.12), Inches(0.95), fill=GOLD)
    add_text(slide, Inches(1.15), Inches(y), Inches(11.5), Inches(1.0),
             [[P(text, 19, NAVY, bold=False)]], line_spacing=1.15)


# ---------------- 初始化 ----------------
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# ================= 1 封面 =================
s = new_slide(prs, bg=NAVYBG)
add_rect(s, 0, 0, prs.slide_width, Inches(4.0), fill=NAVY)
hex(s, 10.5, -0.7, 2.6, NAVY2, 1.5)
hex(s, 12.1, 2.7, 1.3, NAVY2, 1.2)
hex(s, -0.8, 5.2, 2.2, NAVY2, 1.3)
hex(s, 12.15, 4.0, 0.95, TEAL, 1.2)
hex(s, 1.1, -1.0, 1.2, CYAN, 1.0)
chip(s, Inches(0.75), Inches(0.8), "生涯发展展示 · 成长叙事", fill=TEAL, txt_color=WHITE, size=12)
add_text(s, Inches(0.75), Inches(1.95), Inches(11.8), Inches(1.6),
         [[P("成材", 72, WHITE, bold=True)]])
add_rect(s, Inches(0.82), Inches(3.6), Inches(1.5), Inches(0.07), fill=GOLD)
add_text(s, Inches(0.75), Inches(3.85), Inches(11.8), Inches(0.7),
         [[P("韦旖旎的生涯发展故事", 26, TEAL, bold=True)]])
add_text(s, Inches(0.75), Inches(4.7), Inches(11.8), Inches(0.6),
         [[P("从一颗好奇心，到新材料研发工程师 —— 一段仍在书写中的成长", 15, SOFT)]])
add_rect(s, Inches(0.75), Inches(5.9), Inches(11.8), Inches(0.02), fill=NAVY2)
add_text(s, Inches(0.75), Inches(6.1), Inches(11.8), Inches(0.5),
         [[P("汇报人：韦旖旎", 15, WHITE, bold=True),
           P("     深圳职业技术大学 · 新材料与应用技术 · 2026 级本科", 13, SOFT)]])

# ================= 2 第一章 初心萌芽 =================
s = new_slide(prs)
chapter_header(s, 1, "一颗好奇心，被石墨烯点亮", 2)
quote_block(s, "高中化学课上，我第一次遇见石墨烯 —— 它薄如原子，却强过钢铁百倍。")
c1 = card(s, Inches(0.75), Inches(3.1), Inches(5.95), Inches(3.6))
add_rect(s, Inches(0.75), Inches(3.1), Inches(5.95), Inches(0.7), fill=BLUE)
add_text(s, Inches(1.05), Inches(3.24), Inches(5.4), Inches(0.4),
         [[P("那一刻的震撼", 15, WHITE, bold=True)]])
story1 = [
    "原来一种材料的微观结构，竟能决定它如此悬殊的性能。",
    "我开始意识到：材料，是改变世界最底层的力量之一。",
    "一颗“亲手设计新材料”的种子，就这样悄悄埋下。",
]
ty = 4.05
for t in story1:
    add_rect(s, Inches(1.05), Inches(ty + 0.09), Inches(0.1), Inches(0.1), fill=CYAN)
    add_text(s, Inches(1.28), Inches(ty), Inches(5.2), Inches(0.6),
             [[P(t, 12.5, INK)]], line_spacing=1.12)
    ty += 0.78
c2 = card(s, Inches(6.95), Inches(3.1), Inches(5.63), Inches(3.6))
add_rect(s, Inches(6.95), Inches(3.1), Inches(5.63), Inches(0.7), fill=TEAL)
add_text(s, Inches(7.25), Inches(3.24), Inches(5.0), Inches(0.4),
         [[P("好奇心带来的方向", 15, WHITE, bold=True)]])
add_text(s, Inches(7.25), Inches(4.0), Inches(5.05), Inches(2.4),
         [[P("从“它为什么这么强”开始，到“我能设计出更强的新材料吗”结束。\n\n这份对“性能从何而来”的追问，成为我职业选择最初的线索。", 12.5, INK)]],
         line_spacing=1.3)

# ================= 3 第二章 亲历材料 =================
s = new_slide(prs)
chapter_header(s, 2, "一次实验，尝到解题之外的成就感", 3)
quote_block(s, "亲手让光电转化率提升 3%，我明白了“解出答案”与“解决真问题”的区别。")
# 项目经历大卡
card(s, Inches(0.75), Inches(3.05), Inches(7.5), Inches(3.65))
add_rect(s, Inches(0.75), Inches(3.05), Inches(7.5), Inches(0.7), fill=NAVY)
add_text(s, Inches(1.05), Inches(3.19), Inches(7.0), Inches(0.4),
         [[P("大学初体验 · 钙钛矿太阳能电池项目", 15, WHITE, bold=True)]])
add_text(s, Inches(1.05), Inches(4.0), Inches(7.0), Inches(2.5),
         [[P("跟随导师参与钙钛矿太阳能电池课题，亲手优化薄膜结晶工艺。\n\n当数据面板上光电转化率提升 3% 时，我第一次真切感受到：\n用微观结构的设计，去解决真实的能源痛点。", 13.5, INK)]],
         line_spacing=1.35)
# 右侧感悟
card(s, Inches(8.45), Inches(3.05), Inches(4.13), Inches(3.65), fill=RGBColor(0xEA, 0xF6, 0xF5), line=LINEC)
add_text(s, Inches(8.75), Inches(3.4), Inches(3.6), Inches(0.6),
         [[P("我的领悟", 15, TEAL, bold=True)]])
add_text(s, Inches(8.75), Inches(4.05), Inches(3.55), Inches(2.3),
         [[P("实验室里的每一次微调，都可能带来性能的跃升。\n\n这种“不确定性 + 突破”的节奏，让我着迷。", 12.5, INK)]],
         line_spacing=1.3)

# ================= 4 第三章 现在的我 =================
s = new_slide(prs)
chapter_header(s, 3, "我是谁：一个慢热的实干派", 4)
quote_block(s, "我不追求站在聚光灯下，只想把物资清点、排班、记录做到零差错。")
ident = [("身份坐标", ["深圳职业技术大学 · 新材料与应用技术", "2026 级本科一年级", "校志联秘书组小组长 · 青柠零碳协会骨干"]),
         ("已长出的能力", ["统筹执行：志愿服务全流程幕后统筹", "数字化：Python + 前端 + AI 工具", "严谨抗压：化学实训养成的规范意识"]),
         ("资质与规划", ["鸿蒙应用开发者基础认证", "材料工程师（规划中）", "ISO/IEC 17025 内审员（规划中）"])]
xs = [0.75, 4.9, 9.05]
ws = [3.9, 3.9, 3.53]
for i, (t, items) in enumerate(ident):
    x = Inches(xs[i]); w = Inches(ws[i])
    card(s, x, Inches(3.05), w, Inches(3.6))
    add_rect(s, x, Inches(3.05), w, Inches(0.72), fill=[BLUE, TEAL, GOLD][i])
    add_text(s, x + Inches(0.28), Inches(3.19), w - Inches(0.5), Inches(0.4),
             [[P(t, 14.5, WHITE, bold=True)]])
    ty = 4.0
    for it in items:
        add_rect(s, x + Inches(0.28), Inches(ty + 0.09), Inches(0.1), Inches(0.1), fill=[BLUE, TEAL, GOLD][i])
        add_text(s, x + Inches(0.5), Inches(ty), w - Inches(0.72), Inches(0.9),
                 [[P(it, 12, INK)]], line_spacing=1.12)
        ty += 0.88

# ================= 5 第四章 看清方向 =================
s = new_slide(prs)
chapter_header(s, 4, "看清脚下的路：时代需要新材料", 5)
quote_block(s, "时代把新材料推到舞台中央，我想成为台下深耕的那个人。")
ops = [("政策东风", "新材料列入七大战略性新兴产业，首台套保险补偿、研发加计扣除等政策持续加码。", BLUE),
       ("技术革命", "材料基因组 + AI 让研发从“试错”走向“预测”，高通量机器人重塑实验范式。", CYAN),
       ("国产替代", "关键材料出口受限倒逼自主攻关，“卡脖子”处正是人才最紧缺处。", TEAL)]
xs = [0.75, 4.85, 8.95]
for i, (t, d, col) in enumerate(ops):
    x = Inches(xs[i])
    card(s, x, Inches(3.05), Inches(3.72), Inches(3.6))
    add_rect(s, x, Inches(3.05), Inches(3.72), Inches(0.78), fill=col)
    add_text(s, x + Inches(0.26), Inches(3.2), Inches(3.2), Inches(0.45),
             [[P(t, 15.5, WHITE, bold=True)]])
    add_text(s, x + Inches(0.26), Inches(4.05), Inches(3.2), Inches(2.3),
             [[P(d, 12.5, INK)]], line_spacing=1.28)

# ================= 6 第五章 立下目标 =================
s = new_slide(prs)
chapter_header(s, 5, "心中的山：新材料研发工程师", 6)
quote_block(s, "那座山很高，但方向已经清晰 —— 在分子尺度雕琢性能，在产业一线见证落地。")
# 目标大字
add_rect(s, Inches(0.75), Inches(3.05), Inches(11.83), Inches(0.95), fill=NAVY)
add_text(s, Inches(1.05), Inches(3.22), Inches(11.3), Inches(0.6),
         [[P("我的职业目标", 14, CYAN, bold=True), P("    新材料研发工程师", 25, WHITE, bold=True)]])
# 差距
add_text(s, Inches(0.75), Inches(4.25), Inches(11.0), Inches(0.45),
         [[P("还差多远？", 15, NAVY, bold=True)]])
gaps = ["专业知识：材料热力学、晶体学、相变理论等核心课程待补足",
        "专业技能：XRD/SEM/DSC 表征实操与计算软件待掌握",
        "实践经验：实验室、企业实习与项目成果目前尚为空白"]
ty = 4.8
for g in gaps:
    add_rect(s, Inches(1.0), Inches(ty + 0.08), Inches(0.1), Inches(0.1), fill=GOLD)
    add_text(s, Inches(1.25), Inches(ty), Inches(11.0), Inches(0.55),
             [[P(g, 12.5, INK)]])
    ty += 0.62

# ================= 7 第六章 规划征途 =================
s = new_slide(prs)
chapter_header(s, 6, "一张路线图：从大一到大四", 7)
quote_block(s, "成长没有捷径，只有一张脚踏实地的路线图。")
plan = [("大一", "夯实基础", ["高数/线代/大学物理", "《材料科学基础》入门", "Python + Materials Studio"]),
        ("大二", "专业纵深", ["无机/物理化学", "精读 Nature/AF 综述", "表征实验课 + SRTP"]),
        ("大三", "实践转化", ["新材料企业实习", "Thermo-Calc/AutoCAD", "挑战杯/互联网+"]),
        ("大四", "成果冲刺", ["专利初稿/可行性报告", "校级以上成果展示", "深造 / 行业就业"])]
xs = [0.75, 3.85, 6.95, 10.05]
# 连接线
add_rect(s, Inches(1.6), Inches(3.35), Inches(10.5), Inches(0.05), fill=LINEC)
for i, (year, sub, pts) in enumerate(plan):
    x = Inches(xs[i])
    add_rect(s, x + Inches(1.0), Inches(3.18), Inches(0.9), Inches(0.4), fill=TEAL, shape=MSO_SHAPE.OVAL)
    add_text(s, x + Inches(0.25), Inches(3.2), Inches(2.35), Inches(0.35),
             [[P(year, 18, NAVY, bold=True)]], align=PP_ALIGN.CENTER)
    add_text(s, x + Inches(0.25), Inches(3.62), Inches(2.35), Inches(0.35),
             [[P(sub, 12, TEAL, bold=True)]], align=PP_ALIGN.CENTER)
    card(s, x, Inches(4.15), Inches(2.85), Inches(2.5))
    ty = 4.4
    for pt in pts:
        add_rect(s, x + Inches(0.24), Inches(ty + 0.08), Inches(0.1), Inches(0.1), fill=CYAN)
        add_text(s, x + Inches(0.44), Inches(ty), Inches(2.25), Inches(0.6),
                 [[P(pt, 11, INK)]], line_spacing=1.1)
        ty += 0.62

# ================= 8 第七章 应对变数 =================
s = new_slide(prs)
chapter_header(s, 7, "留一手：Plan B 与动态调整", 8)
quote_block(s, "给未来留一条退路，不是怯懦，而是清醒。")
card(s, Inches(0.75), Inches(3.05), Inches(6.0), Inches(3.6))
add_rect(s, Inches(0.75), Inches(3.05), Inches(6.0), Inches(0.72), fill=BLUE)
add_text(s, Inches(1.0), Inches(3.19), Inches(5.5), Inches(0.4),
         [[P("阈值触发机制", 14.5, WHITE, bold=True)]])
thr = [("时间阈值", "大三实习未进核心工艺岗 → 启动 Plan B"),
       ("指标阈值", "实验课成绩 <85 或报告通过率 <70% → 强化训练"),
       ("事件阈值", "SRTP 中期无验证参数 → 切换替代体系")]
ty = 4.0
for t, d in thr:
    chip(s, Inches(1.05), Inches(ty), t, fill=BG, txt_color=NAVY, size=11.5)
    add_text(s, Inches(1.05), Inches(ty + 0.42), Inches(5.45), Inches(0.6),
             [[P(d, 11.5, MUTED)]], line_spacing=1.1)
    ty += 1.0
card(s, Inches(7.05), Inches(3.05), Inches(5.53), Inches(3.6))
add_rect(s, Inches(7.05), Inches(3.05), Inches(5.53), Inches(0.72), fill=TEAL)
add_text(s, Inches(7.3), Inches(3.19), Inches(5.0), Inches(0.4),
         [[P("Plan B 能力迁移", 14.5, WHITE, bold=True)]])
pb = [("先进制程工艺工程师", "依托薄膜工艺与界面表征，切入集成电路封装材料验证岗。"),
      ("新材料标准工程师", "发挥政策研读优势，考取 ISO/IEC 17025 内审员。")]
ty = 4.0
for t, d in pb:
    add_text(s, Inches(7.3), Inches(ty), Inches(5.0), Inches(0.45),
             [[P("· " + t, 13, NAVY, bold=True)]])
    add_text(s, Inches(7.3), Inches(ty + 0.42), Inches(5.0), Inches(0.75),
             [[P(d, 11.5, MUTED)]], line_spacing=1.12)
    ty += 1.18
add_rect(s, Inches(7.3), Inches(5.95), Inches(5.0), Inches(0.52), fill=BG)
add_text(s, Inches(7.45), Inches(6.03), Inches(4.7), Inches(0.4),
         [[P("两类路径共享 85% 能力基座", 11.5, NAVY, bold=True)]])

# ================= 9 结语 =================
s = new_slide(prs, bg=NAVYBG)
add_rect(s, 0, 0, prs.slide_width, Inches(3.4), fill=NAVY)
hex(s, 11.2, -0.7, 2.2, NAVY2, 1.4)
hex(s, 12.3, 3.0, 1.1, TEAL, 1.2)
hex(s, -0.8, 5.0, 2.4, NAVY2, 1.3)
add_text(s, Inches(0.75), Inches(2.1), Inches(11.8), Inches(0.8),
         [[P("成材，不是终点，而是持续校准的过程", 30, WHITE, bold=True)]])
add_rect(s, Inches(0.82), Inches(3.1), Inches(1.4), Inches(0.06), fill=GOLD)
add_text(s, Inches(0.75), Inches(3.45), Inches(11.8), Inches(0.6),
         [[P("以严谨为基，以创新为翼，在分子尺度雕琢中国智造的基石", 17, TEAL, bold=True)]])
add_text(s, Inches(0.75), Inches(5.5), Inches(11.8), Inches(0.6),
         [[P("感谢聆听 · THANKS", 22, WHITE, bold=True)]])
add_text(s, Inches(0.75), Inches(6.25), Inches(11.8), Inches(0.5),
         [[P("韦旖旎　|　深圳职业技术大学 · 新材料与应用技术", 13, SOFT)]])

# ---------------- 保存 ----------------
out = "/workspace/韦旖旎_生涯发展展示_成长叙事.pptx"
prs.save(out)
print("SAVED:", out)
print("slides:", len(prs.slides._sldIdLst))
