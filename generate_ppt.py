# -*- coding: utf-8 -*-
"""职业规划大赛 PPT 生成脚本 —— 韦旖旎 · 新材料研发工程师成长计划"""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn

# ---------------- 配色 ----------------
NAVY   = RGBColor(0x0B, 0x2B, 0x4A)   # 深藏青
NAVY2  = RGBColor(0x12, 0x3A, 0x63)   # 次级藏青
BLUE   = RGBColor(0x1E, 0x6F, 0xB8)   # 主蓝
CYAN   = RGBColor(0x18, 0xA9, 0xC6)   # 青色
TEAL   = RGBColor(0x2E, 0xC4, 0xB6)   # 青绿
GOLD   = RGBColor(0xEF, 0xA2, 0x3C)   # 琥珀金
BG     = RGBColor(0xF4, 0xF7, 0xFB)   # 浅底
CARD   = RGBColor(0xFF, 0xFF, 0xFF)   # 卡片白
INK    = RGBColor(0x1B, 0x2B, 0x3C)   # 主文字
MUTED  = RGBColor(0x5A, 0x6B, 0x7A)   # 次文字
LINEC  = RGBColor(0xD9, 0xE2, 0xEC)   # 分隔线
WHITE  = RGBColor(0xFF, 0xFF, 0xFF)
NAVYBG = RGBColor(0x08, 0x20, 0x38)   # 封面深底

FONT = "微软雅黑"

EMU_IN = 914400

# ---------------- 基础工具 ----------------
def set_font(run, size=None, bold=None, color=None, italic=None, name=FONT):
    f = run.font
    f.name = name
    if size is not None:
        f.size = Pt(size)
    if bold is not None:
        f.bold = bold
    if italic is not None:
        f.italic = italic
    if color is not None:
        f.color.rgb = color
    rPr = run._r.get_or_add_rPr()
    latin = rPr.find(qn('a:latin'))
    ea = rPr.find(qn('a:ea'))
    if ea is None:
        ea = rPr.makeelement(qn('a:ea'), {'typeface': name})
        if latin is not None:
            latin.addnext(ea)
        else:
            rPr.append(ea)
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
        try:
            sp.adjustments[0] = radius
        except Exception:
            pass
    if fill is None:
        sp.fill.background()
    else:
        sp.fill.solid()
        sp.fill.fore_color.rgb = fill
    if line is None:
        sp.line.fill.background()
    else:
        sp.line.color.rgb = line
        sp.line.width = Pt(line_w if line_w else 0.75)
    sp.shadow.inherit = shadow
    return sp


def add_text(slide, x, y, w, h, runs, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP,
             space_after=0, space_before=0, line_spacing=1.0, wrap=True):
    """runs: list of paragraphs; each paragraph = list of (text, dict) run tuples."""
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.vertical_anchor = anchor
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    for i, para in enumerate(runs):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(space_after)
        p.space_before = Pt(space_before)
        if line_spacing:
            p.line_spacing = line_spacing
        for text, style in para:
            r = p.add_run()
            r.text = text
            set_font(r, **style)
    return tb


def P(text, size=14, color=INK, bold=False, italic=False, name=FONT):
    return (text, dict(size=size, color=color, bold=bold, italic=italic, name=name))


def new_slide(prs, bg=BG):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
    add_rect(slide, 0, 0, prs.slide_width, prs.slide_height, fill=bg)
    return slide


# ---------------- 页面构件 ----------------
def header(slide, kicker, title, num, total):
    # 左侧色条 + 标题区
    add_rect(slide, Inches(0.55), Inches(0.52), Inches(0.14), Inches(1.02), fill=CYAN)
    add_text(slide, Inches(0.85), Inches(0.46), Inches(10.5), Inches(0.3),
             [[P(kicker.upper(), 12, CYAN, bold=True)]])
    add_text(slide, Inches(0.85), Inches(0.72), Inches(11.6), Inches(0.75),
             [[P(title, 26, NAVY, bold=True)]])
    # 标题下细分隔线
    add_rect(slide, Inches(0.88), Inches(1.52), Inches(0.9), Inches(0.05), fill=GOLD)
    add_rect(slide, Inches(1.84), Inches(1.52), Inches(2.2), Inches(0.05), fill=LINEC)
    # 页码
    add_text(slide, Inches(12.2), Inches(7.05), Inches(0.9), Inches(0.3),
             [[P(f"{num:02d} / {total:02d}", 10, MUTED)]], align=PP_ALIGN.RIGHT)
    # 底部装饰
    add_rect(slide, Inches(0.55), Inches(7.12), Inches(12.23), Inches(0.03), fill=LINEC)


