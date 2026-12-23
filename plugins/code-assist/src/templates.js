/**
 * 模板库总装：把各领域模板挂到语言别名上
 * ------------------------------------------------------------------
 * 语言标记怎么归一化：```js、```{.js}、```language-js、```JavaScript
 * 都当 js 处理；围栏里写了 dataview / templater / chart 这类，
 * 套用对应 Obsidian 插件语法；写了 video / embed / iframe，按 Obsidian 网页嵌入语法处理。
 *
 * 1.4.0 起支持外部模板包（ob-code-assist-pack@1）：
 *   - registerTemplatePack(pack) / registerTemplatePacks(packs) 动态注册；
 *   - clearCustomGroups() 清掉所有外部模板包，内置模板不受影响；
 *   - 模板包可以包含 codeblock（围栏代码块）和 markdown（正文语法）两类分组。
 */
import { JS, TS, PY, BASH, PS1, GO, RUST, JAVA, CS, KOTLIN, SWIFT, PHP, RUBY, LUA, R, JULIA, DART } from "./templates-lang.js";
import { HTML, CSS, MERMAID, YAML, JSON, TOML, DOCKER, MAKE, GIT } from "./templates-web.js";
import { MATH, PHYSICS, MATLAB, SPICE, VERILOG, VHDL, SQL, MONGO, REDIS } from "./templates-domain.js";
import {
	OBSIDIAN,
	DATAVIEW,
	TEMPLATER,
	TASKS,
	KANBAN,
	ADMONITION,
	EXCALIDRAW,
	METABIND,
	BUTTONS,
	CHARTS,
	CANVAS,
	DATAVIEW_CODE,
	DATAVIEWJS_CODE,
	TASKS_CODE,
	ADMONITION_CODE,
	CHARTS_CODE,
	CALLOUT_TYPES,
} from "./templates-obsidian.js";
export { CALLOUT_TYPES };

/** 内置模板分组到 Markdown 围栏语言的映射（自定义模板包直接带 fence 字段） */
const BUILTIN_FENCES = {
	js: "js",
	ts: "ts",
	python: "python",
	bash: "bash",
	powershell: "powershell",
	go: "go",
	rust: "rust",
	java: "java",
	csharp: "csharp",
	c: "c",
	cpp: "cpp",
	kotlin: "kotlin",
	swift: "swift",
	php: "php",
	ruby: "ruby",
	lua: "lua",
	r: "r",
	julia: "julia",
	dart: "dart",
	html: "html",
	css: "css",
	mermaid: "mermaid",
	sql: "sql",
	mongo: "mongodb",
	redis: "redis",
	latex: "latex",
	physics: "latex",
	matlab: "matlab",
	spice: "spice",
	verilog: "verilog",
	vhdl: "vhdl",
	yaml: "yaml",
	json: "json",
	toml: "toml",
	docker: "dockerfile",
	make: "makefile",
	git: "bash",
};

