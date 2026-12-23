/**
 * 模板库：Obsidian 原生语法 + 常用 Obsidian 插件语法
 * ------------------------------------------------------------------
 * 1. OBSIDIAN      Obsidian 自带 Markdown 扩展：双链、嵌入、Callout、属性、块 ID、
 *                  注释、高亮、脚注、模板变量、Obsidian 内置网页嵌入语法等
 * 2. DATAVIEW      Dataview（DQL / dataviewjs / 行内查询）
 * 3. TEMPLATER     Templater（<% tp.* %>）
 * 4. TASKS         Tasks 插件（emoji 日期、优先级、查询块）
 * 5. KANBAN        Kanban 看板
 * 6. ADMONITION    Admonition 提示框
 * 7. EXCALIDRAW    Excalidraw 手绘
 * 8. METABIND      Meta Bind 表单
 * 9. BUTTONS       Buttons 按钮
 * 10. CHARTS       Obsidian Charts 图表
 * 11. CANVAS       Canvas 白板 JSON
 */
const t = (label, detail, body) => ({ label, detail, body });

/* ---------------------------- Obsidian 原生语法 ---------------------------- */

export const OBSIDIAN = [
	// 双链
	t("wikilink", "双链 [[笔记]]", "[[${1:笔记名}]]"),
	t("wikilinkalias", "双链带别名", "[[${1:笔记名}|${2:显示文字}]]"),
	t("linkheading", "链接到指定标题", "[[${1:笔记名}#${2:标题}]]"),
	t("linkblock", "链接到段落块", "[[${1:笔记名}#^${2:blockid}]]"),
	t("linksame", "链接到本文标题", "[[#${1:标题}]]"),
	// 嵌入
	t("embed", "嵌入笔记 ![[ ]]", "![[${1:笔记名}]]"),
	t("embedhead", "嵌入笔记指定标题", "![[${1:笔记名}#${2:标题}]]"),
	t("embedblock", "嵌入段落块", "![[${1:笔记名}#^${2:blockid}]]"),
	t("embedimg", "嵌入库内图片", "![[${1:附件/图片.png}]]"),
	t("embedimgsize", "嵌入图片并指定宽度", "![[${1:附件/图片.png}|${2:300}]]"),
	t("embedpdf", "嵌入 PDF 指定页", "![[${1:文档.pdf}#page=${2:1}]]"),
	t("embedaudio", "嵌入音频", "![[${1:附件/音频.mp3}]]"),
	t("embedvideo", "嵌入视频", "![[${1:附件/视频.mp4}]]"),
	t("embedcanvas", "嵌入白板 Canvas", "![[${1:白板.canvas}]]"),
	t("embedbase", "嵌入 Bases 表格", "![[${1:表格.base}]]"),
	t("extimg", "外链图片", "![${1:说明}](${2:https://example.com/a.png})"),
	t("extimgsize", "外链图片指定宽度", "![${1:说明}|${2:300}](${3:https://example.com/a.png})"),
	t("blockid", "段落块 ID（粘在段尾）", " ^${1:blockid}"),
	// 网页嵌入：Obsidian 内置语法（官方帮助：Embed web pages）
	t("iframe", "嵌入网页（内置 iframe）", '<iframe src="${1:https://example.com}"></iframe>'),
	t("iframesize", "嵌入网页并指定宽高", '<iframe src="${1:https://example.com}" width="${2:100%}" height="${3:600}"></iframe>'),
	t("youtube", "嵌入 YouTube（内置语法）", "![](${1:https://www.youtube.com/watch?v=VIDEO_ID})"),
	t("tweet", "嵌入推文 / X（内置语法）", "![](${1:https://x.com/user/status/STATUS_ID})"),
	t("bilibili", "嵌入 B 站（iframe 播放器）", '<iframe src="https://player.bilibili.com/player.html?bvid=${1:BV1xx411c7mD}&page=${2:1}" width="100%" height="${3:480}"></iframe>'),
	// 文本格式
	t("h1", "一级标题", "# ${1:标题}"),
	t("h2", "二级标题", "## ${1:标题}"),
	t("h3", "三级标题", "### ${1:标题}"),
	t("bold", "加粗", "**${1:文字}**"),
	t("italic", "斜体", "*${1:文字}*"),
	t("strike", "删除线", "~~${1:文字}~~"),
	t("highlight", "高亮 ==", "==${1:重点}=="),
	t("inlinecode", "行内代码", "`${1:code}`"),
	t("tag", "标签", "#${1:标签}"),
	t("nesttag", "嵌套标签", "#${1:父标签}/${2:子标签}"),
	t("comment", "行内注释 %% %%", "%%${1:注释内容}%%"),
	t("commentblock", "多行注释块", "%%\n${1:注释内容}\n%%"),
	t("quote", "引用块", "> ${1:引用内容}"),
	t("hr", "分隔线", "---"),
	t("list", "无序列表", "- ${1:条目}"),
	t("listnum", "有序列表", "1. ${1:条目}"),
	t("nestedlist", "嵌套列表", "- ${1:父项}\n\t- ${2:子项}"),
	t("task", "任务清单", "- [ ] ${1:待办}\n- [x] ${2:已完成}"),
	t("taskcustom", "自定义任务状态", "- [ ] ${1:待办}\n- [/] ${2:进行中}\n- [-] ${3:已取消}"),
	t("table", "表格", "| ${1:列 A} | ${2:列 B} |\n| --- | --- |\n| $0 |  |"),
	t("footnote", "脚注引用", "正文内容[^${1:1}]\n\n[^${1:1}]: ${2:脚注说明}"),
	t("mathinline", "行内公式 $…$", "$(${1:E=mc^2})$"),
	t("mathblock", "行间公式块", "$$\n${1:E = mc^2}\n$$"),
	t("mathalign", "多行对齐公式", "$$\n\\begin{aligned}\n\t${1:a} &= ${2:b} \\\\\n\t${3:c} &= ${4:d}\n\\end{aligned}\n$$"),
	t("mermaid", "mermaid 图块", "```mermaid\n${1:flowchart LR}\n\tA --> B\n```"),
	// Callout
	t("callout", "Callout 提示块", "> [!${1:note}] ${2:标题}\n> $0"),
	t("calloutfold", "Callout 可折叠（默认收起）", "> [!${1:note}]- ${2:标题}\n> $0"),
	t("calloutopen", "Callout 可折叠（默认展开）", "> [!${1:note}]+ ${2:标题}\n> $0"),
	t("calloutnested", "嵌套 Callout", "> [!${1:note}] ${2:外层}\n> > [!${3:tip}] ${4:内层}\n> > ${5:内容}"),
	t("callouttypes", "Callout 类型速查", "> [!note] 普通\n> [!tip] 提示\n> [!info] 信息\n> [!todo] 待办\n> [!success] 成功\n> [!question] 疑问\n> [!warning] 警告\n> [!failure] 失败\n> [!danger] 危险\n> [!bug] 缺陷\n> [!example] 示例\n> [!quote] 引用"),
	// 属性 / frontmatter
	t("frontmatter", "属性 frontmatter 骨架", "---\ntitle: ${1:标题}\ndate: ${2:2026-01-01}\ntags:\n  - ${3:标签}\naliases:\n  - ${4:别名}\n---\n"),
	t("fm-tags", "属性：标签", "tags:\n  - ${1:标签}"),
	t("fm-alias", "属性：别名", "aliases:\n  - ${1:别名}"),
	t("fm-css", "属性：自定义样式类", "cssclasses:\n  - ${1:自定义类}"),
	t("fm-date", "属性：日期", "${1:date}: ${2:2026-01-01}"),
	t("fm-check", "属性：勾选框", "${1:done}: false"),
	// 核心「模板」插件变量
	t("tplvar", "核心模板变量", "{{title}}\n{{date}} {{time}}\n{{date:YYYY-MM-DD}}"),
	// 常用 HTML
	t("details", "折叠块 details", "<details>\n<summary>${1:点开查看}</summary>\n\n${2:内容}\n\n</details>"),
	t("center", "居中文字", '<div align="center">${1:居中内容}</div>'),
];

