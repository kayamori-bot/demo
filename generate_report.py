# -*- coding: utf-8 -*-
"""生涯发展报告（PDF）生成 —— 韦旖旎 · 新材料研发工程师"""
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

# ---------------- 配色 ----------------
NAVY  = RGBColor(0x0B, 0x2B, 0x4A)
BLUE  = RGBColor(0x1E, 0x6F, 0xB8)
TEAL  = RGBColor(0x2E, 0xC4, 0xB6)
GOLD  = RGBColor(0xC9, 0x7A, 0x1E)
INK   = RGBColor(0x1B, 0x2B, 0x3C)
MUTED = RGBColor(0x5A, 0x6B, 0x7A)
GRAY  = RGBColor(0x8A, 0x96, 0xA3)

FONT_HEAD = "Noto Sans CJK SC"   # 黑体感
FONT_BODY = "Noto Serif CJK SC"  # 宋体感

# ---------------- 工具 ----------------
def set_run(run, size=11, bold=False, color=INK, cjk=FONT_BODY, italic=False):
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    run.font.name = cjk  # 拉丁字体也统一
    rPr = run._r.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts')
        rPr.insert(0, rFonts)
    rFonts.set(qn('w:ascii'), cjk)
    rFonts.set(qn('w:hAnsi'), cjk)
    rFonts.set(qn('w:eastAsia'), cjk)
    rFonts.set(qn('w:cs'), cjk)


def para(doc, text="", size=11, bold=False, color=INK, cjk=FONT_BODY, align=None,
         space_before=0, space_after=6, line=1.5, indent=None):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_before = Pt(space_before)
    pf.space_after = Pt(space_after)
    pf.line_spacing = line
    if align is not None:
        p.alignment = align
    if indent is not None:
        pf.first_line_indent = Cm(indent)
    if text:
        r = p.add_run(text)
        set_run(r, size=size, bold=bold, color=color, cjk=cjk)
    return p


def add_runs(p, parts):
    """parts: list of (text, dict)"""
    for text, st in parts:
        r = p.add_run(text)
        set_run(r, **st)


def heading1(doc, text):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_before = Pt(16)
    pf.space_after = Pt(8)
    pf.keep_with_next = True
    r = p.add_run(text)
    set_run(r, size=15, bold=True, color=NAVY, cjk=FONT_HEAD)
    # 底部边框
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), '10')
    bottom.set(qn('w:space'), '3'); bottom.set(qn('w:color'), '1E6FB8')
    pBdr.append(bottom)
    pPr.append(pBdr)
    return p


def heading2(doc, text):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_before = Pt(10)
    pf.space_after = Pt(4)
    pf.keep_with_next = True
    r = p.add_run(text)
    set_run(r, size=12.5, bold=True, color=BLUE, cjk=FONT_HEAD)
    return p


def bullet(doc, text, color=INK, size=11, marker="●"):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.space_after = Pt(3)
    pf.line_spacing = 1.4
    pf.left_indent = Cm(0.6)
    r1 = p.add_run(marker + " ")
    set_run(r1, size=size - 2, color=TEAL, cjk=FONT_HEAD)
    r2 = p.add_run(text)
    set_run(r2, size=size, color=color, cjk=FONT_BODY)
    return p


def shade_cell(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear'); shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hexcolor)
    tcPr.append(shd)


def set_cell(cell, text, size=10.5, bold=False, color=INK, cjk=FONT_BODY,
             align=WD_ALIGN_PARAGRAPH.LEFT, fill=None):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = align
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.line_spacing = 1.25
    r = p.add_run(text)
    set_run(r, size=size, bold=bold, color=color, cjk=cjk)
    if fill:
        shade_cell(cell, fill)
    # 垂直居中
    tcPr = cell._tc.get_or_add_tcPr()
    vAlign = OxmlElement('w:vAlign'); vAlign.set(qn('w:val'), 'center')
    tcPr.append(vAlign)


def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    tblHeader = OxmlElement('w:tblHeader')
    tblHeader.set(qn('w:val'), 'true')
    trPr.append(tblHeader)


def make_table(doc, headers, rows, widths=None, header_fill="0B2B4A"):
    t = doc.add_table(rows=1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.style = 'Table Grid'
    repeat_header(t.rows[0])
    hdr = t.rows[0].cells
    for i, h in enumerate(headers):
        set_cell(hdr[i], h, size=10.5, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF),
                 cjk=FONT_HEAD, align=WD_ALIGN_PARAGRAPH.CENTER, fill=header_fill)
    for row in rows:
        cells = t.add_row().cells
        for i, v in enumerate(row):
            set_cell(cells[i], v, size=10.5, align=WD_ALIGN_PARAGRAPH.LEFT)
    if widths:
        for i, w in enumerate(widths):
            for row in t.rows:
                row.cells[i].width = Cm(w)
    return t


def add_rule(doc, color="1E6FB8", size=12, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), str(size))
    bottom.set(qn('w:space'), '1'); bottom.set(qn('w:color'), color)
    pBdr.append(bottom)
    pPr.append(pBdr)
    return p


