const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat,
  BorderStyle, WidthType, ShadingType, HeadingLevel
} = require("docx");

// ---- 配色与字体 ----
const ACCENT = "2E7D5B";      // 主色（深青绿）
const DARK = "1A1A1A";        // 正文
const GRAY = "555555";        // 次要信息
const LIGHT_BG = "EAF3EF";    // 浅色底（用于头衔条）

const FONT_ASCII = "Arial";
const FONT_CJK = "Microsoft YaHei";

function run(text, opts = {}) {
  return new TextRun({
    text,
    font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_CJK },
    size: opts.size || 21,
    bold: opts.bold || false,
    color: opts.color || DARK,
  });
}

// 分节标题：带底部细线
function sectionTitle(text) {
  return new Paragraph({
    spacing: { before: 220, after: 100 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT, space: 2 },
    },
    children: [
      run(text, { size: 25, bold: true, color: ACCENT }),
    ],
  });
}

// 项目符号条目
function bullet(label, content) {
  const children = [];
  if (label) {
    children.push(run(label + "：", { bold: true, color: DARK }));
  }
  children.push(run(content));
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 60 },
    children,
  });
}

// 经历标题行（职位 + 右对齐时间/机构）
function jobLine(leftText, rightText) {
  return new Paragraph({
    spacing: { before: 80, after: 40 },
    children: [
      run(leftText, { bold: true, size: 22 }),
      new TextRun({
        text: rightText,
        font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_CJK },
        size: 21,
        color: GRAY,
      }),
    ],
    tabStops: [{ type: "right", position: 9000 }],
  });
}

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: "\u2022",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 360, hanging: 220 } } },
          },
        ],
      },
    ],
  },
  styles: {
    default: {
      document: {
        run: {
          font: { ascii: FONT_ASCII, hAnsi: FONT_ASCII, eastAsia: FONT_CJK },
          size: 21,
          color: DARK,
        },
        paragraph: { spacing: { line: 300 } },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 1000, right: 1150, bottom: 1000, left: 1150 },
        },
      },
      children: [
        // ===== 头部 =====
        new Paragraph({
          spacing: { after: 60 },
          children: [run("韦旖旎", { size: 48, bold: true, color: ACCENT })],
        }),
        new Paragraph({
          spacing: { after: 30 },
          children: [
            run("电话：13246601069", { size: 21, color: GRAY }),
            run("　|　", { size: 21, color: GRAY }),
            run("邮箱：a3331277658@163.com", { size: 21, color: GRAY }),
          ],
        }),
        new Paragraph({
          spacing: { after: 40 },
          children: [
            run("深圳职业技术大学", { size: 21, color: GRAY }),
            run("　|　", { size: 21, color: GRAY }),
            run("新材料与应用技术", { size: 21, color: GRAY }),
            run("　|　", { size: 21, color: GRAY }),
            run("2026级本科大一", { size: 21, color: GRAY }),
          ],
        }),

        // ===== 核心优势 =====
        sectionTitle("核心优势"),
        bullet("统筹与执行", "现任校志联秘书组小组长，熟悉志愿服务全流程运作，擅长幕后统筹、会议记录、物资排班与文档整理。"),
        bullet("数字化赋能", "具备优秀的自学能力，掌握 Python 基础语法与前端开发基础，擅长借助 AI 工具（Vibe Coding）快速搭建网页，能利用数字化工具优化活动宣传与数据管理。"),
        bullet("严谨与抗压", "经过化学实训训练，具备极强的规则意识、安全规范意识与细节把控能力；性格沉稳，能胜任高强度、需要耐心与责任心的后勤保障工作。"),

        // ===== 校园与志愿经历 =====
        sectionTitle("校园与志愿经历"),
        new Paragraph({
          spacing: { before: 60, after: 60 },
          shading: { fill: LIGHT_BG, type: ShadingType.CLEAR },
          children: [
            run("校学生志愿者联合会（校志联）秘书组小组长", { bold: true, size: 22 }),
            run("　|　青柠零碳协会秘书处小骨干", { bold: true, size: 22, color: ACCENT }),
          ],
        }),
        bullet("统筹协调", "带领小组完成日常志愿服务排班与人员调度，确保各项活动有序推进。"),
        bullet("文案与数据", "负责活动记录及志愿者时长的系统核对，做到数据零差错。"),
        bullet("内部建设", "作为\"慢热型内省者\"，擅长观察组员优势并合理分配任务，在团队内部起到稳定军心的\"粘合剂\"作用。"),

        // ===== 专业技能与特色项目 =====
        sectionTitle("专业技能与特色项目"),
        bullet("工具与效率", "掌握 Python 基础语法；熟悉前端基础技术（HTML/CSS）及 AI 辅助编程（Vibe Coding），独立开发过打字网站、桌宠，并实现 Wiki 百科的搭建。"),
        bullet("应用转化", "能快速为活动制作轻量级线上宣传页、资料库或自动化统计表格。"),
        bullet("理工科实训基础", "熟练掌握基础化学实验操作，规范完成实训项目，具备严谨的操作流程意识和数据记录习惯。"),
        bullet("语言能力", "英语基础扎实，能快速阅读英文文献与操作说明，并与人进行日常英语交流。"),

        // ===== 证书与竞赛 =====
        sectionTitle("证书与竞赛"),
        bullet("", "鸿蒙应用开发者基础认证"),

        // ===== 自我评价 =====
        sectionTitle("自我评价"),
        new Paragraph({
          spacing: { before: 40, after: 0 },
          children: [
            run("我是一名实干派：不追求站在聚光灯下，而致力于确保物资清点无误、人员排班合理、活动记录清晰。面对突发状况，我习惯先分析再行动；面对团队需求，我能借助自学的 AI 与编程工具快速提供解决方案。期望以严谨的态度和扎实的执行力，为社团志愿服务提供最坚实的后方保障。"),
          ],
        }),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync("/workspace/韦旖旎-简历.docx", buffer);
  console.log("OK: /workspace/韦旖旎-简历.docx");
});