/** Callout 类型（输入 > [! 时直接补全类型名） */
export const CALLOUT_TYPES = [
	{ name: "note", zh: "普通笔记（蓝色）" },
	{ name: "abstract", zh: "摘要 / summary / tldr" },
	{ name: "info", zh: "信息" },
	{ name: "todo", zh: "待办" },
	{ name: "tip", zh: "提示 / hint / important" },
	{ name: "success", zh: "成功 / check / done" },
	{ name: "question", zh: "疑问 / help / faq" },
	{ name: "warning", zh: "警告 / caution / attention" },
	{ name: "failure", zh: "失败 / fail / missing" },
	{ name: "danger", zh: "危险 / error" },
	{ name: "bug", zh: "缺陷" },
	{ name: "example", zh: "示例" },
	{ name: "quote", zh: "引用 / cite" },
];

/* ------------------------------- Dataview ------------------------------- */

export const DATAVIEW = [
	t("table", "TABLE 表格查询", 'TABLE ${1:file.mtime} AS "修改时间", ${2:file.tags} AS "标签"\nFROM "${3:文件夹}"\nWHERE ${4:!completed}\nSORT ${1:file.mtime} DESC\nLIMIT ${5:20}'),
	t("table-no-id", "TABLE WITHOUT ID", 'TABLE WITHOUT ID file.link AS "笔记", ${1:file.mtime} AS "修改时间"\nFROM "${2:文件夹}"\nSORT ${1:file.mtime} DESC'),
	t("list", "LIST 列表查询", 'LIST FROM "${1:文件夹}"\nWHERE ${2:file.mtime >= date(today) - dur(7 days)}\nSORT file.mtime DESC'),
	t("task", "TASK 任务查询", 'TASK\nFROM "${1:文件夹}"\nWHERE !completed\nGROUP BY ${2:file.link}'),
	t("calendar", "CALENDAR 日历查询", "CALENDAR ${1:file.mtime}\nFROM \"${2:文件夹}\""),
	t("from", "FROM 来源", 'FROM "${1:文件夹}"'),
	t("from-tag", "FROM 标签来源", "FROM #${1:标签}"),
	t("from-and", "FROM 多来源 AND / -排除", 'FROM "${1:文件夹}" AND -"${2:归档}" AND #${3:项目}'),
	t("where", "WHERE 条件", "WHERE ${1:!completed} AND ${2:file.name != this.file.name}"),
	t("where-date", "WHERE 最近 7 天", "WHERE file.mtime >= date(today) - dur(7 days)"),
	t("where-contains", "WHERE contains 包含", 'WHERE contains(${1:string(file.tags)}, "${2:标签}")'),
	t("sort", "SORT 排序", "SORT ${1:file.mtime} DESC, ${2:file.name} ASC"),
	t("groupby", "GROUP BY 分组", "GROUP BY ${1:file.folder}"),
	t("flatten", "FLATTEN 展开", "FLATTEN ${1:file.tasks} AS task"),
	t("limit", "LIMIT 限制", "LIMIT ${1:20}"),
	t("date-helper", "日期函数 date() / dur()", 'date(today) - dur(${1:7} days)'),
	t("link-helper", "link() / choice()", '${1:choice}(${2:done}, "✅", "⬜")'),
	t("inline", "行内查询 `= …`", "`= ${1:this.file.name}`"),
	t("inline-date", "行内日期 `= date(today)`", "`= date(today)`"),
	t("dataviewjs", "dataviewjs 脚本块", "```dataviewjs\ndv.table(\n  [\"笔记\", \"修改时间\"],\n  dv.pages('\"${1:文件夹}\"').map((p) => [p.file.link, p.file.mtime])\n)\n```"),
	t("dv-pages", "dv.pages 遍历", 'dv.pages(\'"${1:文件夹}"\').where((p) => ${2:p.completed}).sort((p) => p.file.mtime, "desc")'),
	t("dv-list", "dv.list 列表", "dv.list(dv.pages('\"${1:文件夹}\"').limit(${2:10}).file.link)"),
];

