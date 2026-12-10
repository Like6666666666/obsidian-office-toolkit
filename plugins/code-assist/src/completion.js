/**
 * 代码补全引擎
 * ------------------------------------------------------------------
 * 三个来源：
 *   1. 语言关键字模板（for / def / SELECT …，带占位符，补完直接改参数）
 *   2. 片段库（设置页里维护的代码片段，补全时只插入正文，不带围栏）
 *   3. 本文档里已经出现过的标识符（按出现频率排序）
 * 全部是纯函数，方便单测。
 */

const t = (label, detail, body) => ({ label, detail, body });

const JS = [
	t("for", "for 循环", "for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"),
	t("forof", "for…of 遍历", "for (const ${1:item} of ${2:items}) {\n\t$0\n}"),
	t("fun", "函数声明", "function ${1:name}(${2}) {\n\t$0\n}"),
	t("arrow", "箭头函数", "const ${1:name} = (${2}) => {\n\t$0\n};"),
	t("async", "async 函数", "async function ${1:name}(${2}) {\n\t$0\n}"),
	t("await", "await", "await ${1:task}"),
	t("if", "if 判断", "if (${1:condition}) {\n\t$0\n}"),
	t("ife", "if / else", "if (${1:condition}) {\n\t$0\n} else {\n\t\n}"),
	t("try", "try / catch", "try {\n\t$0\n} catch (err) {\n\tconsole.error(err);\n}"),
	t("promise", "Promise 包装", "new Promise((resolve, reject) => {\n\t$0\n})"),
	t("map", "数组 map", ".map((${1:item}) => ${2:item})"),
	t("filter", "数组 filter", ".filter((${1:item}) => ${2:item})"),
	t("reduce", "数组 reduce", ".reduce((acc, cur) => acc + cur, ${1:0})"),
	t("console", "console.log", "console.log(${1});"),
	t("class", "类定义", "class ${1:Name} {\n\tconstructor(${2}) {\n\t\t$0\n\t}\n}"),
	t("import", "import 语句", 'import ${1:name} from "${2:module}";'),
	t("export", "export default", "export default ${1};"),
	t("timeout", "setTimeout", "setTimeout(() => {\n\t$0\n}, ${1:1000});"),
	t("q", "querySelector", 'document.querySelector("${1:selector}")'),
	t("local", "localStorage 读写", 'localStorage.setItem("${1:key}", ${2:value});\nlocalStorage.getItem("${1:key}");'),
];

const PY = [
	t("def", "函数定义", "def ${1:name}(${2}):\n    $0"),
	t("class", "类定义", "class ${1:Name}:\n    def __init__(self, ${2}):\n        $0"),
	t("for", "for 循环", "for ${1:item} in ${2:items}:\n    $0"),
	t("while", "while 循环", "while ${1:condition}:\n    $0"),
	t("if", "if 判断", "if ${1:condition}:\n    $0"),
	t("ife", "if / else", "if ${1:condition}:\n    $0\nelse:\n    "),
	t("try", "try / except", "try:\n    $0\nexcept ${1:Exception} as e:\n    print(e)"),
	t("with", "with 上下文", "with ${1:open(path)} as ${2:f}:\n    $0"),
	t("main", "main 入口", 'if __name__ == "__main__":\n    $0'),
	t("print", "print", "print(${1})"),
	t("lambda", "lambda", "lambda ${1:x}: ${2:x}"),
	t("comp", "列表推导式", "[${1:x} for ${1:x} in ${2:items}]"),
	t("import", "import", "import ${1:module}"),
	t("from", "from…import", "from ${1:module} import ${2:name}"),
	t("req", "requests 请求", 'resp = requests.get("${1:url}", timeout=${2:10})\nresp.raise_for_status()'),
	t("argparse", "argparse 骨架", "parser = argparse.ArgumentParser()\nparser.add_argument(\"${1:--name}\", default=${2:None})\nargs = parser.parse_args()"),
];

