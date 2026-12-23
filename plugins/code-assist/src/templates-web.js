/**
 * 模板库：网页 / 样式 / 笔记 / 配置
 * 这里集中处理「插入网页视频、嵌入页面」这类 HTML，以及 Obsidian 笔记里常用的 Markdown 结构。
 */
const t = (label, detail, body) => ({ label, detail, body });

/* -------------------------------- HTML -------------------------------- */

export const HTML = [
	t("html5", "HTML5 骨架", '<!doctype html>\n<html lang="zh-CN">\n<head>\n\t<meta charset="utf-8" />\n\t<meta name="viewport" content="width=device-width, initial-scale=1" />\n\t<title>${1:标题}</title>\n</head>\n<body>\n\t$0\n</body>\n</html>'),
	t("div", "div 容器", '<div class="${1:wrap}">\n\t$0\n</div>'),
	t("a", "链接", '<a href="${1:url}" target="_blank" rel="noopener">${2:text}</a>'),
	t("img", "图片", '<img src="${1:url}" alt="${2:alt}" loading="lazy" />'),
	t("video", "视频（本地 / 直链）", '<video src="${1:video.mp4}" controls preload="metadata" poster="${2:封面.jpg}" style="width:100%;max-width:${3:960}px;border-radius:8px">\n\t你的浏览器不支持 video 标签。\n</video>'),
	t("videosrc", "视频 + 多格式 source", '<video controls preload="metadata" style="width:100%">\n\t<source src="${1:video.webm}" type="video/webm" />\n\t<source src="${2:video.mp4}" type="video/mp4" />\n\t<track kind="subtitles" src="${3:sub.vtt}" srclang="zh" label="中文" default />\n</video>'),
	t("audio", "音频", '<audio src="${1:audio.mp3}" controls preload="metadata"></audio>'),
	t("picture", "响应式图片 picture", '<picture>\n\t<source srcset="${1:image.avif}" type="image/avif" />\n\t<source srcset="${2:image.webp}" type="image/webp" />\n\t<img src="${3:image.jpg}" alt="${4:说明}" loading="lazy" />\n</picture>'),
	t("figure", "图片 + 图注", '<figure>\n\t<img src="${1:url}" alt="${2:说明}" loading="lazy" />\n\t<figcaption>${3:图注}</figcaption>\n</figure>'),
	t("details", "折叠块 details", '<details>\n\t<summary>${1:点开查看}</summary>\n\t$0\n</details>'),
	t("dialog", "dialog 弹窗", '<dialog id="${1:dlg}">\n\t<form method="dialog">\n\t\t<p>${2:内容}</p>\n\t\t<button value="ok">确定</button>\n\t</form>\n</dialog>\n<button onclick="document.getElementById(\'${1:dlg}\').showModal()">打开</button>'),
	t("table", "表格", "<table>\n\t<thead>\n\t\t<tr><th>${1:列}</th></tr>\n\t</thead>\n\t<tbody>\n\t\t<tr><td>$0</td></tr>\n\t</tbody>\n</table>"),
	t("form", "表单", '<form action="${1:/submit}" method="post">\n\t<label>${2:名称}<input type="text" name="${3:name}" required /></label>\n\t<button type="submit">提交</button>\n</form>'),
	t("input", "输入框组", '<input type="${1:text}" name="${2:name}" placeholder="${3:请输入}" />'),
	t("select", "下拉选择", '<select name="${1:name}">\n\t<option value="${2:a}">${3:选项 A}</option>\n\t<option value="${4:b}">${5:选项 B}</option>\n</select>'),
	t("textarea", "多行文本", '<textarea name="${1:content}" rows="${2:6}" placeholder="${3:请输入}"></textarea>'),
	t("ul", "列表", "<ul>\n\t<li>${1:item}</li>\n</ul>"),
	t("layout", "语义布局", '<header>${1:页头}</header>\n<nav>${2:导航}</nav>\n<main>\n\t$0\n</main>\n<footer>${3:页脚}</footer>'),
	t("script", "script 标签", '<script src="${1:app.js}" defer></script>'),
	t("module", "ES module 脚本", '<script type="module">\n\timport { ${1:init} } from "./${2:app.js}";\n\t${1:init}();\n</script>'),
	t("style", "内联 style", "<style>\n\t${1:.wrap} {\n\t\t$0\n\t}\n</style>"),
	t("svg", "内联 SVG", '<svg viewBox="0 0 ${1:100} ${2:100}" width="${1:100}" height="${2:100}" xmlns="http://www.w3.org/2000/svg">\n\t$0\n</svg>'),
	t("canvas", "canvas", '<canvas id="${1:cv}" width="${2:800}" height="${3:450}"></canvas>'),
];

/* -------------------------------- CSS -------------------------------- */