/* ------------------------------- Templater ------------------------------- */

export const TEMPLATER = [
	t("tp.date.now", "当前日期 tp.date.now()", '<% tp.date.now("YYYY-MM-DD") %>'),
	t("tp.date.time", "当前时间 tp.date.now(时间)", '<% tp.date.now("HH:mm") %>'),
	t("tp.date.offset", "偏移日期（明天 / 昨天）", '<% tp.date.now("YYYY-MM-DD", ${1:1}) %>'),
	t("tp.date.tomorrow", "明天 tp.date.tomorrow()", '<% tp.date.tomorrow("YYYY-MM-DD") %>'),
	t("tp.date.yesterday", "昨天 tp.date.yesterday()", '<% tp.date.yesterday("YYYY-MM-DD") %>'),
	t("tp.file.title", "笔记标题 tp.file.title", "<% tp.file.title %>"),
	t("tp.file.path", "笔记路径 tp.file.path()", "<% tp.file.path(true) %>"),
	t("tp.file.folder", "所在文件夹 tp.file.folder()", "<% tp.file.folder(true) %>"),
	t("tp.file.creation", "创建时间 tp.file.creation_date()", '<% tp.file.creation_date("YYYY-MM-DD HH:mm") %>'),
	t("tp.file.modified", "修改时间 tp.file.last_modified_date()", '<% tp.file.last_modified_date("YYYY-MM-DD HH:mm") %>'),
	t("tp.file.cursor", "光标位置 tp.file.cursor()", "<% tp.file.cursor(${1:1}) %>"),
	t("tp.file.include", "嵌入另一篇笔记 tp.file.include()", '<% tp.file.include("[[${1:模板名}]]") %>'),
	t("tp.file.create_new", "按模板新建笔记 tp.file.create_new()", '<% await tp.file.create_new(tp.file.find_tfile("${1:模板名}"), "${2:标题}", true, "${3:文件夹}") %>'),
	t("tp.file.move", "移动当前笔记 tp.file.move()", '<% await tp.file.move("${1:文件夹}/${2:新名称}") %>'),
	t("tp.system.prompt", "弹窗输入 tp.system.prompt()", '<% await tp.system.prompt("${1:请输入}", "${2:默认值}") %>'),
	t("tp.system.suggester", "弹窗单选 tp.system.suggester()", '<% await tp.system.suggester(["${1:选项 A}", "${2:选项 B}"], ["${3:a}", "${4:b}"]) %>'),
	t("tp.system.clipboard", "读剪贴板 tp.system.clipboard()", "<% await tp.system.clipboard() %>"),
	t("tp.web.daily_quote", "每日一句 tp.web.daily_quote()", "<% await tp.web.daily_quote() %>"),
	t("tp.web.random_picture", "随机图片 tp.web.random_picture()", '<% await tp.web.random_picture("${1:800x400}", "${2:cat}") %>'),
	t("tp.frontmatter", "读取属性 tp.frontmatter", "<% tp.frontmatter.${1:tags} %>"),
	t("tp.javascript", "JS 执行块 <%* %>", "<%*\n\tconst ${1:name} = ${2:tp.file.title};\n\ttR += ${1:name};\n%>"),
	t("tp.if", "条件判断", '<%* if (${1:tp.file.title.includes("草稿")}) { %>\n${2:草稿处理}\n<%* } %>'),
	t("tp.comment", "Templater 注释", "<%# ${1:注释内容} %>"),
];