const BASH = [
	t("for", "for 循环", "for ${1:f} in ${2:*}; do\n  $0\ndone"),
	t("if", "if 判断", "if [ ${1:-f} ]; then\n  $0\nfi"),
	t("func", "函数定义", "${1:name}() {\n  $0\n}"),
	t("while", "while 循环", "while ${1:true}; do\n  $0\ndone"),
	t("case", "case 分支", 'case ${1:"$1"} in\n  ${2:start})\n    $0\n    ;;\n  *)\n    ;;\nesac'),
	t("export", "export 变量", 'export ${1:VAR}="${2:value}"'),
	t("set", "严格模式", "set -euo pipefail"),
	t("ifile", "文件存在判断", 'if [ -f "${1:path}" ]; then\n  $0\nfi'),
	t("read", "逐行读文件", 'while IFS= read -r line; do\n  $0\ndone < "${1:file}"'),
	t("chmod", "chmod +x", 'chmod +x "${1:script.sh}"'),
];

const SQL = [
	t("select", "SELECT", "SELECT ${1:*}\nFROM ${2:table}\nWHERE ${3:condition};"),
	t("insert", "INSERT", "INSERT INTO ${1:table} (${2:columns}) VALUES (${3:values});"),
	t("update", "UPDATE", "UPDATE ${1:table} SET ${2:col} = ${3:value} WHERE ${4:condition};"),
	t("delete", "DELETE", "DELETE FROM ${1:table} WHERE ${2:condition};"),
	t("join", "JOIN", "JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
	t("left", "LEFT JOIN", "LEFT JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
	t("group", "GROUP BY", "GROUP BY ${1:column}"),
	t("order", "ORDER BY", "ORDER BY ${1:column} DESC"),
	t("cte", "WITH 子查询", "WITH ${1:cte} AS (\n  $0\n)\nSELECT * FROM ${1:cte};"),
	t("create", "CREATE TABLE", "CREATE TABLE IF NOT EXISTS ${1:table} (\n  id INTEGER PRIMARY KEY,\n  ${2:name} TEXT NOT NULL\n);"),
];

const HTML = [
	t("div", "div 容器", '<div class="${1:wrap}">\n\t$0\n</div>'),
	t("a", "链接", '<a href="${1:url}" target="_blank">${2:text}</a>'),
	t("img", "图片", '<img src="${1:url}" alt="${2:alt}" loading="lazy" />'),
	t("ul", "列表", "<ul>\n\t<li>${1:item}</li>\n</ul>"),
	t("table", "表格", "<table>\n\t<thead>\n\t\t<tr><th>${1:列}</th></tr>\n\t</thead>\n\t<body>\n\t\t<tr><td>$0</td></tr>\n\t</body>\n</table>"),
	t("form", "表单", '<form action="${1:/submit}" method="post">\n\t<input type="text" name="${2:name}" />\n\t<button type="submit">提交</button>\n</form>'),
	t("script", "script 标签", '<script src="${1:app.js}"></script>'),
	t("html5", "HTML5 骨架", '<!doctype html>\n<html lang="zh-CN">\n<head>\n\t<meta charset="utf-8" />\n\t<meta name="viewport" content="width=device-width, initial-scale=1" />\n\t<title>${1:标题}</title>\n</head>\n<body>\n\t$0\n</body>\n</html>'),
];

const CSS = [
	t("flex", "flex 居中", "display: flex;\nalign-items: center;\njustify-content: center;"),
	t("grid", "grid 布局", "display: grid;\ngrid-template-columns: repeat(${1:3}, 1fr);\ngap: ${2:16px};"),
	t("center", "绝对居中", "position: absolute;\ntop: 50%;\nleft: 50%;\ntransform: translate(-50%, -50%);"),
	t("var", "CSS 变量", "var(--${1:color})"),
	t("media", "媒体查询", "@media (max-width: ${1:768px}) {\n\t$0\n}"),
	t("ellipsis", "单行省略", "overflow: hidden;\nwhite-space: nowrap;\ntext-overflow: ellipsis;"),
	t("clamp", "多行省略", "display: -webkit-box;\n-webkit-line-clamp: ${1:2};\n-webkit-box-orient: vertical;\noverflow: hidden;"),
];

const GO = [
	t("func", "函数", "func ${1:name}(${2}) ${3:error} {\n\t$0\n}"),
	t("iferr", "错误处理", "if err != nil {\n\treturn ${1:err}\n}"),
	t("struct", "结构体", "type ${1:Name} struct {\n\t${2:Field} ${3:string}\n}"),
	t("for", "for 循环", "for ${1:i} := 0; ${1:i} < ${2:n}; ${1:i}++ {\n\t$0\n}"),
	t("range", "for range", "for ${1:k}, ${2:v} := range ${3:m} {\n\t$0\n}"),
	t("method", "方法", "func (${1:r} *${2:Type}) ${3:Name}(${4}) ${5:error} {\n\t$0\n}"),
];

const JAVA = [
	t("main", "main 方法", "public static void main(String[] args) {\n\t$0\n}"),
	t("class", "类", "public class ${1:Name} {\n\tpublic ${1:Name}() {\n\t\t$0\n\t}\n}"),
	t("for", "for 循环", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"),
	t("try", "try / catch", "try {\n\t$0\n} catch (Exception e) {\n\te.printStackTrace();\n}"),
];

const RUST = [
	t("fn", "函数", "fn ${1:name}(${2}) -> ${3:()} {\n\t$0\n}"),
	t("match", "match", "match ${1:value} {\n\t${2:pattern} => ${3:result},\n\t_ => ${4:default},\n}"),
	t("let", "let 绑定", "let ${1:mut x} = ${2:value};"),
	t("struct", "结构体", "struct ${1:Name} {\n\t${2:field}: ${3:String},\n}"),
];

const C = [
	t("main", "main 函数", "int main(int argc, char** argv) {\n\t$0\n\treturn 0;\n}"),
	t("for", "for 循环", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"),
	t("printf", "printf", 'printf("${1:%s}\\n", ${2:value});'),
];

export const KEYWORDS = {
	js: JS, javascript: JS, jsx: JS, mjs: JS,
	ts: JS, typescript: JS, tsx: JS,
	python: PY, py: PY,
	bash: BASH, sh: BASH, shell: BASH, zsh: BASH,
	sql: SQL, mysql: SQL, postgres: SQL, sqlite: SQL,
	html: HTML, xml: HTML, vue: HTML,
	css: CSS, scss: CSS, less: CSS,
	go: GO, golang: GO,
	java: JAVA, kotlin: JAVA, csharp: JAVA, cs: JAVA,
	rust: RUST, rs: RUST,
	c: C, cpp: C, "c++": C,
};

/** 归一化语言名，拿不到就返回空数组 */
export function keywordsFor(lang) {
	return KEYWORDS[(lang || "").toLowerCase().trim()] || [];
}

/** 有内置关键字模板的语言（给设置页 / 命令提示用） */
export const SUPPORTED_LANGS = ["js / ts", "python", "bash", "sql", "html", "css", "go", "java / kotlin / c#", "rust", "c / c++"];

/* --------------------------- 占位符处理 --------------------------- */

/**
 * 把 ${1:name} / $0 变成真正的文本。
 * 返回 { text, offset }：offset 是插入后光标应该落的位置（第一个占位符处）。
 */
export function fillTemplate(body) {
	const src = String(body ?? "");
	let cursor = -1;
	let out = "";
	let i = 0;
	while (i < src.length) {
		const ch = src[i];
		if (ch === "\\" && src[i + 1] === "$") {
			out += "$";
			i += 2;
			continue;
		}
		if (ch === "$" && src[i + 1] === "{") {
			const close = src.indexOf("}", i + 2);
			if (close > -1) {
				const inner = src.slice(i + 2, close);
				const m = inner.match(/^\d+:([\s\S]*)$/);
				const text = m ? m[1] : "";
				if (cursor < 0) cursor = out.length;
				out += text;
				i = close + 1;
				continue;
			}
		}
		if (ch === "$" && /\d/.test(src[i + 1] || "")) {
			// $0 / $1 之类：取第一个做光标位，其余丢弃
			let j = i + 1;
			while (j < src.length && /\d/.test(src[j])) j++;
			if (cursor < 0) cursor = out.length;
			i = j;
			continue;
		}
		out += ch;
		i++;
	}
	return { text: out, offset: cursor < 0 ? out.length : cursor };
}

/* --------------------------- 前缀识别 --------------------------- */

/**
 * 取光标前的“正在输入的词”。
 * 支持 a.b、@decorator、$var、-flag 这类写法，返回起点和前缀。
 */
export function wordAtCursor(editor, cursor) {
	const line = editor.getLine(cursor.line) || "";
	const before = line.slice(0, cursor.ch);
	const m = before.match(/([\w$@#.-]*[\w$@-])$/);
	if (!m) return null;
	const prefix = m[1];
	if (!prefix) return null;
	return { prefix, start: { line: cursor.line, ch: cursor.ch - prefix.length } };
}

/** 文档里出现过的标识符，按频率排序（过滤掉关键字和当前正在打的词） */
export function documentWords(editor, { limit = 200, ignore = "" } = {}) {
	const counts = new Map();
	const n = Math.min(editor.lineCount(), 4000);
	for (let i = 0; i < n; i++) {
		const line = editor.getLine(i) || "";
		const words = line.match(/[A-Za-z_$][\w$]{2,}/g);
		if (!words) continue;
		for (const w of words) {
			if (w === ignore) continue;
			counts.set(w, (counts.get(w) || 0) + 1);
		}
	}
	return [...counts.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, limit)
		.map(([word, count]) => ({ word, count }));
}

/** 判断候选是否匹配前缀：前缀开头优先，其次子序列（fn → function 之类） */
export function matchScore(candidate, prefix) {
	const c = String(candidate || "").toLowerCase();
	const p = String(prefix || "").toLowerCase();
	if (!p) return 1;
	if (c === p) return 100;
	if (c.startsWith(p)) return 80 - Math.min(20, c.length - p.length);
	// 子序列匹配，要求前缀至少 3 个字符，避免噪音
	if (p.length >= 3) {
		let i = 0;
		for (const ch of c) {
			if (ch === p[i]) i++;
			if (i === p.length) return 40;
		}
	}
	return 0;
}

/**
 * 汇总候选。
 * opts: { editor, cursor, lang, snippets, settings }
 */
export function getCandidates({ editor, cursor, lang, snippets = [], settings = {} }) {
	const w = wordAtCursor(editor, cursor);
	const prefix = w ? w.prefix : "";
	const minPrefix = Math.max(1, settings.completionMinPrefix ?? 2);
	const maxItems = Math.max(5, settings.completionMaxItems ?? 30);

	// 前缀太短（且不是空）就不弹，避免打字时一直打扰
	if (prefix && prefix.length < minPrefix) return [];

	const out = [];
	const seen = new Set();

	if (settings.completionKeywords !== false) {
		for (const kw of keywordsFor(lang)) {
			const score = matchScore(kw.label, prefix);
			if (!score) continue;
			const key = "kw:" + kw.label;
			if (seen.has(key)) continue;
			seen.add(key);
			out.push({ label: kw.label, detail: kw.detail, kind: "关键字", body: kw.body, score: score + 30 });
		}
	}

	if (settings.completionSnippets !== false) {
		for (const s of snippets) {
			const score = Math.max(matchScore(s.name, prefix), matchScore(";;" + s.name, prefix));
			if (!score) continue;
			const key = "sn:" + s.name;
			if (seen.has(key)) continue;
			seen.add(key);
			out.push({
				label: s.name,
				detail: `${s.lang}${s.desc ? " · " + s.desc : ""}`,
				kind: "片段",
				body: s.code,
				score: score + 10,
			});
		}
	}

	if (settings.completionFromDocument !== false && prefix.length >= minPrefix) {
		for (const { word, count } of documentWords(editor, { ignore: prefix })) {
			const score = matchScore(word, prefix);
			if (!score || word.length === prefix.length) continue;
			const key = "w:" + word;
			if (seen.has(key)) continue;
			seen.add(key);
			out.push({
				label: word,
				detail: `本文档 · ${count} 次`,
				kind: "词",
				body: word,
				score: score - 5,
			});
		}
	}

	return out.sort((a, b) => b.score - a.score).slice(0, maxItems);
}

/**
 * 计算插入：替换 [start, cursor) 这段前缀。
 * 返回 { text, cursor }，cursor 是插入后的绝对位置。
 */
export function planInsert(editor, start, cand) {
	const filled = fillTemplate(cand.body);
	const baseLine = editor.getLine(start.line) || "";
	const beforeStart = baseLine.slice(0, start.ch);
	// 多行模板要按当前行的缩进补一层
	let text = filled.text;
	let offset = filled.offset;
	const indent = (beforeStart.match(/^[\t ]*/) || [""])[0];
	if (text.includes("\n") && indent) {
		text = text.replace(/\n(?!\n)/g, "\n" + indent);
	}
	const parts = (beforeStart + text).split("\n");
	const line = start.line + parts.length - 1;
	const ch = parts[parts.length - 1].length;
	// 光标落在占位符处：从插入起点按行数换算
	const head = beforeStart + text.slice(0, offset);
	const headLines = head.split("\n");
	return {
		text,
		cursor: { line: start.line + headLines.length - 1, ch: headLines[headLines.length - 1].length },
		endCursor: { line, ch },
	};
}