def add_page_number(doc):
    section = doc.sections[0]
    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run()
    fld1 = OxmlElement('w:fldChar'); fld1.set(qn('w:fldCharType'), 'begin')
    instr = OxmlElement('w:instrText'); instr.set(qn('xml:space'), 'preserve'); instr.text = 'PAGE'
    fld2 = OxmlElement('w:fldChar'); fld2.set(qn('w:fldCharType'), 'end')
    r._r.append(fld1); r._r.append(instr); r._r.append(fld2)
    set_run(r, size=9, color=MUTED, cjk=FONT_BODY)


# ---------------- 文档初始化 ----------------
doc = Document()
sec = doc.sections[0]
sec.page_width = Cm(21.0)
sec.page_height = Cm(29.7)
sec.top_margin = Cm(2.2)
sec.bottom_margin = Cm(2.0)
sec.left_margin = Cm(2.4)
sec.right_margin = Cm(2.4)

# 默认样式
normal = doc.styles['Normal']
normal.font.name = FONT_BODY
normal.font.size = Pt(11)
normal.paragraph_format.line_spacing = 1.5
add_page_number(doc)

# ================= 封面 =================
for _ in range(5):
    para(doc, "", space_after=0, line=1.0)
para(doc, "深圳职业技术大学", size=16, color=MUTED, cjk=FONT_HEAD, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=6)
add_rule(doc, color="2EC4B6", size=6, space_after=2)
para(doc, "生涯发展报告", size=40, bold=True, color=NAVY, cjk=FONT_HEAD, align=WD_ALIGN_PARAGRAPH.CENTER, space_before=18, space_after=10)
para(doc, "智材筑梦 · 新材料研发工程师成长计划", size=16, color=BLUE, cjk=FONT_HEAD, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=26)
add_rule(doc, color="EFA23C", size=14, space_after=40)

info = [
    ("姓　　名", "韦旖旎"),
    ("学　　号", "2610910028"),
    ("专　　业", "新材料与应用技术"),
    ("年　　级", "2026 级本科一年级"),
    ("职业目标", "新材料研发工程师"),
]
for k, v in info:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(10)
    p.paragraph_format.line_spacing = 1.4
    r1 = p.add_run(k + "：")
    set_run(r1, size=12, bold=True, color=INK, cjk=FONT_HEAD)
    r2 = p.add_run(v)
    set_run(r2, size=12, color=INK, cjk=FONT_BODY)

for _ in range(3):
    para(doc, "", space_after=0, line=1.0)