/* -------------------------------- Tasks -------------------------------- */

export const TASKS = [
	t("due", "任务 + 截止日期 📅", "- [ ] ${1:任务描述} 📅 ${2:2026-01-01}"),
	t("scheduled", "任务 + 计划日期 ⏳", "- [ ] ${1:任务描述} ⏳ ${2:2026-01-01}"),
	t("start", "任务 + 开始日期 🛫", "- [ ] ${1:任务描述} 🛫 ${2:2026-01-01}"),
	t("created", "任务 + 创建日期 ➕", "- [ ] ${1:任务描述} ➕ ${2:2026-01-01}"),
	t("done-date", "已完成任务 + 完成日期 ✅", "- [x] ${1:任务描述} ✅ ${2:2026-01-02}"),
	t("cancelled", "已取消任务 ❌", "- [-] ${1:任务描述} ❌ ${2:2026-01-02}"),
	t("recur", "循环任务 🔁", "- [ ] ${1:任务描述} 🔁 every ${2:week} 📅 ${3:2026-01-01}"),
	t("recur-done", "完成后重置循环", "- [ ] ${1:任务描述} 🔁 every ${2:week} when done 📅 ${3:2026-01-01}"),
	t("priority", "优先级（高 / 中 / 低）", "- [ ] ${1:任务描述} ⏫\n- [ ] ${2:任务描述} 🔼\n- [ ] ${3:任务描述} 🔽"),
	t("highest", "最高 / 最低优先级", "- [ ] ${1:任务描述} 🔺\n- [ ] ${2:任务描述} ⏬"),
	t("id", "任务 ID 与依赖", "- [ ] ${1:前置任务} 🆔 ${2:abc123}\n- [ ] ${3:后续任务} ⛔ ${2:abc123}"),
	t("full", "完整任务字段示例", "- [ ] ${1:任务描述} ⏫ 🔁 every week ➕ ${2:2026-01-01} 🛫 ${2:2026-01-01} ⏳ ${3:2026-01-05} 📅 ${4:2026-01-07} 🆔 ${5:task1}"),
	t("query", "Tasks 查询块", "```tasks\nnot done\npath does not include ${1:模板}\ndue before ${2:next week}\nsort by due\ngroup by priority\nlimit ${3:20}\n```"),
	t("query-done", "Tasks 查询已完成", "```tasks\ndone\nhappens in the last ${1:7} days\nsort by done reverse\n```"),
	t("query-filter", "Tasks 常用筛选", "```tasks\nnot done\nis recurring\npriority is high\npath includes ${1:项目}\n```"),
];