const GROUPS = [
	/* ---- Obsidian 原生语法与常用插件 ---- */
	{ id: "obsidian", name: "Obsidian 语法", category: "Obsidian", aliases: ["obsidian", "md", "markdown", "note", "wiki", "embed", "iframe", "video", "web"], items: OBSIDIAN },
	{ id: "dataview", name: "Dataview", category: "Obsidian 插件", aliases: ["dataview", "dataviewjs", "dql", "dv"], items: DATAVIEW },
	{ id: "dataview-code", name: "Dataview 代码块", category: "Obsidian 插件", aliases: ["dataview-code", "dataview-codeblock", "dql-code"], fence: "dataview", type: "codeblock", items: DATAVIEW_CODE },
	{ id: "dataviewjs-code", name: "DataviewJS 代码块", category: "Obsidian 插件", aliases: ["dataviewjs-code", "dataviewjs-block", "dvjs"], fence: "dataviewjs", type: "codeblock", items: DATAVIEWJS_CODE },
	{ id: "templater", name: "Templater", category: "Obsidian 插件", aliases: ["templater", "tp", "ejs"], items: TEMPLATER },
	{ id: "tasks", name: "Tasks 任务", category: "Obsidian 插件", aliases: ["tasks", "task"], items: TASKS },
	{ id: "tasks-code", name: "Tasks 查询代码块", category: "Obsidian 插件", aliases: ["tasks-code", "tasks-query", "task-query"], fence: "tasks", type: "codeblock", items: TASKS_CODE },
	{ id: "kanban", name: "Kanban 看板", category: "Obsidian 插件", aliases: ["kanban"], items: KANBAN },
	{ id: "admonition", name: "Admonition 提示框", category: "Obsidian 插件", aliases: ["admonition", "admonitions", "ad-note"], items: ADMONITION },
	{ id: "admonition-code", name: "Admonition 代码块", category: "Obsidian 插件", aliases: ["admonition-code", "ad-note-code"], fence: "ad-note", type: "codeblock", items: ADMONITION_CODE },
	{ id: "excalidraw", name: "Excalidraw 手绘", category: "Obsidian 插件", aliases: ["excalidraw"], items: EXCALIDRAW },
	{ id: "metabind", name: "Meta Bind 表单", category: "Obsidian 插件", aliases: ["meta-bind", "metabind", "mb", "meta-bind-button"], items: METABIND },
	{ id: "buttons", name: "Buttons 按钮", category: "Obsidian 插件", aliases: ["button", "buttons"], items: BUTTONS },
	{ id: "charts", name: "Obsidian Charts", category: "Obsidian 插件", aliases: ["chart", "charts"], items: CHARTS },
	{ id: "charts-code", name: "Charts 图表代码块", category: "Obsidian 插件", aliases: ["charts-code", "chart-code"], fence: "chart", type: "codeblock", items: CHARTS_CODE },
	{ id: "canvas", name: "Canvas 白板 JSON", category: "Obsidian 插件", aliases: ["jsoncanvas", "json-canvas", "canvas"], items: CANVAS },
	/* ---- 编程语言 ---- */
	{ id: "js", name: "JavaScript", category: "编程语言", aliases: ["js", "javascript", "jsx", "mjs", "cjs", "node", "react", "ecmascript"], items: JS },
	{ id: "ts", name: "TypeScript", category: "编程语言", aliases: ["ts", "typescript", "tsx", "mts", "cts"], extends: "js", items: TS },
	{ id: "python", name: "Python", category: "编程语言", aliases: ["python", "py", "python3", "py3"], items: PY },
	{ id: "bash", name: "Shell", category: "编程语言", aliases: ["bash", "sh", "shell", "zsh", "console", "terminal", "ksh"], items: BASH },
	{ id: "powershell", name: "PowerShell", category: "编程语言", aliases: ["powershell", "ps1", "pwsh"], items: PS1 },
	{ id: "go", name: "Go", category: "编程语言", aliases: ["go", "golang"], items: GO },
	{ id: "rust", name: "Rust", category: "编程语言", aliases: ["rust", "rs"], items: RUST },
	{ id: "java", name: "Java", category: "编程语言", aliases: ["java"], items: JAVA },
	{ id: "csharp", name: "C# / Unity", category: "编程语言", aliases: ["csharp", "cs", "c#", "unity"], items: CS },
	{ id: "c", name: "C", category: "编程语言", aliases: ["c", "h"], items: [] },
	{ id: "cpp", name: "C++ / Arduino", category: "编程语言", aliases: ["cpp", "c++", "cxx", "cc", "hpp", "arduino", "ino"], items: [] },
	{ id: "kotlin", name: "Kotlin / Android", category: "编程语言", aliases: ["kotlin", "kt", "android"], items: KOTLIN },
	{ id: "swift", name: "Swift / iOS", category: "编程语言", aliases: ["swift", "ios"], items: SWIFT },
	{ id: "php", name: "PHP", category: "编程语言", aliases: ["php"], items: PHP },
	{ id: "ruby", name: "Ruby", category: "编程语言", aliases: ["ruby", "rb"], items: RUBY },
	{ id: "lua", name: "Lua", category: "编程语言", aliases: ["lua"], items: LUA },
	{ id: "r", name: "R", category: "编程语言", aliases: ["r", "rscript"], items: R },
	{ id: "julia", name: "Julia", category: "编程语言", aliases: ["julia", "jl"], items: JULIA },
	{ id: "dart", name: "Dart / Flutter", category: "编程语言", aliases: ["dart", "flutter"], items: DART },
	/* ---- Web / 可视化 ---- */
	{ id: "html", name: "HTML", category: "Web / 可视化", aliases: ["html", "htm", "xml", "vue", "svg"], items: HTML },
	{ id: "css", name: "CSS", category: "Web / 可视化", aliases: ["css", "scss", "sass", "less", "styl", "stylus"], items: CSS },
	{ id: "mermaid", name: "Mermaid", category: "Web / 可视化", aliases: ["mermaid", "mmd"], items: MERMAID },
	/* ---- 数据 / 数据库 ---- */
	{ id: "sql", name: "SQL / 数据库", category: "数据 / 数据库", aliases: ["sql", "mysql", "mariadb", "postgres", "postgresql", "psql", "sqlite", "sqlite3", "oracle", "tsql", "plsql"], items: SQL },
	{ id: "mongo", name: "MongoDB", category: "数据 / 数据库", aliases: ["mongodb", "mongo", "bson"], items: MONGO },
	{ id: "redis", name: "Redis", category: "数据 / 数据库", aliases: ["redis"], items: REDIS },
	/* ---- 理科 / 工程 ---- */
	{ id: "latex", name: "数学公式（LaTeX）", category: "理科 / 工程", aliases: ["latex", "tex", "math", "formula", "katex", "mathjax", "公式"], items: MATH },
	{ id: "physics", name: "物理公式", category: "理科 / 工程", aliases: ["latex", "tex", "math", "formula", "katex", "physics", "物理"], items: PHYSICS },
	{ id: "matlab", name: "MATLAB / 仿真", category: "理科 / 工程", aliases: ["matlab", "octave", "simulink", "m", "mscript", "simscape"], items: MATLAB },
	{ id: "spice", name: "电路仿真（SPICE）", category: "理科 / 工程", aliases: ["spice", "sp", "cir", "net", "ltspice", "ngspice", "pspice", "hspice", "spectre"], items: SPICE },
	{ id: "verilog", name: "Verilog / SystemVerilog", category: "理科 / 工程", aliases: ["verilog", "v", "sv", "systemverilog", "vh"], items: VERILOG },
	{ id: "vhdl", name: "VHDL", category: "理科 / 工程", aliases: ["vhdl"], items: VHDL },
	/* ---- 配置 / 工具 ---- */
	{ id: "yaml", name: "YAML", category: "配置 / 工具", aliases: ["yaml", "yml"], items: YAML },
	{ id: "json", name: "JSON", category: "配置 / 工具", aliases: ["json", "jsonc"], items: JSON },
	{ id: "toml", name: "TOML / INI", category: "配置 / 工具", aliases: ["toml", "ini", "conf"], items: TOML },
	{ id: "docker", name: "Docker", category: "配置 / 工具", aliases: ["docker", "dockerfile", "compose"], items: DOCKER },
	{ id: "make", name: "Makefile", category: "配置 / 工具", aliases: ["make", "makefile", "mk"], items: MAKE },
	{ id: "git", name: "Git", category: "配置 / 工具", aliases: ["git"], items: GIT },
];