export const CSS = [
	t("flex", "flex 居中", "display: flex;\nalign-items: center;\njustify-content: center;"),
	t("flexbetween", "两端对齐", "display: flex;\nalign-items: center;\njustify-content: space-between;\ngap: ${1:12}px;"),
	t("flexcol", "纵向 flex", "display: flex;\nflex-direction: column;\ngap: ${1:12}px;"),
	t("grid", "grid 布局", "display: grid;\ngrid-template-columns: repeat(${1:3}, 1fr);\ngap: ${2:16px};"),
	t("gridauto", "自适应网格", "display: grid;\ngrid-template-columns: repeat(auto-fit, minmax(${1:240px}, 1fr));\ngap: ${2:16px};"),
	t("center", "绝对居中", "position: absolute;\ntop: 50%;\nleft: 50%;\ntransform: translate(-50%, -50%);"),
	t("sticky", "吸顶", "position: sticky;\ntop: ${1:0};\nz-index: ${2:10};"),
	t("var", "CSS 变量", "var(--${1:color})"),
	t("theme", "主题变量", ":root {\n\t--${1:bg}: ${2:#ffffff};\n\t--${3:text}: ${4:#1f2328};\n}\n\n@media (prefers-color-scheme: dark) {\n\t:root {\n\t\t--${1:bg}: ${5:#16181d};\n\t}\n}"),
	t("media", "媒体查询", "@media (max-width: ${1:768px}) {\n\t$0\n}"),
	t("container", "容器查询", "@container (min-width: ${1:480px}) {\n\t$0\n}"),
	t("ellipsis", "单行省略", "overflow: hidden;\nwhite-space: nowrap;\ntext-overflow: ellipsis;"),
	t("clamp", "多行省略", "display: -webkit-box;\n-webkit-line-clamp: ${1:2};\n-webkit-box-orient: vertical;\noverflow: hidden;"),
	t("fluid", "流式字号 clamp", "font-size: clamp(${1:14px}, ${2:1.2vw} + ${3:10px}, ${4:20px});"),
	t("aspect", "固定比例", "aspect-ratio: ${1:16} / ${2:9};"),
	t("objectfit", "图片裁切填充", "width: 100%;\nheight: ${1:200px};\nobject-fit: cover;\nobject-position: center;"),
	t("anim", "关键帧动画", "@keyframes ${1:fade} {\n\tfrom { opacity: 0; transform: translateY(${2:8px}); }\n\tto { opacity: 1; transform: none; }\n}\n\n.${3:box} {\n\tanimation: ${1:fade} ${4:0.3}s ease-out both;\n}"),
	t("transition", "过渡", "transition: ${1:all} ${2:0.2}s ${3:ease};"),
	t("glass", "玻璃拟态", "background: rgba(255, 255, 255, 0.08);\nbackdrop-filter: blur(${1:12}px);\nborder: 1px solid rgba(255, 255, 255, 0.16);\nborder-radius: ${2:12}px;"),
	t("gradient", "渐变背景", "background: linear-gradient(${1:135}deg, ${2:#4f46e5} 0%, ${3:#06b6d4} 100%);"),
	t("textgradient", "文字渐变", "background: linear-gradient(90deg, ${1:#4f46e5}, ${2:#06b6d4});\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent;"),
	t("card", "卡片阴影", "border-radius: ${1:12}px;\nbox-shadow: 0 ${2:8}px ${3:24}px rgba(0, 0, 0, 0.12);"),
	t("scrollbar", "自定义滚动条", "::-webkit-scrollbar { width: ${1:8}px; }\n::-webkit-scrollbar-thumb { background: ${2:rgba(0,0,0,.25)}; border-radius: 999px; }\n::-webkit-scrollbar-track { background: transparent; }"),
	t("hidescroll", "隐藏滚动条", "scrollbar-width: none;\n-ms-overflow-style: none;\n&::-webkit-scrollbar { display: none; }"),
	t("snap", "滚动吸附", "display: flex;\noverflow-x: auto;\nscroll-snap-type: x mandatory;\n> * { scroll-snap-align: start; flex: 0 0 ${1:80%}; }"),
	t("print", "打印样式", "@media print {\n\t.${1:no-print} { display: none !important; }\n\tbody { background: #fff; }\n}"),
];

/* ------------------------------- Mermaid ------------------------------- */