/* -------------------------------- Kanban -------------------------------- */

export const KANBAN = [
	t("board", "看板骨架（frontmatter + 三列）", "---\nkanban-plugin: board\n---\n\n## ${1:待办}\n\n- [ ] ${2:卡片一}\n- [ ] ${3:卡片二}\n\n## ${4:进行中}\n\n- [ ] ${5:卡片三}\n\n## ${6:已完成}\n\n- [x] ${7:卡片四}\n"),
	t("frontmatter", "看板 frontmatter", "---\nkanban-plugin: board\n---"),
	t("column", "看板列", "## ${1:列名}\n"),
	t("card", "看板卡片", "- [ ] ${1:卡片内容}"),
	t("card-done", "看板已完成卡片", "- [x] ${1:卡片内容}"),
	t("archive", "看板归档区", "***\n\n## Archive\n\n- [ ] ${1:归档卡片}"),
	t("date", "日期字段（日期插件）", "📅 ${1:2026-01-01}"),
];

/* ------------------------------ Admonition ------------------------------ */

export const ADMONITION = [
	t("note", "Admonition 提示框", "```ad-${1:note}\ntitle: ${2:标题}\n${3:内容}\n```"),
	t("collapse", "Admonition 可折叠", "```ad-${1:note}\ncollapse: ${2:open}\ntitle: ${3:标题}\n${4:内容}\n```"),
	t("forbid", "Admonition 禁止折叠", "```ad-${1:warning}\ncollapse: none\ntitle: ${2:标题}\n${3:内容}\n```"),
	t("notitle", "Admonition 不要标题", "```ad-${1:note}\nno-title\n${2:内容}\n```"),
	t("icon", "Admonition 自定义图标与颜色", "```ad-${1:tip}\ntitle: ${2:标题}\nicon: ${3:pencil}\ncolor: ${4:200, 30, 30}\n${5:内容}\n```"),
	t("adjacent", "Admonition 相邻嵌套", "```ad-note\ntitle: 外框\n\n```ad-tip\ntitle: 内框\n内容\n```\n```"),
	t("types", "Admonition 类型速查", "```ad-note\nnote / abstract / info / todo / tip / success\nquestion / warning / failure / danger / bug / example / quote\n```"),
	t("callout", "Callout 与 Admonition 转换", "> [!${1:note}] ${2:标题}\n> ${3:内容}"),
];

/* ------------------------------ Excalidraw ------------------------------ */