const BUILTIN_GROUP_IDS = new Set(GROUPS.map((g) => g.id));

/* C / C++ 复用同一组模板，另外补几条 C++ 专属的 */
const C_CORE = [
	{ label: "main", detail: "main 函数", body: "int main(int argc, char** argv) {\n\t$0\n\treturn 0;\n}" },
	{ label: "for", detail: "for 循环", body: "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}" },
	{ label: "while", detail: "while 循环", body: "while (${1:cond}) {\n\t$0\n}" },
	{ label: "if", detail: "if 判断", body: "if (${1:cond}) {\n\t$0\n}" },
	{ label: "printf", detail: "printf", body: 'printf("${1:%s}\\n", ${2:value});' },
	{ label: "scanf", detail: "scanf", body: 'scanf("${1:%d}", &${2:value});' },
	{ label: "struct", detail: "结构体", body: "struct ${1:Name} {\n\t${2:int} ${3:field};\n};" },
	{ label: "typedef", detail: "typedef", body: "typedef struct ${1:Name} {\n\t${2:int} ${3:value};\n} ${1:Name};" },
	{ label: "malloc", detail: "malloc / free", body: "${1:int}* ${2:buf} = malloc(sizeof(${1:int}) * ${3:n});\nif (!${2:buf}) return -1;\n$0\nfree(${2:buf});" },
	{ label: "ptr", detail: "指针遍历", body: "for (${1:int}* p = ${2:arr}; p < ${2:arr} + ${3:n}; p++) {\n\t$0\n}" },
	{ label: "swap", detail: "交换两数", body: "void swap(${1:int}* a, ${1:int}* b) {\n\t${1:int} t = *a;\n\t*a = *b;\n\t*b = t;\n}" },
	{ label: "#include", detail: "头文件", body: "#include <${1:stdio.h}>\n#include <${2:stdlib.h}>" },
	{ label: "#define", detail: "宏定义", body: "#define ${1:MAX(a, b)} ((a) > (b) ? (a) : (b))" },
	{ label: "#ifdef", detail: "条件编译", body: "#ifndef ${1:HEADER_H}\n#define ${1:HEADER_H}\n\n$0\n\n#endif" },
	{ label: "file", detail: "读文件", body: 'FILE* fp = fopen("${1:path}", "rb");\nif (!fp) { perror("fopen"); return -1; }\nchar buf[${2:1024}];\nwhile (fgets(buf, sizeof buf, fp)) {\n\t$0\n}\nfclose(fp);' },
	{ label: "bit", detail: "位操作", body: "${1:x} |= (1u << ${2:n});   // 置位\n${1:x} &= ~(1u << ${2:n});  // 清位\nbool on = ${1:x} & (1u << ${2:n});" },
	{ label: "debug", detail: "调试打印宏", body: "#define LOG(fmt, ...) fprintf(stderr, \"[%s:%d] \" fmt \"\\n\", __FILE__, __LINE__, ##__VA_ARGS__)" },
	{ label: "class", detail: "C++ 类", body: "class ${1:Name} {\npublic:\n\texplicit ${1:Name}(${2:int v}) : ${3:value_}(v) {}\n\n\tint ${3:value_}() const { return ${3:value_}; }\n\nprivate:\n\tint ${3:value_};\n};" },
	{ label: "vector", detail: "vector", body: "std::vector<${1:int}> ${2:items};\n${2:items}.push_back(${3:value});" },
	{ label: "range", detail: "范围 for", body: "for (const auto& ${1:item} : ${2:items}) {\n\t$0\n}" },
	{ label: "map", detail: "map / unordered_map", body: "std::unordered_map<${1:std::string}, ${2:int}> ${3:counts};\n${3:counts}[${4:key}] += 1;" },
	{ label: "unique", detail: "unique_ptr", body: "auto ${1:ptr} = std::make_unique<${2:Widget}>(${3});" },
	{ label: "lambda", detail: "lambda", body: "auto ${1:fn} = [${2:&}](${3:int x}) { return ${4:x * 2}; };" },
	{ label: "iostream", detail: "输入输出", body: 'std::cout << "${1:value: }" << ${2:value} << std::endl;' },
	{ label: "arduino", detail: "Arduino setup / loop", body: "void setup() {\n\tSerial.begin(${1:115200});\n\tpinMode(${2:13}, OUTPUT);\n}\n\nvoid loop() {\n\t$0\n\tdelay(${3:1000});\n}" },
	{ label: "gpio", detail: "Arduino 读写引脚", body: "digitalWrite(${1:13}, ${2:HIGH});\nint v = analogRead(${3:A0});\nSerial.println(v);" },
	{ label: "i2c", detail: "Arduino I2C 读寄存器", body: "Wire.beginTransmission(${1:0x3C});\nWire.write(${2:0x00});\nWire.endTransmission();\nWire.requestFrom(${1:0x3C}, ${3:1});\nint v = Wire.read();" },
];