export const MERMAID = [
	t("flow", "流程图", "flowchart ${1:LR}\n\t${2:A}[${3:开始}] --> ${4:B}{${5:判断?}}\n\t${4:B} -->|是| ${6:C}[${7:处理}]\n\t${4:B} -->|否| ${8:D}[${9:结束}]"),
	t("seq", "时序图", "sequenceDiagram\n\tparticipant ${1:用户}\n\tparticipant ${2:服务}\n\t${1:用户}->>${2:服务}: ${3:请求}\n\t${2:服务}-->>${1:用户}: ${4:响应}"),
	t("class", "类图", "classDiagram\n\tclass ${1:Name} {\n\t\t+${2:String} ${3:field}\n\t\t+${4:method}() ${5:void}\n\t}\n\t${1:Name} <|-- ${6:Child}"),
	t("er", "ER 图", "erDiagram\n\t${1:USER} ||--o{ ${2:ORDER} : ${3:下单}\n\t${1:USER} {\n\t\tint id PK\n\t\tstring name\n\t}"),
	t("state", "状态图", "stateDiagram-v2\n\t[*] --> ${1:待处理}\n\t${1:待处理} --> ${2:进行中}: ${3:开始}\n\t${2:进行中} --> [*]: ${4:完成}"),
	t("gantt", "甘特图", "gantt\n\tdateFormat YYYY-MM-DD\n\ttitle ${1:项目计划}\n\tsection ${2:阶段一}\n\t${3:需求} :a1, ${4:2026-01-01}, ${5:5d}\n\t${6:开发} :after a1, ${7:10d}"),
	t("mind", "思维导图", "mindmap\n\troot((${1:主题}))\n\t\t${2:分支一}\n\t\t\t${3:子项}\n\t\t${4:分支二}"),
	t("timeline", "时间线", "timeline\n\ttitle ${1:项目历程}\n\t${2:2025} : ${3:立项}\n\t${4:2026} : ${5:上线}"),
];

/* --------------------------- 配置 / 构建 / 版本 --------------------------- */

export const YAML = [
	t("key", "键值对", "${1:key}: ${2:value}"),
	t("list", "列表", "${1:items}:\n\t- ${2:first}\n\t- ${3:second}"),
	t("obj", "嵌套对象", "${1:service}:\n\timage: ${2:nginx:latest}\n\tports:\n\t\t- \"${3:8080:80}\""),
	t("anchor", "锚点复用", "${1:defaults}: &${2:base}\n\t${3:timeout}: 10\n\n${4:prod}:\n\t<<: *${2:base}"),
	t("multiline", "多行文本", "${1:script}: |\n\techo one\n\techo two"),
];

export const JSON = [
	t("obj", "对象", '{\n\t"${1:key}": ${2:"value"}\n}'),
	t("arr", "数组", '[\n\t{\n\t\t"${1:id}": ${2:1}\n\t}\n]'),
	t("nested", "嵌套对象", '{\n\t"${1:name}": "${2:demo}",\n\t"${3:items}": [\n\t\t{ "id": ${4:1} }\n\t]\n}'),
];

export const TOML = [
	t("table", "表", "[${1:package}]\n${2:name} = \"${3:demo}\""),
	t("key", "键值", "${1:key} = ${2:\"value\"}"),
	t("array", "数组表", "[[${1:items}]]\n${2:name} = \"${3:a}\""),
];

export const DOCKER = [
	t("from", "基础镜像", "FROM ${1:node:20-alpine}"),
	t("workdir", "工作目录", "WORKDIR /${1:app}"),
	t("copy", "复制文件", "COPY ${1:package*.json} ./"),
	t("run", "安装依赖", "RUN ${1:npm ci --omit=dev}"),
	t("expose", "暴露端口", "EXPOSE ${1:8080}"),
	t("cmd", "启动命令", 'CMD ["${1:node}", "${2:server.js}"]'),
	t("compose", "Compose 服务", "services:\n\t${1:app}:\n\t\tbuild: .\n\t\tports:\n\t\t\t- \"${2:8080:8080}\"\n\t\trestart: unless-stopped"),
	t("ignore", "多阶段构建", "FROM ${1:node:20} AS build\nWORKDIR /app\nCOPY . .\nRUN ${2:npm ci && npm run build}\n\nFROM ${3:nginx:alpine}\nCOPY --from=build /app/${4:dist} /usr/share/nginx/html"),
];

export const MAKE = [
	t("target", "目标", "${1:build}: ${2:deps}\n\t${3:command}"),
	t("var", "变量", "${1:CC} := ${2:gcc}\n${3:CFLAGS} := -O2 -Wall"),
	t("phony", "伪目标", ".PHONY: ${1:clean}\n${1:clean}:\n\t${2:rm -rf build}"),
	t("pattern", "模式规则", "%.${1:o}: %.${2:c}\n\t$(${3:CC}) -c $< -o $@"),
];

export const GIT = [
	t("commit", "提交", 'git add -A && git commit -m "${1:feat}: ${2:说明}"'),
	t("undo", "撤销上次提交（保留改动）", "git reset --soft HEAD~1"),
	t("amend", "追加到上次提交", 'git commit --amend --no-edit'),
	t("branch", "建并切分支", 'git switch -c ${1:feature/xxx}'),
	t("stash", "暂存 / 恢复", "git stash push -m \"${1:wip}\"\ngit stash pop"),
	t("log", "图形化日志", "git log --oneline --graph --decorate -n ${1:20}"),
	t("tag", "打标签并推送", "git tag ${1:1.3.0}\ngit push origin ${1:1.3.0}"),
	t("clean", "丢弃工作区改动", "git restore ${1:.}"),
];