export const EXCALIDRAW = [
	t("embed", "嵌入 Excalidraw 绘图", "![[${1:绘图.excalidraw}]]"),
	t("embed-size", "嵌入并指定尺寸", "![[${1:绘图.excalidraw}|${2:600}]]"),
	t("embed-group", "嵌入分组", "![[${1:绘图.excalidraw}#^group=${2:groupid}]]"),
	t("link", "链接到绘图", "[[${1:绘图.excalidraw}]]"),
	t("new", "新建绘图链接", "[[${1:新绘图}.excalidraw]]"),
	t("embed-svg", "嵌入导出的 SVG", "![[${1:绘图.excalidraw}.svg]]"),
];

/* ------------------------------- Meta Bind ------------------------------- */

export const METABIND = [
	t("input-text", "文本输入 INPUT[text]", "`INPUT[text:${1:属性名}]`"),
	t("input-text-ph", "带占位提示的文本输入", "`INPUT[text(placeholder(${2:请输入})):${1:属性名}]`"),
	t("input-number", "数字输入 INPUT[number]", "`INPUT[number:${1:数量}]`"),
	t("input-slider", "滑块 INPUT[slider]", "`INPUT[slider(minValue(${2:0}), maxValue(${3:100})):${1:进度}]`"),
	t("input-select", "下拉选择 INPUT[select]", "`INPUT[select(option(${2:选项 A}), option(${3:选项 B})):${1:状态}]`"),
	t("input-toggle", "开关 INPUT[toggle]", "`INPUT[toggle:${1:已完成}]`"),
	t("input-date", "日期选择 INPUT[datePicker]", "`INPUT[datePicker:${1:截止日期}]`"),
	t("view", "只读展示 VIEW", "`VIEW[{${1:属性名}}]`"),
	t("view-calc", "VIEW 表达式", "`VIEW[{${1:数量}} * ${2:2}]`"),
	t("button", "按钮引用 BUTTON", "`BUTTON[${1:button-id}]`"),
	t("button-block", "meta-bind-button 代码块", "```meta-bind-button\nlabel: ${1:按钮文字}\nicon: ${2:pencil}\nstyle: primary\nactions:\n  - type: command\n    command: ${3:命令 id}\n```"),
	t("button-update", "按钮：更新属性", "```meta-bind-button\nlabel: ${1:标记完成}\nstyle: primary\nactions:\n  - type: updateMetadata\n    bindTarget: ${2:done}\n    evaluate: false\n    value: \"true\"\n```"),
	t("button-link", "按钮：打开链接", "```meta-bind-button\nlabel: ${1:打开}\nstyle: default\nactions:\n  - type: openLink\n    link: ${2:https://example.com}\n```"),
	t("embed", "meta-bind-embed 内嵌表单", "```meta-bind-embed\n[[${1:表单笔记}]]\n```"),
];

/* -------------------------------- Buttons -------------------------------- */

export const BUTTONS = [
	t("template", "按钮：按模板新建", "```button\nname ${1:新建日记}\ntype note\naction ${2:模板名}\n```"),
	t("append", "按钮：追加模板", "```button\nname ${1:追加内容}\ntype append template\naction ${2:模板名}\n```"),
	t("prepend", "按钮：前置模板", "```button\nname ${1:前置内容}\ntype prepend template\naction ${2:模板名}\n```"),
	t("command", "按钮：执行命令", "```button\nname ${1:执行命令}\ntype command\naction ${2:命令 id}\n```"),
	t("link", "按钮：打开链接", "```button\nname ${1:打开链接}\ntype link\naction ${2:https://example.com}\n```"),
	t("line", "按钮：插入一行", "```button\nname ${1:插入一行}\ntype line\naction ${2:文本内容}\n```"),
];

/* ----------------------------- Obsidian Charts ----------------------------- */

