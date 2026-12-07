# -*- coding: utf-8 -*-
import glob, re
from docx import Document
from docx.shared import Pt
from docx.oxml.ns import qn

OUT = "/workspace/政治1-9合并.docx"

# 1. 收集并按文件名中的数字排序
paths = glob.glob("/workspace/.uploads/*政治*.docx")
def num(p):
    m = re.search(r"政治(\d+)\.docx", p)
    return int(m.group(1)) if m else 0
paths.sort(key=num)

merged = Document()

# 设置默认中文字体，保证显示正常
style = merged.styles["Normal"]
style.font.name = "Times New Roman"
style.font.size = Pt(11)
style.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")

def add_heading_text(text):
    p = merged.add_paragraph()
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(16)
    r.font.color.rgb = None
    return p

for path in paths:
    name = re.search(r"政治\d+", path).group(0)
    src = Document(path)

    # 文件分隔标题
    add_heading_text("【" + name + "】")

    for para in src.paragraphs:
        newp = merged.add_paragraph()
        # 复制段落对齐
        if para.alignment is not None:
            newp.alignment = para.alignment
        # 复制每个 run 及基础格式
        for run in para.runs:
            nr = newp.add_run(run.text)
            if run.bold is not None:
                nr.bold = run.bold
            if run.italic is not None:
                nr.italic = run.italic
            if run.underline is not None:
                nr.underline = run.underline
            if run.font.size is not None:
                nr.font.size = run.font.size
            if run.font.name is not None:
                nr.font.name = run.font.name

    # 复制表格（若有）
    for tbl in src.tables:
        nt = merged.add_table(rows=len(tbl.rows), cols=len(tbl.columns))
        for i, row in enumerate(tbl.rows):
            for j, cell in enumerate(row.cells):
                nt.cell(i, j).text = cell.text

merged.save(OUT)
print("saved:", OUT)
print("files merged:", len(paths))
for p in paths:
    print(" -", p.split("/")[-1])