/* ------------------------------ 组装 ------------------------------ */

const built = {};
export const KEYWORDS = {};
export const TEMPLATE_GROUPS = [];
export const ALL_TEMPLATES = [];
/** Obsidian 原生语法 + 插件语法（正文 @@ 补全、Callout 补全、手动补全用） */
export const OBSIDIAN_TEMPLATES = [];
/** 分组显示顺序（模板浏览器与手动补全） */
export const CATEGORY_ORDER = ["Obsidian", "Obsidian 插件", "编程语言", "Web / 可视化", "数据 / 数据库", "理科 / 工程", "配置 / 工具"];

/** 给代码块正文套上围栏（正文用 @@ 插入、模板浏览器在正文里插入时用） */
function wrapCodeblock(fence, body) {
	return "```" + fence + "\n" + body + "\n```\n";
}

for (const g of GROUPS) {
	let items = g.items;
	if (g.id === "c" || g.id === "cpp") items = C_CORE;
	if (g.id === "cpp") {
		items = C_CORE.concat([
			{ label: "template", detail: "模板函数", body: "template <typename T>\nT ${1:max}(const T& a, const T& b) {\n\treturn a > b ? a : b;\n}" },
			{ label: "raii", detail: "RAII 包装", body: "class ${1:File} {\npublic:\n\texplicit ${1:File}(const char* path) : fp_(fopen(path, \"rb\")) {}\n\t~${1:File}() { if (fp_) fclose(fp_); }\nprivate:\n\tFILE* fp_;\n};" },
		]);
	}
	if (g.extends && built[g.extends]) {
		items = built[g.extends].concat(items);
	}
	const category = g.category || "其他";
	const fence = g.fence || BUILTIN_FENCES[g.id] || "";
	const isCodeblock = g.type === "codeblock";
	const aliases = Array.from(new Set([...(g.aliases || []), ...(fence ? [fence] : []), g.id]))
		.map((x) => String(x).toLowerCase())
		.filter(Boolean);
	const group = {
		id: g.id,
		name: g.name,
		category,
		aliases,
		fence,
		syntaxType: g.type || "",
		items: items.map((it) => {
			const item = {
				...it,
				group: g.name,
				groupId: g.id,
				category,
				aliases,
			};
			if (isCodeblock) {
				item.syntaxType = "codeblock";
				item.fence = fence;
				item.noteBody = wrapCodeblock(fence, it.body);
			}
			return item;
		}),
	};
	built[g.id] = group.items;
	TEMPLATE_GROUPS.push(group);
	ALL_TEMPLATES.push(...group.items);
	if (category === "Obsidian" || category === "Obsidian 插件") {
		OBSIDIAN_TEMPLATES.push(...group.items);
	}
	for (const a of aliases) {
		KEYWORDS[a] = (KEYWORDS[a] || []).concat(group.items);
	}
}