export const CHARTS = [
	t("line", "折线图 line", "```chart\ntype: line\nlabels: [${1:一月}, ${2:二月}, ${3:三月}]\nseries:\n  - title: ${4:系列 1}\n    data: [${5:10}, ${6:20}, ${7:30}]\nbeginAtZero: true\n```"),
	t("bar", "柱状图 bar", "```chart\ntype: bar\nlabels: [${1:A}, ${2:B}, ${3:C}]\nseries:\n  - title: ${4:销售额}\n    data: [${5:12}, ${6:19}, ${7:8}]\nbeginAtZero: true\n```"),
	t("pie", "饼图 pie", "```chart\ntype: pie\nlabels: [${1:分类 A}, ${2:分类 B}, ${3:分类 C}]\nseries:\n  - title: ${4:占比}\n    data: [${5:30}, ${6:50}, ${7:20}]\n```"),
	t("doughnut", "环形图 doughnut", "```chart\ntype: doughnut\nlabels: [${1:完成}, ${2:未完成}]\nseries:\n  - title: ${3:进度}\n    data: [${4:70}, ${5:30}]\n```"),
	t("radar", "雷达图 radar", "```chart\ntype: radar\nlabels: [${1:维度 A}, ${2:维度 B}, ${3:维度 C}]\nseries:\n  - title: ${4:能力}\n    data: [${5:3}, ${6:4}, ${7:2}]\n```"),
	t("multi", "多系列图表", "```chart\ntype: line\nlabels: [${1:Q1}, ${2:Q2}, ${3:Q3}, ${4:Q4}]\nseries:\n  - title: ${5:收入}\n    data: [${6:10}, ${7:15}, ${8:20}, ${9:25}]\n  - title: ${10:成本}\n    data: [${11:8}, ${12:10}, ${13:14}, ${14:16}]\ntension: 0.3\nlegend: true\n```"),
	t("options", "图表常用选项", "width: ${1:80%}\nheight: ${2:300px}\nbeginAtZero: true\nlegend: ${3:true}\ntension: ${4:0.3}"),
];

/* ------------------------------ JSON Canvas ------------------------------ */

export const CANVAS = [
	t("canvas", "Canvas 文件骨架", '{\n  "nodes": [\n    { "id": "${1:node1}", "type": "text", "text": "${2:内容}", "x": 0, "y": 0, "width": 250, "height": 60 }\n  ],\n  "edges": []\n}'),
	t("text", "文本节点", '{ "id": "${1:id}", "type": "text", "text": "${2:内容}", "x": ${3:0}, "y": ${4:0}, "width": ${5:250}, "height": ${6:60} }'),
	t("file", "文件节点", '{ "id": "${1:id}", "type": "file", "file": "${2:笔记.md}", "x": ${3:0}, "y": ${4:0}, "width": ${5:250}, "height": ${6:60} }'),
	t("link", "网页节点", '{ "id": "${1:id}", "type": "link", "url": "${2:https://example.com}", "x": ${3:0}, "y": ${4:0}, "width": ${5:250}, "height": ${6:60} }'),
	t("group", "分组节点", '{ "id": "${1:id}", "type": "group", "label": "${2:分组名}", "x": ${3:-20}, "y": ${4:-20}, "width": ${5:600}, "height": ${6:300} }'),
	t("edge", "连线", '{ "id": "${1:e1}", "fromNode": "${2:node1}", "fromSide": "right", "toNode": "${3:node2}", "toSide": "left", "label": "${4:连线}" }'),
];

/* ---------------------------------------------------------------------------
 * 插件纯代码块模板（body 只写围栏内部正文，由 templates.js 根据 fence 自动包围栏）
 * 用于 `/` 斜杠代码块列表、代码围栏内自动补全和 `@@` 搜索。
 * 与上面的“行内语法组”分开，避免把行内查询包进围栏造成嵌套。
 * ------------------------------------------------------------------------- */

export const DATAVIEW_CODE = [
	t("table", "TABLE 表格查询", 'TABLE ${1:file.mtime} AS "修改时间", ${2:file.tags} AS "标签"\nFROM "${3:文件夹}"\nWHERE ${4:!completed}\nSORT ${1:file.mtime} DESC\nLIMIT ${5:20}'),
	t("list", "LIST 列表查询", 'LIST FROM "${1:文件夹}"\nWHERE ${2:file.mtime >= date(today) - dur(7 days)}\nSORT file.mtime DESC'),
	t("task", "TASK 任务查询", 'TASK\nFROM "${1:文件夹}"\nWHERE !completed\nGROUP BY ${2:file.link}'),
	t("calendar", "CALENDAR 日历查询", 'CALENDAR ${1:file.mtime}\nFROM "${2:文件夹}"'),
	t("from", "FROM 来源", 'FROM "${1:文件夹}"'),
	t("where", "WHERE 条件", "WHERE ${1:!completed} AND ${2:file.name != this.file.name}"),
	t("sort", "SORT 排序", "SORT ${1:file.mtime} DESC, ${2:file.name} ASC"),
];

