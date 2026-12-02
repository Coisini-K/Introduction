const text = (key, label, required = true) => ({
  key,
  label,
  required,
  type: "text",
});
const area = (key, label, required = true) => ({
  key,
  label,
  required,
  type: "textarea",
});
const list = (key, label) => ({ key, label, required: true, type: "list" });

export const editorSchema = {
  profile: {
    label: "个人名片",
    singleton: true,
    fields: [
      text("name", "姓名"),
      text("role", "专业方向"),
      text("tagline", "一句话介绍"),
      area("summary", "个人简介"),
      list("identities", "身份标签（每行一项）"),
      { ...text("email", "联系邮箱"), type: "email" },
      text("phone", "联系电话"),
      text("location", "所在地"),
    ],
  },
  focusCards: {
    label: "首页能力",
    fields: [text("title", "能力标题"), area("detail", "能力描述")],
  },
  projects: {
    label: "项目经验",
    fields: [
      text("name", "项目名称"),
      text("period", "项目时间"),
      text("subtitle", "项目概述"),
      area("description", "项目背景"),
      list("highlights", "项目亮点（每行一项）"),
      list("stack", "技术栈（每行一项）"),
      { ...text("url", "项目访问地址（可选）", false), type: "url" },
    ],
  },
  aiCapabilities: {
    label: "AI 工程",
    fields: [
      text("title", "能力名称"),
      area("detail", "能力描述"),
      list("tags", "技术标签（每行一项）"),
    ],
  },
  skillGroups: {
    label: "专业技能",
    fields: [text("title", "技能方向"), list("items", "技能内容（每行一项）")],
  },
  courses: {
    label: "主修课程",
    fields: [
      text("title", "课程分类"),
      list("items", "课程名称（每行一门）"),
      area("detail", "学习方向"),
    ],
  },
  education: {
    label: "教育与服役经历",
    fields: [
      text("period", "起止时间"),
      text("school", "学校或单位"),
      text("level", "学历、专业或身份"),
      list("details", "经历描述（每行一项）"),
    ],
  },
  campus: {
    label: "校园经历",
    fields: [
      text("period", "时间或学习阶段"),
      text("title", "经历标题"),
      text("role", "职务或角色"),
      area("detail", "经历描述"),
      list("tags", "关键词（每行一项）"),
    ],
  },
  experienceMeta: {
    label: "工作单位",
    singleton: true,
    fields: [
      text("period", "任职时间"),
      text("company", "公司名称"),
      text("role", "岗位方向"),
    ],
  },
  experience: {
    label: "工作经历",
    fields: [text("title", "工作成果标题"), area("detail", "职责与成果")],
  },
  honors: {
    label: "荣誉档案",
    fields: [
      text("title", "荣誉名称"),
      text("year", "获奖年份"),
      text("level", "奖项等级"),
      text("category", "所属领域"),
      text("subtitle", "赛事或荣誉说明"),
      { ...text("file", "证书图片地址（HTTPS，可选）", false), type: "url" },
    ],
  },
  aboutPoints: {
    label: "自我评价",
    fields: [text("title", "评价维度"), area("detail", "评价内容")],
  },
};

export function safeWebUrl(value) {
  try {
    const parsed = new URL(value);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

export function validateEntry(section, values) {
  const schema = editorSchema[section];
  if (!schema) throw new Error("无法识别的内容模块。");
  const result = {};
  for (const field of schema.fields) {
    const raw = String(values[field.key] ?? "").trim();
    if (field.required && !raw) throw new Error(`请填写${field.label}。`);
    if (raw.length > 6000)
      throw new Error(`${field.label}过长，请控制在 6000 字以内。`);
    if (field.type === "url" && raw && !safeWebUrl(raw))
      throw new Error("请输入有效的 http 或 https 地址。");
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw))
      throw new Error("请输入有效的邮箱地址。");
    result[field.key] =
      field.type === "list"
        ? [
            ...new Set(
              raw
                .split(/\r?\n/)
                .map((x) => x.trim())
                .filter(Boolean),
            ),
          ]
        : raw;
    if (field.type === "list" && result[field.key].length > 40)
      throw new Error("单个列表最多支持 40 项。");
  }
  if (section === "honors") {
    if (
      !/^\d{4}$/.test(result.year) ||
      +result.year < 1950 ||
      +result.year > 2100
    )
      throw new Error("请填写有效的四位获奖年份。");
    if (result.file && !result.file.startsWith("https://"))
      throw new Error("证书图片请使用 HTTPS 地址。");
    result.year = Number(result.year);
  }
  return result;
}