/** 设置页展示用（动态更新） */
export let SUPPORTED_LANGS = TEMPLATE_GROUPS.map((g) => g.name);

/** 模板总数（动态更新；给关于页 / 设置页 / 测试用） */
export let TEMPLATE_COUNT = ALL_TEMPLATES.length;

function refreshMeta() {
	SUPPORTED_LANGS = TEMPLATE_GROUPS.map((g) => g.name);
	TEMPLATE_COUNT = ALL_TEMPLATES.length;
}

/* --------------------------- 外部模板包（Template Pack） --------------------------- */

export const PACK_SCHEMA = "ob-code-assist-pack@1";
export const PACK_LIMITS = { maxGroups: 50, maxItems: 200, maxBodyLength: 20000 };
const PACK_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const GROUP_ID_RE = /^[a-z0-9][a-z0-9_-]*$/;
const FENCE_RE = /^[a-z0-9][a-z0-9_+#.-]*$/i;

const CUSTOM_PACK_IDS = new Set();

/**
 * 校验一个模板包对象，返回 { ok, errors, pack }。
 * pack 是规范化后的副本（默认值补全、字符串 trim），不修改入参。
 */
export function validateTemplatePack(pack) {
	const errors = [];
	if (!pack || typeof pack !== "object" || Array.isArray(pack)) {
		return { ok: false, errors: ["模板包必须是 JSON 对象"] };
	}
	const id = typeof pack.id === "string" ? pack.id.trim() : "";
	if (!PACK_ID_RE.test(id)) errors.push("pack.id 只能包含小写字母、数字和短横线（例如 my-plugin）");
	const name = typeof pack.name === "string" ? pack.name.trim() : "";
	if (!name) errors.push("缺少 pack.name");
	if (pack.schema !== PACK_SCHEMA) errors.push(`pack.schema 必须是 "${PACK_SCHEMA}"`);
	const version = typeof pack.version === "string" && pack.version.trim() ? pack.version.trim() : "1.0.0";
	if (!Array.isArray(pack.groups) || pack.groups.length === 0) {
		errors.push("pack.groups 必须是非空数组");
		return { ok: false, errors };
	}
	if (pack.groups.length > PACK_LIMITS.maxGroups) {
		errors.push(`模板包最多 ${PACK_LIMITS.maxGroups} 个分组（当前 ${pack.groups.length} 个）`);
	}

	const normalizedGroups = [];
	const seenGroupIds = new Set();
	let totalItems = 0;

	pack.groups.forEach((g, gi) => {
		const prefix = `groups[${gi}]`;
		if (!g || typeof g !== "object" || Array.isArray(g)) {
			errors.push(`${prefix} 必须是对象`);
			return;
		}
		const gid = typeof g.id === "string" ? g.id.trim() : "";
		if (!GROUP_ID_RE.test(gid)) {
			errors.push(`${prefix}.id 只能包含小写字母、数字、下划线和短横线`);
		} else if (seenGroupIds.has(gid)) {
			errors.push(`${prefix}.id 重复：${gid}`);
		}
		if (gid) seenGroupIds.add(gid);

		const gname = typeof g.name === "string" ? g.name.trim() : "";
		if (!gname) errors.push(`${prefix}.name 不能为空`);

		const category = g.category === undefined ? "Obsidian 插件" : String(g.category).trim();
		if (!CATEGORY_ORDER.includes(category)) {
			errors.push(`${prefix}.category 必须是以下之一：${CATEGORY_ORDER.join(" / ")}`);
		}

		const type = g.type === undefined ? "markdown" : String(g.type).trim();
		if (type !== "codeblock" && type !== "markdown") {
			errors.push(`${prefix}.type 只能是 "codeblock" 或 "markdown"`);
		}

		let fence = "";
		if (type === "codeblock") {
			fence = typeof g.fence === "string" ? g.fence.trim() : "";
			if (!fence) errors.push(`${prefix}.fence 是必填项（type=codeblock 时）`);
			else if (!FENCE_RE.test(fence)) errors.push(`${prefix}.fence 只能包含字母、数字和 _+#.-`);
		}

		const aliases = [];
		if (g.aliases !== undefined) {
			if (!Array.isArray(g.aliases)) {
				errors.push(`${prefix}.aliases 必须是字符串数组`);
			} else {
				g.aliases.forEach((a, ai) => {
					if (typeof a !== "string" || !a.trim()) {
						errors.push(`${prefix}.aliases[${ai}] 必须是非空字符串`);
						return;
					}
					const v = a.trim().toLowerCase();
					if (v.length > 32) errors.push(`${prefix}.aliases[${ai}] 超过 32 个字符`);
					else aliases.push(v);
				});
			}
		}

		if (!Array.isArray(g.items) || g.items.length === 0) {
			errors.push(`${prefix}.items 必须是非空数组`);
			return;
		}
		totalItems += g.items.length;
		if (totalItems > PACK_LIMITS.maxItems) {
			errors.push(`模板包最多 ${PACK_LIMITS.maxItems} 个模板（当前已超过）`);
		}

		const items = [];
		g.items.forEach((it, ii) => {
			const p = `${prefix}.items[${ii}]`;
			if (!it || typeof it !== "object" || Array.isArray(it)) {
				errors.push(`${p} 必须是对象`);
				return;
			}
			const label = typeof it.label === "string" ? it.label.trim() : "";
			if (!label) errors.push(`${p}.label 不能为空`);
			const body = typeof it.body === "string" ? it.body : "";
			if (!body.trim()) errors.push(`${p}.body 不能为空`);
			else if (body.length > PACK_LIMITS.maxBodyLength) {
				errors.push(`${p}.body 超过 ${PACK_LIMITS.maxBodyLength} 字符`);
			}
			const detail = it.detail === undefined ? "" : String(it.detail);
			if (label && body.trim()) items.push({ label, detail, body });
		});
		if (items.length && gid && gname) {
			normalizedGroups.push({ id: gid, name: gname, category, type, fence, aliases: Array.from(new Set(aliases)), items });
		}
	});

	if (errors.length) return { ok: false, errors };
	return {
		ok: true,
		errors: [],
		pack: {
			schema: PACK_SCHEMA,
			id,
			name,
			version,
			minAppVersion: typeof pack.minAppVersion === "string" ? pack.minAppVersion : "1.4.0",
			groups: normalizedGroups,
		},
	};
}

/** 注册单个模板包；失败时返回 { ok:false, errors }，不污染现有模板。 */
export function registerTemplatePack(pack) {
	const checked = validateTemplatePack(pack);
	if (!checked.ok) return { ok: false, errors: checked.errors };
	const normalized = checked.pack;
	if (CUSTOM_PACK_IDS.has(normalized.id)) {
		return { ok: false, errors: [`模板包 id 已存在：${normalized.id}`] };
	}
	const existingGroupIds = new Set(TEMPLATE_GROUPS.map((g) => g.id));
	const conflicts = normalized.groups.filter((g) => existingGroupIds.has(g.id)).map((g) => g.id);
	if (conflicts.length) {
		return { ok: false, errors: [`分组 id 与现有模板冲突：${conflicts.join("、")}`] };
	}

	let itemCount = 0;
	for (const g of normalized.groups) {
		const aliases = Array.from(new Set([...(g.aliases || []), g.id, ...(g.type === "codeblock" ? [g.fence] : [])]))
			.map((x) => String(x).toLowerCase())
			.filter(Boolean);
		const items = g.items.map((it) => {
			const item = {
				label: it.label,
				detail: it.detail || "",
				body: it.body,
				group: g.name,
				groupId: g.id,
				category: g.category,
				aliases,
				packId: normalized.id,
				packName: normalized.name,
				syntaxType: g.type,
			};
			if (g.type === "codeblock") {
				item.fence = g.fence;
				item.noteBody = wrapCodeblock(g.fence, it.body);
			}
			return item;
		});
		const group = {
			id: g.id,
			name: g.name,
			category: g.category,
			aliases,
			fence: g.type === "codeblock" ? g.fence : "",
			syntaxType: g.type,
			packId: normalized.id,
			packName: normalized.name,
			items,
		};
		TEMPLATE_GROUPS.push(group);
		ALL_TEMPLATES.push(...items);
		if (g.category === "Obsidian" || g.category === "Obsidian 插件") {
			OBSIDIAN_TEMPLATES.push(...items);
		}
		for (const a of aliases) {
			KEYWORDS[a] = (KEYWORDS[a] || []).concat(items);
		}
		itemCount += items.length;
	}
	CUSTOM_PACK_IDS.add(normalized.id);
	refreshMeta();
	return { ok: true, errors: [], groupCount: normalized.groups.length, itemCount };
}

/** 清掉所有外部模板包（内置模板不受影响），并恢复计数与语言列表。 */
export function clearCustomGroups() {
	for (let i = TEMPLATE_GROUPS.length - 1; i >= 0; i--) {
		if (TEMPLATE_GROUPS[i].packId) TEMPLATE_GROUPS.splice(i, 1);
	}
	for (const arr of [ALL_TEMPLATES, OBSIDIAN_TEMPLATES]) {
		const kept = arr.filter((it) => !it.packId);
		arr.splice(0, arr.length, ...kept);
	}
	for (const key of Object.keys(KEYWORDS)) {
		const kept = KEYWORDS[key].filter((it) => !it.packId);
		if (kept.length) KEYWORDS[key] = kept;
		else delete KEYWORDS[key];
	}
	CUSTOM_PACK_IDS.clear();
	refreshMeta();
}

/** 一次性同步多个模板包（先清空再注册），用于插件加载 / 设置变更。 */
export function registerTemplatePacks(packs) {
	clearCustomGroups();
	const errors = [];
	let registered = 0;
	const list = Array.isArray(packs) ? packs : [];
	for (const p of list) {
		const res = registerTemplatePack(p);
		if (res.ok) registered++;
		else errors.push(`${(p && p.name) || "模板包"}: ${res.errors.join("；")}`);
	}
	return { ok: errors.length === 0, registered, errors };
}

/** 归一化语言标记 */
export function normalizeLang(raw) {
	let s = String(raw ?? "").trim().toLowerCase();
	s = s.replace(/^language-/, "").replace(/^\{?\.?/, "").replace(/\}$/, "");
	s = (s.split(/[\s,;]/)[0] || "").trim();
	if (!s) return "";
	if (KEYWORDS[s]) return s;
	// Admonition 的代码块语言是 ad-note / ad-warning … 统一归到 admonition
	if (s.startsWith("ad-")) return "admonition";
	if (s.startsWith("meta-bind")) return "metabind";
	// python3 / js2 之类：去掉结尾数字再试
	const trimmed = s.replace(/\d+$/, "");
	if (KEYWORDS[trimmed]) return trimmed;
	// text/x-python 之类
	const tail = s.split("/").pop();
	if (tail && KEYWORDS[tail]) return tail;
	return s;
}

/** 拿某语言的模板；未知语言返回空数组 */
export function keywordsFor(lang) {
	return KEYWORDS[normalizeLang(lang)] || [];
}

/** 是否有模板 */
export function hasTemplates(lang) {
	return keywordsFor(lang).length > 0;
}