export const DATAVIEWJS_CODE = [
	t("table", "dv.table 表格", 'dv.table(\n  ["笔记", "修改时间"],\n  dv.pages(\'\"${1:文件夹}\"\')\n    .sort((p) => p.file.mtime, "desc")\n    .limit(${2:20})\n    .map((p) => [p.file.link, p.file.mtime])\n)'),
	t("list", "dv.list 列表", 'dv.list(dv.pages(\'\"${1:文件夹}\"\').limit(${2:10}).file.link)'),
	t("task", "dv.taskList 任务", 'dv.taskList(dv.pages(\'\"${1:文件夹}\"\').file.tasks.where((x) => !x.completed))'),
	t("paragraph", "dv.paragraph 文本", 'dv.paragraph("当前文件夹：" + dv.current().file.folder)'),
];

export const TASKS_CODE = [
	t("not-done", "未完成任务", "not done\nsort by due\ngroup by priority\nlimit ${1:20}"),
	t("done", "已完成任务", "done\nhappens in the last ${1:7} days\nsort by done reverse"),
	t("recurring", "循环任务", "not done\nis recurring\nsort by due"),
	t("high", "高优先级任务", "not done\npriority is high\npath includes ${1:项目}"),
	t("filter", "常用筛选", "not done\npath does not include ${1:模板}\ndue before ${2:next week}"),
];

export const ADMONITION_CODE = [
	t("note", "note 提示框", "title: ${1:标题}\n${2:内容}"),
	t("tip", "tip 提示框", "title: ${1:标题}\nicon: ${2:pencil}\n${3:内容}"),
	t("warning", "warning 警告框", "title: ${1:标题}\ncolor: ${2:200, 30, 30}\n${3:内容}"),
	t("collapse", "可折叠提示框", "collapse: ${1:open}\ntitle: ${2:标题}\n${3:内容}"),
	t("notitle", "无标题提示框", "no-title\n${1:内容}"),
];

export const CHARTS_CODE = [
	t("bar", "柱状图配置", "type: bar\nlabels: [${1:A}, ${2:B}, ${3:C}]\nseries:\n  - title: ${4:销售额}\n    data: [${5:12}, ${6:19}, ${7:8}]\nbeginAtZero: true"),
	t("line", "折线图配置", "type: line\nlabels: [${1:一月}, ${2:二月}, ${3:三月}]\nseries:\n  - title: ${4:系列 1}\n    data: [${5:10}, ${6:20}, ${7:30}]\nbeginAtZero: true"),
	t("pie", "饼图配置", "type: pie\nlabels: [${1:分类 A}, ${2:分类 B}, ${3:分类 C}]\nseries:\n  - title: ${4:占比}\n    data: [${5:30}, ${6:50}, ${7:20}]"),
	t("doughnut", "环形图配置", "type: doughnut\nlabels: [${1:完成}, ${2:未完成}]\nseries:\n  - title: ${3:进度}\n    data: [${4:70}, ${5:30}]"),
	t("radar", "雷达图配置", "type: radar\nlabels: [${1:维度 A}, ${2:维度 B}, ${3:维度 C}]\nseries:\n  - title: ${4:能力}\n    data: [${5:3}, ${6:4}, ${7:2}]"),
	t("multi", "多系列图表", "type: line\nlabels: [${1:Q1}, ${2:Q2}, ${3:Q3}, ${4:Q4}]\nseries:\n  - title: ${5:收入}\n    data: [${6:10}, ${7:15}, ${8:20}, ${9:25}]\n  - title: ${10:成本}\n    data: [${11:8}, ${12:10}, ${13:14}, ${14:16}]\ntension: 0.3\nlegend: true"),
	t("options", "图表常用选项", "width: ${1:80%}\nheight: ${2:300px}\nbeginAtZero: true\nlegend: ${3:true}\ntension: ${4:0.3}"),
];