def chip(slide, x, y, text, fill=NAVY, txt_color=WHITE, size=11, w=None, h=0.34):
    w = w if w else Inches(0.2 + 0.155 * len(text))
    c = add_rect(slide, x, y, w, h, fill=fill, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    tf = c.text_frame
    tf.word_wrap = False
    tf.margin_left = Inches(0.05); tf.margin_right = Inches(0.05)
    tf.margin_top = 0; tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = text
    set_font(r, size=size, color=txt_color, bold=True)
    return c


def card(slide, x, y, w, h, fill=CARD, line=LINEC, radius=0.045, line_w=1.0):
    return add_rect(slide, x, y, w, h, fill=fill, line=line, line_w=line_w,
                    shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=radius, shadow=False)


def num_badge(slide, x, y, n, fill=CYAN):
    d = Inches(0.5)
    b = add_rect(slide, x, y, d, d, fill=fill, shape=MSO_SHAPE.OVAL)
    tf = b.text_frame; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = 0; tf.margin_right = 0; tf.margin_top = 0; tf.margin_bottom = 0
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = str(n)
    set_font(r, size=15, color=WHITE, bold=True)
    return b


def footer_motif(slide):
    # 右下角材料六边形装饰
    add_rect(slide, Inches(12.35), Inches(6.55), Inches(0.75), Inches(0.75),
             fill=None, line=CYAN, line_w=1.2, shape=MSO_SHAPE.HEXAGON)
    add_rect(slide, Inches(12.75), Inches(6.2), Inches(0.4), Inches(0.4),
             fill=None, line=GOLD, line_w=1.2, shape=MSO_SHAPE.HEXAGON)


# ---------------- 初始化 ----------------
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
TOTAL = 15

# ================= Slide 1 封面 =================
s = new_slide(prs, bg=NAVYBG)
# 背景渐变块（叠层近似）
add_rect(s, 0, 0, prs.slide_width, prs.slide_height, fill=NAVYBG)
add_rect(s, Inches(0), Inches(0), Inches(13.333), Inches(4.2), fill=NAVY)
# 六边形分子装饰
for (hx, hy, hs, hcol, hlw) in [
    (10.6, -0.6, 2.4, NAVY2, 1.5),
    (12.0, 2.6, 1.4, NAVY2, 1.2),
    (-0.7, 5.4, 2.0, NAVY2, 1.3),
    (11.5, 5.6, 0.9, CYAN, 1.2),
    (1.2, -0.9, 1.1, CYAN, 1.0),
]:
    add_rect(s, Inches(hx), Inches(hy), Inches(hs), Inches(hs), fill=None,
             line=hcol, line_w=hlw, shape=MSO_SHAPE.HEXAGON)
# 顶部标签
chip(s, Inches(0.75), Inches(0.75), "全国大学生职业规划大赛 · 参赛作品", fill=CYAN, txt_color=WHITE, size=12)
# 主标题
add_text(s, Inches(0.75), Inches(2.05), Inches(11.8), Inches(1.5),
         [[P("智材筑梦", 60, WHITE, bold=True)]])
add_rect(s, Inches(0.8), Inches(3.32), Inches(1.5), Inches(0.07), fill=GOLD)
add_text(s, Inches(0.75), Inches(3.55), Inches(11.8), Inches(0.7),
         [[P("新材料研发工程师成长计划", 30, CYAN, bold=True)]])
add_text(s, Inches(0.75), Inches(4.55), Inches(11.5), Inches(0.6),
         [[P("在分子尺度雕琢性能 · 在产业一线见证创新落地", 15, RGBColor(0xBF, 0xD3, 0xE8))]])
# 信息条
add_rect(s, Inches(0.75), Inches(5.75), Inches(11.8), Inches(0.02), fill=NAVY2)
add_text(s, Inches(0.75), Inches(6.0), Inches(11.8), Inches(0.5),
         [[P("汇报人：韦旖旎", 15, WHITE, bold=True),
           P("     深圳职业技术大学 · 新材料与应用技术 · 2026 级本科", 13, RGBColor(0xBF, 0xD3, 0xE8))]])

# ================= Slide 2 目录 =================
s = new_slide(prs)
header(s, "Contents", "目录", 2, TOTAL)
items = [
    ("01", "职业初心与目标", "为什么选择新材料研发工程师"),
    ("02", "自我认知", "价值观 · 兴趣 · 性格 · 优势"),
    ("03", "职业环境分析", "政策 · 经济 · 技术 · 国际 · 趋势"),
    ("04", "职位认知与发展通道", "工作内容 · 能力要求 · 薪资路径"),
    ("05", "差距分析", "现状与目标胜任力的距离"),
    ("06", "行动计划与动态调整", "分学年路线图 · 应对不确定性"),
]
cols = [(0.75, 0), (6.95, 1)]  # 左列 / 右列
for i, (n, t, d) in enumerate(items):
    col = i // 3
    row = i % 3
    x = Inches(cols[col][0])
    y = Inches(2.0 + row * 1.62)
    w = Inches(5.7)
    h = Inches(1.4)
    card(s, x, y, w, h)
    add_rect(s, x, y, Inches(0.12), h, fill=CYAN)
    add_text(s, x + Inches(0.35), y + Inches(0.22), Inches(1.3), Inches(0.8),
             [[P(n, 32, RGBColor(0xC9, 0xD9, 0xE8), bold=True)]])
    add_text(s, x + Inches(1.55), y + Inches(0.26), Inches(4.0), Inches(0.5),
             [[P(t, 17, NAVY, bold=True)]])
    add_text(s, x + Inches(1.55), y + Inches(0.82), Inches(4.0), Inches(0.4),
             [[P(d, 11.5, MUTED)]])

# ================= Slide 3 自我介绍 =================
s = new_slide(prs)
header(s, "Profile", "关于我 · 基本信息", 3, TOTAL)
# 左侧基本信息卡
card(s, Inches(0.75), Inches(1.95), Inches(5.4), Inches(4.9))
add_rect(s, Inches(0.75), Inches(1.95), Inches(5.4), Inches(0.9), fill=NAVY)
add_text(s, Inches(1.05), Inches(2.12), Inches(5.0), Inches(0.5),
         [[P("个人档案", 18, WHITE, bold=True)]])
info = [
    ("姓名", "韦旖旎"),
    ("学校", "深圳职业技术大学"),
    ("专业", "新材料与应用技术"),
    ("年级", "2026 级本科一年级"),
    ("联系方式", "13246601069 · a3331277658@163.com"),
]
yy = 3.1
for k, v in info:
    add_text(s, Inches(1.1), Inches(yy), Inches(1.5), Inches(0.4),
             [[P(k, 13, MUTED, bold=True)]])
    add_text(s, Inches(2.55), Inches(yy), Inches(3.4), Inches(0.4),
             [[P(v, 13, INK)]])
    yy += 0.62
# 右侧核心优势
rx = 6.5
add_text(s, Inches(rx), Inches(1.95), Inches(6.0), Inches(0.5),
         [[P("核心优势", 18, NAVY, bold=True)]])
adv = [
    ("统筹与执行", "校志联秘书组小组长，熟悉志愿服务全流程，擅长幕后统筹、物资排班与文档整理。"),
    ("数字化赋能", "自学 Python 与前端基础，善用 AI 工具（Vibe Coding）快速搭建网页与自动化表格。"),
    ("严谨与抗压", "经化学实训训练，具备极强的规则意识、安全规范意识与细节把控能力，沉稳耐压。"),
]
ay = 2.55
for t, d in adv:
    card(s, Inches(rx), Inches(ay), Inches(6.05), Inches(1.32))
    add_rect(s, Inches(rx), Inches(ay), Inches(0.1), Inches(1.32), fill=TEAL)
    add_text(s, Inches(rx + 0.32), Inches(ay + 0.18), Inches(5.5), Inches(0.4),
             [[P(t, 14.5, BLUE, bold=True)]])
    add_text(s, Inches(rx + 0.32), Inches(ay + 0.62), Inches(5.55), Inches(0.65),
             [[P(d, 11.5, MUTED)]], line_spacing=1.12)
    ay += 1.5

# ================= Slide 4 职业初心 =================
s = new_slide(prs)
header(s, "Career Goal", "职业初心 · 为什么是新材料研发工程师", 4, TOTAL)
# 目标大字条
add_rect(s, Inches(0.75), Inches(1.95), Inches(11.83), Inches(1.0), fill=NAVY)
add_text(s, Inches(1.05), Inches(2.15), Inches(11.3), Inches(0.6),
         [[P("职业目标", 15, CYAN, bold=True), P("    新材料研发工程师", 26, WHITE, bold=True)]])
mots = [
    ("石墨烯启蒙", "高中化学课上初识石墨烯，薄如原子却强过钢铁百倍，感受材料变革重塑生活。"),
    ("钙钛矿实践", "参与导师钙钛矿太阳能电池项目，优化薄膜结晶工艺，光电转化率提升 3%。"),
    ("行业使命", "新材料是突破“卡脖子”技术的关键支点，愿在分子尺度雕琢性能、产业一线见证落地。"),
]
xs = [0.75, 4.85, 8.95]
for i, (t, d) in enumerate(mots):
    x = Inches(xs[i])
    card(s, x, Inches(3.35), Inches(3.72), Inches(3.35))
    num_badge(s, x + Inches(0.28), Inches(3.6), i + 1, fill=GOLD if i == 1 else CYAN)
    add_text(s, x + Inches(0.28), Inches(4.25), Inches(3.2), Inches(0.45),
             [[P(t, 16, NAVY, bold=True)]])
    add_text(s, x + Inches(0.28), Inches(4.8), Inches(3.2), Inches(1.8),
             [[P(d, 12, MUTED)]], line_spacing=1.2)

# ================= Slide 5 自我认知 =================
s = new_slide(prs)
header(s, "Self-awareness", "自我认知 · 与职业目标的契合度", 5, TOTAL)
# 霍兰德
card(s, Inches(0.75), Inches(1.95), Inches(3.85), Inches(4.9))
add_rect(s, Inches(0.75), Inches(1.95), Inches(3.85), Inches(0.75), fill=BLUE)
add_text(s, Inches(1.0), Inches(2.1), Inches(3.4), Inches(0.45),
         [[P("职业兴趣 · 霍兰德", 15, WHITE, bold=True)]])
add_text(s, Inches(1.05), Inches(2.95), Inches(3.3), Inches(0.9),
         [[P("I 研究型", 24, NAVY, bold=True)], [P("偏好观察、分析、解决抽象问题", 11.5, MUTED)]], space_after=6)
add_text(s, Inches(1.05), Inches(4.05), Inches(3.3), Inches(0.9),
         [[P("R 现实型", 24, NAVY, bold=True)], [P("倾向动手操作、实验验证、精确可复现", 11.5, MUTED)]], space_after=6)
add_text(s, Inches(1.05), Inches(5.2), Inches(3.35), Inches(1.3),
         [[P("I + R 复合导向", 14, TEAL, bold=True)], [P("兼具理论推演与实验落地，与研发岗深层匹配。", 11.5, MUTED)]], space_after=3)
# 价值观
card(s, Inches(4.95), Inches(1.95), Inches(7.63), Inches(2.3))
add_rect(s, Inches(4.95), Inches(1.95), Inches(7.63), Inches(0.75), fill=TEAL)
add_text(s, Inches(5.2), Inches(2.1), Inches(7.0), Inches(0.45),
         [[P("职业价值观", 15, WHITE, bold=True)]])
vals = ["兴趣·学以致用", "实现自我价值", "助人·社会贡献", "不错的收入"]
vx = 5.2
for i, v in enumerate(vals):
    chip(s, Inches(vx), Inches(3.0), v, fill=BG, txt_color=NAVY, size=11.5)
    vx += 0.155 * len(v) + 0.55
add_text(s, Inches(5.2), Inches(3.62), Inches(7.1), Inches(0.6),
         [[P("科研不确定性点燃“兴奋的生活”，晶体对称之美延展“美的世界”，多重价值交织共振。", 11.5, MUTED)]])
# 性格
card(s, Inches(4.95), Inches(4.5), Inches(7.63), Inches(2.35))
add_rect(s, Inches(4.95), Inches(4.5), Inches(7.63), Inches(0.75), fill=GOLD)
add_text(s, Inches(5.2), Inches(4.65), Inches(7.0), Inches(0.45),
         [[P("性格特质", 15, WHITE, bold=True)]])
traits = [("实干派", "不追求聚光灯，确保物资清点、排班、记录零差错"),
          ("沉稳严谨", "先分析再行动，规则与安全规范意识极强"),
          ("慢热内省", "善于观察组员优势，团队中的稳定“粘合剂”")]
ty = 5.42
for t, d in traits:
    add_text(s, Inches(5.2), Inches(ty), Inches(1.7), Inches(0.4),
             [[P("· " + t, 13, BLUE, bold=True)]])
    add_text(s, Inches(6.85), Inches(ty), Inches(5.5), Inches(0.4),
             [[P(d, 11.5, MUTED)]])
    ty += 0.52

# ================= Slide 6 个人优势与实践 =================
s = new_slide(prs)
header(s, "Advantages", "个人优势与现有实践", 6, TOTAL)
pracs = [
    ("数字化工具", "掌握 Python 基础与前端（HTML/CSS），熟练 AI 辅助编程（Vibe Coding），独立开发打字网站、桌宠、Wiki 百科搭建。", CYAN),
    ("理工科实训", "熟练掌握基础化学实验操作，规范完成实训项目，具备严谨的操作流程意识与数据记录习惯。", TEAL),
    ("组织统筹", "校志联秘书组小组长、青柠零碳协会秘书处骨干，带领小组完成志愿服务排班调度与数据核对，做到零差错。", BLUE),
    ("语言能力", "英语基础扎实，能快速阅读英文文献与操作说明，进行日常英语交流。", GOLD),
]
positions = [(0.75, 1.95), (6.85, 1.95), (0.75, 4.55), (6.85, 4.55)]
for i, (t, d, col) in enumerate(pracs):
    x, y = positions[i]
    card(s, Inches(x), Inches(y), Inches(5.72), Inches(2.3))
    add_rect(s, Inches(x), Inches(y), Inches(5.72), Inches(0.16), fill=col)
    add_text(s, Inches(x + 0.3), Inches(y + 0.34), Inches(5.1), Inches(0.45),
             [[P(t, 16, NAVY, bold=True)]])
    add_text(s, Inches(x + 0.3), Inches(y + 0.92), Inches(5.15), Inches(1.25),
             [[P(d, 11.5, MUTED)]], line_spacing=1.18)
# 证书条
add_rect(s, Inches(0.75), Inches(6.95), Inches(11.83), Inches(0.001), fill=LINEC)
add_text(s, Inches(0.75), Inches(6.85), Inches(11.83), Inches(0.35),
         [[P("已获证书：", 12.5, MUTED, bold=True),
           P("鸿蒙应用开发者基础认证", 13, NAVY, bold=True),
           P("    持续规划：材料工程师 · ISO/IEC 17025 内审员 · 六西格玛绿带", 12, MUTED)]])

# ================= Slide 7 行业认知一 =================
s = new_slide(prs)
header(s, "Industry Insight", "职业环境分析 · 政策 · 经济 · 技术", 7, TOTAL)
pane = [
    ("政策", "七大战略性新兴产业之一", [
        "列入“十四五”规划与 2035 远景目标纲要",
        "首台（套）保险补偿、研发费用加计扣除",
        "国家—省—市三级政策协同，双碳倾斜绿色材料",
    ], BLUE),
    ("经济", "三维协同驱动", [
        "新能源车/锂电带动材料研发投入激增",
        "IPO 审核趋严，倒逼中试验证与工程化思维",
        "长三角/大湾区/中西部区域分工带来新机遇",
    ], TEAL),
    ("技术", "AI 重塑研发范式", [
        "材料基因组 + 图神经网络毫秒级性质预测",
        "高通量机器人 7×24h 自动合成表征闭环",
        "球差电镜/原位表征突破原子级观测极限",
    ], CYAN),
]
xs = [0.75, 4.85, 8.95]
for i, (t, sub, pts, col) in enumerate(pane):
    x = Inches(xs[i])
    card(s, x, Inches(1.95), Inches(3.72), Inches(4.9))
    add_rect(s, x, Inches(1.95), Inches(3.72), Inches(0.95), fill=col)
    add_text(s, x + Inches(0.26), Inches(2.08), Inches(3.2), Inches(0.5),
             [[P(t, 17, WHITE, bold=True)]])
    add_text(s, x + Inches(0.26), Inches(2.52), Inches(3.2), Inches(0.35),
             [[P(sub, 11, RGBColor(0xE8, 0xF2, 0xF8), bold=True)]])
    ty = 3.12
    for pt in pts:
        add_rect(s, x + Inches(0.26), Inches(ty + 0.07), Inches(0.09), Inches(0.09), fill=col)
        add_text(s, x + Inches(0.45), Inches(ty), Inches(3.05), Inches(1.0),
                 [[P(pt, 11.5, INK)]], line_spacing=1.08)
        ty += 0.85

# ================= Slide 8 行业认知二 =================
s = new_slide(prs)
header(s, "Industry Insight", "职业环境分析 · 国际 · 趋势 · 人才需求", 8, TOTAL)
pane2 = [
    ("国际格局", "开放合作与自主可控并存", [
        "芯片法案 / 关键原材料法案倒逼国产替代",
        "追踪顶刊，参与 MRS 等国际学术组织",
        "PCT 国际申请与国内优先权策略并重",
    ], GOLD),
    ("行业变迁", "敏捷范式重塑研发角色", [
        "需求牵引—快速迭代—场景闭环",
        "材料企业向器件集成、元素提纯双向延伸",
        "从性能指标转向系统级解决方案能力",
    ], BLUE),
    ("人才需求", "五维能力体系", [
        "数据 · 算法 · 装备 · 标准 · 伦理",
        "知识半衰期缩短至 2–3 年，终身学习是必需",
        "科学直觉 + 工程理性 + 数字能力 + 人文审慎",
    ], TEAL),
]
xs = [0.75, 4.85, 8.95]
for i, (t, sub, pts, col) in enumerate(pane2):
    x = Inches(xs[i])
    card(s, x, Inches(1.95), Inches(3.72), Inches(4.9))
    add_rect(s, x, Inches(1.95), Inches(3.72), Inches(0.95), fill=col)
    add_text(s, x + Inches(0.26), Inches(2.08), Inches(3.2), Inches(0.5),
             [[P(t, 17, WHITE, bold=True)]])
    add_text(s, x + Inches(0.26), Inches(2.52), Inches(3.2), Inches(0.35),
             [[P(sub, 11, RGBColor(0xFD, 0xF6, 0xEE) if col == GOLD else RGBColor(0xE8, 0xF2, 0xF8), bold=True)]])
    ty = 3.12
    for pt in pts:
        add_rect(s, x + Inches(0.26), Inches(ty + 0.07), Inches(0.09), Inches(0.09), fill=col)
        add_text(s, x + Inches(0.45), Inches(ty), Inches(3.05), Inches(1.0),
                 [[P(pt, 11.5, INK)]], line_spacing=1.08)
        ty += 0.85

# ================= Slide 9 职位分析一（工作内容） =================
s = new_slide(prs)
header(s, "Job Analysis", "职位认知 · 核心工作内容", 9, TOTAL)
jobs = [
    ("基础研究与材料设计", "探索构效关系，借助量子化学/分子动力学/机器学习，开展高通量虚拟筛选与四维映射建模。"),
    ("实验合成与工艺开发", "CVD/ALD/3D打印等多路径制备，优化工艺窗口，正交实验+响应面法确保批次稳定。"),
    ("表征分析与性能验证", "XRD/SEM/TEM/XPS/DSC 等解析结构与热力学，按 GB/ISO/ASTM 形成完整检测报告。"),
    ("工程转化与跨部门协同", "中试放大、工艺转移文件编制，客户对接与失效分析，推动新材料从实验室走向产业化。"),
]
pos = [(0.75, 1.95), (6.85, 1.95), (0.75, 4.5), (6.85, 4.5)]
for i, (t, d) in enumerate(jobs):
    x, y = pos[i]
    card(s, Inches(x), Inches(y), Inches(5.72), Inches(2.3))
    num_badge(s, Inches(x + 0.26), Inches(y + 0.3), i + 1, fill=CYAN)
    add_text(s, Inches(x + 0.95), Inches(y + 0.32), Inches(4.6), Inches(0.45),
             [[P(t, 15.5, NAVY, bold=True)]])
    add_text(s, Inches(x + 0.95), Inches(y + 0.9), Inches(4.55), Inches(1.2),
             [[P(d, 11.5, MUTED)]], line_spacing=1.18)

# ================= Slide 10 职位分析二（能力要求） =================
s = new_slide(prs)
header(s, "Job Analysis", "职位认知 · 能力要求", 10, TOTAL)
reqs = [
    ("专业知识与技能", "材料科学核心理论 + 表征技术 + 专项方向知识 + 建模/仿真工具（Materials Studio、Thermo-Calc、Python）。"),
    ("通用能力", "跨学科整合与问题解决，DOE/六西格玛实验设计，文献检索与英文论文写作，团队协作与项目管理。"),
    ("职业素养", "数据真实可溯、安全可靠优先，遵守实验室安全规范，持续跟进产业政策与行业标准认证。"),
    ("动机与价值观", "科技报国使命与创新内驱力，开放协作、重视知识产权，抗压韧性，从“跟跑”到“领跑”。"),
]
pos = [(0.75, 1.95), (6.85, 1.95), (0.75, 4.5), (6.85, 4.5)]
for i, (t, d) in enumerate(reqs):
    x, y = pos[i]
    card(s, Inches(x), Inches(y), Inches(5.72), Inches(2.3))
    add_rect(s, Inches(x), Inches(y), Inches(0.12), Inches(2.3), fill=GOLD)
    add_text(s, Inches(x + 0.35), Inches(y + 0.28), Inches(5.1), Inches(0.45),
             [[P(t, 15.5, NAVY, bold=True)]])
    add_text(s, Inches(x + 0.35), Inches(y + 0.85), Inches(5.05), Inches(1.3),
             [[P(d, 11.5, MUTED)]], line_spacing=1.18)

# ================= Slide 11 发展通道与薪资 =================
s = new_slide(prs)
header(s, "Career Path", "发展通道与薪资", 11, TOTAL)
# 通道阶梯
steps = [
    ("助理/研发工程师", "0–3 年", CYAN),
    ("高级工程师/项目经理", "3–5 年", TEAL),
    ("技术总监/研发总监", "10 年+", BLUE),
    ("首席科学家/研究员", "资深", GOLD),
]
sx = 0.75
sw = 2.78
for i, (t, d, col) in enumerate(steps):
    x = Inches(sx + i * (sw + 0.22))
    add_rect(s, x, Inches(2.15), Inches(sw), Inches(1.7), fill=col)
    add_text(s, x + Inches(0.2), Inches(2.38), Inches(sw - 0.4), Inches(0.5),
             [[P(t, 14.5, WHITE, bold=True)]], line_spacing=1.0)
    add_text(s, x + Inches(0.2), Inches(3.25), Inches(sw - 0.4), Inches(0.4),
             [[P(d, 12, RGBColor(0xE8, 0xF2, 0xF8), bold=True)]])
    if i < 3:
        add_text(s, x + Inches(sw), Inches(2.5), Inches(0.35), Inches(0.6),
                 [[P("›", 22, MUTED, bold=True)]])
add_text(s, Inches(0.75), Inches(4.2), Inches(11.8), Inches(0.4),
         [[P("部分人才选择创业，聚焦半导体材料、生物医用材料等细分领域。", 12, MUTED)]])
# 薪资卡片
sal = [
    ("应届生起薪", "12–18 万 / 年", "一线及新一线城市，硕士普遍高于本科"),
    ("3–5 年中级岗", "25–40 万 / 年", "承担关键技术攻关与团队管理"),
    ("高级/技术骨干", "50–80 万 / 年", "头部企业叠加股权总包常超百万"),
]
sxs = [0.75, 4.85, 8.95]
for i, (t, num, d) in enumerate(sal):
    x = Inches(sxs[i])
    card(s, x, Inches(4.85), Inches(3.72), Inches(1.85))
    add_rect(s, x, Inches(4.85), Inches(3.72), Inches(0.12), fill=GOLD)
    add_text(s, x + Inches(0.26), Inches(5.05), Inches(3.2), Inches(0.4),
             [[P(t, 13, MUTED, bold=True)]])
    add_text(s, x + Inches(0.26), Inches(5.45), Inches(3.2), Inches(0.55),
             [[P(num, 22, NAVY, bold=True)]])
    add_text(s, x + Inches(0.26), Inches(6.05), Inches(3.2), Inches(0.55),
             [[P(d, 11, MUTED)]], line_spacing=1.05)

# ================= Slide 12 差距分析 =================
s = new_slide(prs)
header(s, "Gap Analysis", "差距分析 · 现状与目标的距离", 12, TOTAL)
gaps = [
    ("专业知识", "需系统补足材料热力学、固态物理、晶体学、相变理论等核心课程，建立新材料分类与结构-性能知识图谱。"),
    ("专业技能", "需掌握 XRD/SEM/DSC 等表征实操与 Materials Studio/Thermo-Calc 软件，提升论文检索与专利撰写能力。"),
    ("通用能力", "跨学科融会贯通、实验方案创新设计、高通量数据深度解析、技术报告逻辑性有待提升。"),
    ("实践与证书", "实践经验与专业证书目前空白，需补足实习/项目经历与高含金量资质，形成“证书+案例”双支撑。"),
]
pos = [(0.75, 1.95), (6.85, 1.95), (0.75, 4.5), (6.85, 4.5)]
for i, (t, d) in enumerate(gaps):
    x, y = pos[i]
    card(s, Inches(x), Inches(y), Inches(5.72), Inches(2.3))
    add_rect(s, Inches(x), Inches(y), Inches(0.12), Inches(2.3), fill=GOLD)
    add_text(s, Inches(x + 0.35), Inches(y + 0.28), Inches(5.1), Inches(0.45),
             [[P(t, 15.5, NAVY, bold=True)]])
    add_text(s, Inches(x + 0.35), Inches(y + 0.85), Inches(5.05), Inches(1.3),
             [[P(d, 11.5, MUTED)]], line_spacing=1.18)

# ================= Slide 13 行动计划 =================
s = new_slide(prs)
header(s, "Action Plan", "行动计划 · 分学年路线图", 13, TOTAL)
plan = [
    ("大一", "夯实基础", ["高等数学/线性代数/大学物理", "读《材料科学基础》建概念框架", "Python 基础 + Materials Studio 入门"]),
    ("大二", "专业纵深", ["系统学习无机化学/物理化学", "每月精读 Nature/AF 综述", "选修表征实验课 + SRTP 立项"]),
    ("大三", "实践转化", ["新材料企业实习与轮岗观察", "Origin/Thermo-Calc/AutoCAD 掌握", "挑战杯/互联网+ 项目申报"]),
    ("大四", "成果冲刺", ["专利初稿或可行性分析报告", "校级以上成果展示", "对接研究生深造 / 行业就业"]),
]
xs = [0.75, 3.85, 6.95, 10.05]
for i, (year, sub, pts) in enumerate(plan):
    x = Inches(xs[i])
    add_rect(s, x, Inches(2.0), Inches(2.85), Inches(0.85), fill=NAVY)
    add_text(s, x, Inches(2.12), Inches(2.85), Inches(0.4),
             [[P(year, 20, CYAN, bold=True)]], align=PP_ALIGN.CENTER)
    add_text(s, x, Inches(2.5), Inches(2.85), Inches(0.3),
             [[P(sub, 11.5, RGBColor(0xBF, 0xD3, 0xE8))]], align=PP_ALIGN.CENTER)
    card(s, x, Inches(3.05), Inches(2.85), Inches(3.6))
    ty = 3.3
    for pt in pts:
        add_rect(s, x + Inches(0.24), Inches(ty + 0.08), Inches(0.1), Inches(0.1), fill=CYAN)
        add_text(s, x + Inches(0.44), Inches(ty), Inches(2.25), Inches(0.85),
                 [[P(pt, 11.5, INK)]], line_spacing=1.1)
        ty += 0.92
    if i < 3:
        add_text(s, x + Inches(2.85), Inches(3.3), Inches(0.25), Inches(0.6),
                 [[P("›", 20, MUTED, bold=True)]])

# ================= Slide 14 动态调整 =================
s = new_slide(prs)
header(s, "Dynamic Adjustment", "动态调整 · 应对不确定性", 14, TOTAL)
# 阈值触发
card(s, Inches(0.75), Inches(1.95), Inches(6.0), Inches(4.9))
add_rect(s, Inches(0.75), Inches(1.95), Inches(6.0), Inches(0.85), fill=BLUE)
add_text(s, Inches(1.0), Inches(2.08), Inches(5.5), Inches(0.5),
         [[P("阈值触发机制", 16, WHITE, bold=True)]])
thr = [
    ("时间阈值", "大三实习未进入核心工艺岗 → 启动 Plan B"),
    ("指标阈值", "实验课成绩<85 或 XRD 报告通过率<70% → 强化训练"),
    ("事件阈值", "SRTP 中期未形成可验证参数 → 切换替代体系"),
]
ty = 3.05
for t, d in thr:
    chip(s, Inches(1.05), Inches(ty), t, fill=BG, txt_color=NAVY, size=12)
    add_text(s, Inches(1.05), Inches(ty + 0.45), Inches(5.45), Inches(0.7),
             [[P(d, 11.5, MUTED)]], line_spacing=1.12)
    ty += 1.35
# Plan B
card(s, Inches(7.05), Inches(1.95), Inches(5.53), Inches(4.9))
add_rect(s, Inches(7.05), Inches(1.95), Inches(5.53), Inches(0.85), fill=TEAL)
add_text(s, Inches(7.3), Inches(2.08), Inches(5.0), Inches(0.5),
         [[P("Plan B 能力迁移路径", 16, WHITE, bold=True)]])
pb = [
    ("主备选 · 先进制程工艺工程师", "依托薄膜工艺与界面表征，切入集成电路封装材料验证岗（中芯国际等）。"),
    ("备选 · 新材料标准工程师", "发挥政策研读优势，考取 ISO/IEC 17025 内审员，切入标准化研究院平台。"),
]
ty = 3.05
for t, d in pb:
    add_text(s, Inches(7.3), Inches(ty), Inches(5.0), Inches(0.5),
             [[P(t, 13.5, NAVY, bold=True)]])
    add_text(s, Inches(7.3), Inches(ty + 0.42), Inches(5.0), Inches(1.0),
             [[P(d, 11.5, MUTED)]], line_spacing=1.12)
    ty += 1.55
add_rect(s, Inches(7.3), Inches(6.15), Inches(5.0), Inches(0.55), fill=BG)
add_text(s, Inches(7.45), Inches(6.24), Inches(4.7), Inches(0.4),
         [[P("两类路径共享 85% 能力基座，动态调整不是退让，而是校准发力点。", 11.5, NAVY, bold=True)]])

# ================= Slide 15 结束页 =================
s = new_slide(prs, bg=NAVYBG)
add_rect(s, 0, 0, prs.slide_width, prs.slide_height, fill=NAVYBG)
add_rect(s, 0, 0, prs.slide_width, Inches(3.2), fill=NAVY)
for (hx, hy, hs, hcol, hlw) in [
    (11.2, -0.7, 2.2, NAVY2, 1.4),
    (12.3, 2.9, 1.1, CYAN, 1.2),
    (-0.8, 5.0, 2.4, NAVY2, 1.3),
]:
    add_rect(s, Inches(hx), Inches(hy), Inches(hs), Inches(hs), fill=None,
             line=hcol, line_w=hlw, shape=MSO_SHAPE.HEXAGON)
add_text(s, Inches(0.75), Inches(2.3), Inches(11.8), Inches(0.7),
         [[P("以严谨为基，以创新为翼", 34, WHITE, bold=True)]])
add_rect(s, Inches(0.8), Inches(3.15), Inches(1.4), Inches(0.06), fill=GOLD)
add_text(s, Inches(0.75), Inches(3.45), Inches(11.8), Inches(0.6),
         [[P("在分子尺度雕琢中国智造的基石", 20, CYAN, bold=True)]])
add_text(s, Inches(0.75), Inches(5.4), Inches(11.8), Inches(0.6),
         [[P("THANKS · 感谢聆听", 22, WHITE, bold=True)]])
add_text(s, Inches(0.75), Inches(6.15), Inches(11.8), Inches(0.5),
         [[P("汇报人：韦旖旎　|　深圳职业技术大学 · 新材料与应用技术", 13, RGBColor(0xBF, 0xD3, 0xE8))]])

# ---------------- 保存 ----------------
out = "/workspace/韦旖旎_职业规划大赛_新材料研发工程师.pptx"
prs.save(out)
print("SAVED:", out)
print("slides:", len(prs.slides._sldIdLst))