para(doc, "2026 年 12 月", size=12, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_page_break()

# ================= 目录 =================
heading1(doc, "目　录")
toc = [
    "一、引言",
    "二、个人基本情况",
    "三、自我认知",
    "四、职业环境分析",
    "五、目标职业认知",
    "六、差距分析",
    "七、行动计划",
    "八、动态调整机制",
    "九、结语",
]
for t in toc:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.6
    r = p.add_run(t)
    set_run(r, size=12, color=INK, cjk=FONT_HEAD)
doc.add_page_break()

# ================= 一、引言 =================
heading1(doc, "一、引言")
para(doc, "本报告围绕“新材料研发工程师”这一职业目标，系统梳理个人现状、目标职业环境、目标职位要求与个人差距，并制定大学阶段的行动方案与动态调整机制，为毕业后顺利进入新材料领域奠定坚实基础。")
para(doc, "我的职业初心源于高中化学课上第一次接触石墨烯时的震撼——它薄如原子，却强过钢铁百倍，让我真切感受到材料变革如何重塑人类生活。大学参与导师的钙钛矿太阳能电池项目时，亲手优化薄膜结晶工艺使光电转化率提升 3%，那种用微观结构设计解决能源痛点的成就感，远超单纯解题的满足。我希望扎根实验室，在分子尺度雕琢性能，在产业一线见证创新落地，让中国智造的基石由我们亲手浇筑。")

# ================= 二、个人基本情况 =================
heading1(doc, "二、个人基本情况")
make_table(doc,
    ["项目", "内容"],
    [
        ["姓名", "韦旖旎"],
        ["学校", "深圳职业技术大学"],
        ["专业", "新材料与应用技术"],
        ["年级", "2026 级本科一年级"],
        ["学号", "2610910028"],
        ["职业目标", "新材料研发工程师"],
    ],
    widths=[4.0, 12.0])

# ================= 三、自我认知 =================
heading1(doc, "三、自我认知")

heading2(doc, "3.1 职业价值观")
para(doc, "在职业价值观层面，“工作内容符合兴趣爱好”与“能够胜任、学以致用”得以充分实现——材料科学融合物理、化学与工程，既满足求知欲，又依托专业训练持续产出成果。“能发挥才能、实现自我价值”体现在从实验室设计到产业应用的全链条创新中。“能够助人、为社会贡献”更为直观：新能源材料助力碳中和，生物相容材料延长生命质量。在生命价值观层面，科研的不确定性与突破瞬间点燃“兴奋的生活”，晶体衍射图谱的对称之美延展“美的世界”，稳定的职业前景保障“合家安宁”，研发工作的自主性则赋予思想与实践的“自由”。")

heading2(doc, "3.2 职业兴趣（霍兰德）")
para(doc, "新材料研发工程师是典型的科研型（I）与现实型（R）复合导向职业。研究型（I）偏好观察、分析、理解自然与技术现象，享受解决抽象问题的过程；现实型（R）则倾向动手操作、实验验证，重视精确性与可重复性。新材料研发既需扎实的理论基础（对应 I 型），又依赖实验合成、表征与中试放大（对应 R 型），与我的认知风格与动机基础深度匹配。")

heading2(doc, "3.3 性格特质")
para(doc, "我是一个慢热的实干派：不追求站在聚光灯下，而致力于确保物资清点无误、人员排班合理、活动记录清晰。面对突发状况，习惯先分析再行动；面对团队需求，能借助自学的 AI 与编程工具快速提供解决方案。沉稳严谨、细节把控力强，是团队中稳定军心的“粘合剂”。")

heading2(doc, "3.4 个人优势与现有实践")
bullet(doc, "统筹与执行：现任校志联秘书组小组长、青柠零碳协会秘书处骨干，擅长志愿服务全流程的幕后统筹、会议记录、物资排班与文档整理。")
bullet(doc, "数字化赋能：掌握 Python 基础与前端开发（HTML/CSS），善用 AI 工具（Vibe Coding）快速搭建网页，独立开发过打字网站、桌宠及 Wiki 百科。")
bullet(doc, "理工科实训：熟练掌握基础化学实验操作，具备严谨的操作流程意识与数据记录习惯。")
bullet(doc, "语言能力：英语基础扎实，能快速阅读英文文献与操作说明。")
bullet(doc, "已获证书：鸿蒙应用开发者基础认证；并规划考取材料工程师、ISO/IEC 17025 内审员、六西格玛绿带等资质。")

# ================= 四、职业环境分析 =================
heading1(doc, "四、职业环境分析")

heading2(doc, "4.1 政策环境")
para(doc, "新材料被列为“十四五”规划和 2035 年远景目标纲要中的七大战略性新兴产业之一，国家先后出台《重点新材料首批次应用示范指导目录》《新材料产业标准化指南》等专项政策，对先进半导体材料、新能源材料、生物医用材料等方向实施财政补贴、税收减免与研发费用加计扣除等激励。地方政府配套建设新材料产业园区，形成“国家—省—市”三级政策协同体系。“双碳”目标进一步推动政策资源向绿色低碳材料倾斜。")

heading2(doc, "4.2 经济环境")
para(doc, "宏观经济周期直接影响材料研发的投入与商业化节奏：新能源汽车产销高增长带动锂电正负极、导热界面、轻量化材料研发投入激增；注册制下 IPO 审核趋严，倒逼研发团队强化中试验证与工程化思维。区域经济格局带来新机遇——长三角聚焦高端电子化学品，粤港澳大湾区强化跨境技术转化，中西部承接高耗能材料中试基地。经济环境正推动新材料研发从“技术驱动型”向“市场—成本—政策”三维协同驱动型演进。")

heading2(doc, "4.3 技术环境")
para(doc, "人工智能与机器学习正系统性重塑研发流程：材料基因组计划（MGI）框架下，图神经网络模型已实现对数万种化合物性质的毫秒级预测；高通量机器人平台可 7×24 小时自动完成合成—表征闭环，将数月配方筛选压缩至数天；球差校正透射电镜、原位表征等实现原子级观测。技术范式变革的本质，是将新材料研发从经验试错主导的“艺术”，升级为理论预测、数据驱动与智能实验融合的“精密科学”。")

heading2(doc, "4.4 国际环境")
para(doc, "前沿材料研发仍高度依赖国际合作，但技术民族主义加剧导致规则割裂：美国《芯片与科学法案》、欧盟《关键原材料法案》等限制关键材料与设备出口，倒逼国内加速国产替代。这要求研发工程师既要具备国际视野——跟踪顶刊成果、参与国际学术组织，又要强化自主攻关能力，熟悉国内自主标准体系，在开放合作与自主可控之间寻求动态平衡。")

heading2(doc, "4.5 行业趋势与人才需求")
para(doc, "行业正从“高校基础研究—企业中试—规模化生产”的线性模式，转向“需求牵引—快速迭代—场景闭环”的敏捷范式。人才能力模型从“材料—工艺—性能”三角关系，升级为“数据—算法—装备—标准—伦理”五维能力体系。知识半衰期缩短至 2–3 年，终身学习不再是倡导而是生存必需。")

# ================= 五、目标职业认知 =================
heading1(doc, "五、目标职业认知")

heading2(doc, "5.1 核心工作内容")
bullet(doc, "基础研究与材料设计：借助量子化学、分子动力学与机器学习，开展高通量虚拟筛选与成分—工艺—结构—性能四维映射建模。")
bullet(doc, "实验合成与工艺开发：通过 CVD、ALD、3D 打印等多路径制备，优化工艺窗口，确保材料批次稳定性与性能一致性。")
bullet(doc, "表征分析与性能验证：运用 XRD、SEM、TEM、DSC 等解析结构，依据 GB/ISO/ASTM 形成完整检测报告。")
bullet(doc, "工程转化与跨部门协同：参与中试放大、工艺转移文件编制与客户对接，推动新材料从实验室走向产业化。")

heading2(doc, "5.2 能力要求")
bullet(doc, "专业知识与技能：材料科学核心理论 + 表征技术 + 专项方向知识 + 计算建模工具（Materials Studio、Thermo-Calc、Python）。")
bullet(doc, "通用能力：跨学科整合、实验设计（DOE/六西格玛）、文献检索与英文论文写作、团队协作与项目管理。")
bullet(doc, "职业素养：数据真实可溯、安全可靠优先、遵守实验室规范、持续跟进产业政策与标准认证。")
bullet(doc, "动机与价值观：科技报国使命与创新内驱力、开放协作、重视知识产权、抗压韧性与长期深耕。")

heading2(doc, "5.3 发展通道与薪资")
para(doc, "职业发展通道清晰：初期以助理工程师、研发工程师为主，积累 3–5 年经验后可晋升高级工程师或项目经理，10 年以上可向技术总监、研发总监发展，或转型首席科学家、研究员。薪资方面，应届生起薪约 12–18 万元/年，3–5 年中级岗位年薪 25–40 万元，高级工程师或技术骨干可达 50–80 万元，头部企业叠加股权激励后总包常超百万元。")

# ================= 六、差距分析 =================
heading1(doc, "六、差距分析")
para(doc, "对标新材料研发工程师的胜任力要求，我明确了自身在四个层面的不足：")
heading2(doc, "6.1 专业知识差距")
para(doc, "需系统补足材料热力学、固态物理、晶体学、相变理论等核心课程，建立新材料分类与结构—性能关系的知识图谱，并持续跟踪二维材料、智能响应材料、固态电解质等前沿方向。")
heading2(doc, "6.2 专业技能差距")
para(doc, "需掌握 XRD、SEM、DSC 等表征实操与 Materials Studio、Thermo-Calc 等专业软件，提升论文检索、专利撰写与数据分析能力。")
heading2(doc, "6.3 通用能力差距")
para(doc, "跨学科知识融会贯通、实验方案创新设计、高通量数据深度解析、技术报告撰写与多学科团队沟通协调能力均有待提升。")
heading2(doc, "6.4 实践与证书差距")
para(doc, "实践经验与专业证书目前尚为空白，需通过实验室项目、企业实习与高含金量资质，形成“证书 + 案例”的双重支撑。")

# ================= 七、行动计划 =================
heading1(doc, "七、行动计划")
heading2(doc, "7.1 行动目标")
para(doc, "在大学剩余时间内，全面提升专业知识、技能水平与实践经验，使其与新材料研发工程师职位胜任力要求相匹配，为毕业后顺利进入该领域工作奠定坚实基础。")
heading2(doc, "7.2 分学年行动计划")
make_table(doc,
    ["学年", "阶段主题", "关键行动"],
    [
        ["大一", "夯实基础", "高等数学、线性代数、大学物理；研读《材料科学基础》；Python 基础与 Materials Studio 入门。"],
        ["大二", "专业纵深", "系统学习无机化学、物理化学；每月精读一篇 Nature/AF 综述；选修表征实验课并申报 SRTP 项目。"],
        ["大三", "实践转化", "新材料企业实习与轮岗观察；掌握 Origin/Thermo-Calc/AutoCAD；申报“挑战杯”“互联网+”项目。"],
        ["大四", "成果冲刺", "完成专利初稿或可行性分析报告；实现校级以上成果展示；对接研究生深造或行业就业。"],
    ],
    widths=[1.6, 2.6, 12.0])

# ================= 八、动态调整机制 =================
heading1(doc, "八、动态调整机制")
heading2(doc, "8.1 阈值触发机制")
para(doc, "基于对岗位的深度解构，构建“阈值触发—能力迁移—闭环验证”的动态响应体系，设定三类量化触发阈值：")
bullet(doc, "时间阈值：若大三暑期实习未能进入核心工艺岗（如 CVD 参数调试组），则启动 Plan B 预备程序。")
bullet(doc, "指标阈值：当连续两学期实验课成绩低于 85 分，或 XRD 物相鉴定报告一次通过率低于 70%，即触发表征技能强化训练。")
bullet(doc, "事件阈值：若 SRTP 项目中期检查未形成可验证的性能参数，则切换至固态电解质替代体系或转向器件集成方向。")
heading2(doc, "8.2 Plan B 备选路径")
bullet(doc, "主备选 · 先进制程工艺工程师：依托已积累的薄膜工艺、界面表征与热管理知识，切入集成电路封装材料验证岗。")
bullet(doc, "备选 · 新材料标准工程师：发挥政策研读与标准对照优势，考取 ISO/IEC 17025 内审员资质，切入标准化研究平台。")
para(doc, "两类路径共享 85% 以上能力基座，且均保留重返主赛道的接口。动态调整不是退让，而是以能力为轴心，在政策、技术与市场的变轨中持续校准发力点。")

# ================= 九、结语 =================
heading1(doc, "九、结语")
para(doc, "成材，不是终点，而是持续校准的过程。我将以严谨为基、以创新为翼，在分子尺度雕琢中国智造的基石。从大一到大四，从实验室到产业一线，愿每一步都踏实、清醒、有迹可循，最终实现从“跟跑”到“并跑”乃至“领跑”的职业理想。")

# ---------------- 保存 ----------------
out_docx = "/workspace/韦旖旎_生涯发展报告.docx"
doc.save(out_docx)
print("SAVED DOCX:", out_docx)
