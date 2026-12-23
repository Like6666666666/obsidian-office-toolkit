/**
 * 代码补全引擎
 * ------------------------------------------------------------------
 * 三个来源：
 *   1. 语言模板（for / def / SELECT / \frac / .tran …，按语言或领域分组）
 *   2. 片段库（设置页里维护的代码片段，补全时只插入正文，不带围栏）
 *   3. 本文档里已经出现过的标识符（按出现频率排序）
 * 全部是纯函数，方便单测。
 * 模板数据在 templates*.js 里，这里只管匹配与插入。
 */

import {
	KEYWORDS,
	keywordsFor,
	normalizeLang,
	SUPPORTED_LANGS,
	TEMPLATE_GROUPS,
	ALL_TEMPLATES,
	OBSIDIAN_TEMPLATES,
	CALLOUT_TYPES,
	CATEGORY_ORDER,
	TEMPLATE_COUNT,
	PACK_SCHEMA,
	PACK_LIMITS,
	validateTemplatePack,
	registerTemplatePack,
	registerTemplatePacks,
	clearCustomGroups,
} from "./templates.js";

export {
	KEYWORDS,
	keywordsFor,
	normalizeLang,
	SUPPORTED_LANGS,
	TEMPLATE_GROUPS,
	ALL_TEMPLATES,
	OBSIDIAN_TEMPLATES,
	CALLOUT_TYPES,
	CATEGORY_ORDER,
	TEMPLATE_COUNT,
	PACK_SCHEMA,
	PACK_LIMITS,
	validateTemplatePack,
	registerTemplatePack,
	registerTemplatePacks,
	clearCustomGroups,
};


/* --------------------------- Obsidian 正文补全 --------------------------- */

/**
 * 正文（不在代码围栏 / 公式块里）的 Obsidian 语法触发识别。
 * before 是光标所在行、光标之前的文本。
 * 返回 { startCh, query, mode, lang? }：
 *   - mode "callout"  : 行首 `> [!` 之后，补全 Callout 类型
 *   - mode "template" : `<%` 之后，按 Templater 模板补全
 *   - mode "obsidian" : `@@` 之后，补全 Obsidian 语法 + 常用插件语法
 */
export function findNoteTrigger(before) {
	// > [!wa  →  补全 warning
	let m = before.match(/^(\s*>\s*\[!)([\w-]*)$/);
	if (m) return { startCh: m[1].length, query: m[2], mode: "callout" };

	// <%(?!%>)  →  Templater
	const open = before.lastIndexOf("<%");
	if (open >= 0 && before.lastIndexOf("%>") < open) {
		return { startCh: open, query: before.slice(open + 2).trim(), mode: "template", lang: "templater" };
	}

	// @@  →  Obsidian 语法 / 插件语法总入口
	m = before.match(/@@([^\s@]*)$/);
	if (m) return { startCh: before.length - m[0].length, query: m[1], mode: "obsidian" };

	return null;
}

/** Callout 类型候选：输入 > [! 之后调用，query 为空时列出全部类型 */
export function getCalloutCandidates(query) {
	const q = String(query || "").toLowerCase();
	const out = [];
	for (const c of CALLOUT_TYPES) {
		const name = c.name.toLowerCase();
		let score = 0;
		if (!q) score = 50;
		else if (name === q) score = 100;
		else if (name.startsWith(q)) score = 80;
		else if (name.includes(q)) score = 60;
		if (!score) continue;
		out.push({
			label: c.name,
			detail: c.zh,
			kind: "Callout",
			body: c.name,
			score,
		});
	}
	return out.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
}

/**
 * 正文里输入 / 呼出代码块（只在 .md 文件里用）。
 * before 是光标所在行、光标之前的文本。
 * 只有行首或空白后面的 / 才算，避免网址、路径里的 / 误触发。
 */
export function findSlashTrigger(before) {
	const m = String(before || "").match(/(^|\s)\/([^\n/]*)$/);
	if (!m) return null;
	return { startCh: before.length - m[2].length - 1, query: m[2].trim() };
}

/** 纯文本没有模板，单独补一个空代码块入口 */
const SLASH_EXTRA_GROUPS = [
	{ id: "text", name: "纯文本", aliases: ["text", "plaintext", "plain", "txt", "纯文本"], fence: "text", items: [] },
];

/**
 * `/` 呼出的代码块候选：
 *   - 空查询：列出所有可插入的代码块类型（每种语言一个空白围栏）
 *   - 有查询：按语言名 / 别名 / 代码语言标记 / 模板标签与说明匹配；
 *     命中语言时，第一项是该语言的「空代码块」，后面跟着这个语言的模板。
 * 分组是否进入列表由分组自己的 `fence` 字段决定（内置分组在 templates.js 里组装，
 * 外部模板包 type=codeblock 的分组注册时也带 fence）。
 */
export function getSlashCandidates(query = "", { maxItems = 40 } = {}) {
	const q = String(query || "").trim().toLowerCase();
	const groups = [];
	for (const g of TEMPLATE_GROUPS) {
		const fence = g.fence;
		if (fence) groups.push({ id: g.id, name: g.name, aliases: g.aliases || [], fence, items: g.items });
	}
	for (const g of SLASH_EXTRA_GROUPS) groups.push(g);

	const out = [];
	let seq = 0;
	for (const g of groups) {
		const names = [g.name, g.id, g.fence, ...(g.aliases || [])].map((x) => String(x).toLowerCase());
		if (!q) {
			out.push({
				label: `空代码块 · ${g.fence}`,
				detail: `${g.name} · 插入空白围栏`,
				kind: "代码块",
				body: "```" + g.fence + "\n$0\n```\n",
				score: 100,
				idx: seq++,
			});
			continue;
		}
		let groupScore = 0;
		for (const n of names) {
			if (n === q) groupScore = Math.max(groupScore, 130);
			else if (n.startsWith(q)) groupScore = Math.max(groupScore, 120);
			else if (n.includes(q)) groupScore = Math.max(groupScore, 110);
		}
		if (groupScore) {
			out.push({
				label: `空代码块 · ${g.fence}`,
				detail: `${g.name} · 插入空白围栏`,
				kind: "代码块",
				body: "```" + g.fence + "\n$0\n```\n",
				score: groupScore,
				idx: seq++,
			});
		}
		for (const it of g.items) {
			const label = String(it.label || "").toLowerCase();
			const detail = String(it.detail || "").toLowerCase();
			let score = 0;
			if (label === q) score = 128;
			else if (label.startsWith(q)) score = 112;
			else if (label.includes(q)) score = 96;
			else if (detail.includes(q)) score = 82;
			else if (groupScore) score = 70;
			if (!score) continue;
			out.push({
				label: it.label,
				detail: `${g.name} · ${it.detail || ""}`.replace(/ · $/, ""),
				kind: "代码块",
				body: "```" + g.fence + "\n" + it.body + "\n```\n",
				score,
				idx: seq++,
			});
		}
	}
	const limit = q ? Math.max(1, maxItems) : Math.max(60, maxItems);
	return out
		.sort((a, b) => b.score - a.score || a.idx - b.idx)
		.slice(0, limit)
		.map(({ score, idx, ...rest }) => rest);
}

/**
 * 模板浏览器 / 设置页搜索的匹配器：除了标签、说明、分组、类别，
 * 也支持分组别名、围栏名、模板包 id / 名称，避免导入模板包后只记得 /mywidget
 * 却搜不到浏览器里的 card / table。
 */
export function templateMatchesQuery(it, query) {
	const q = String(query || "").trim().toLowerCase();
	if (!q) return true;
	const aliases = Array.isArray(it.aliases) ? it.aliases.join(" ") : "";
	const hay = [
		it.label,
		it.detail,
		it.group,
		it.groupId,
		it.category,
		it.fence,
		it.syntaxType,
		it.packId,
		it.packName,
		aliases,
	]
		.filter(Boolean)
		.join(" ")
		.toLowerCase();
	return hay.includes(q);
}

/**
 * Obsidian 原生语法 + 插件语法候选（正文 @@、手动补全用）。
 * 按标签 / 说明 / 分组 / 类别做包含匹配，中文也能搜（如「嵌入」「看板」）。
 */
export function getObsidianCandidates({ query = "", maxItems = 40 } = {}) {
	const q = String(query || "").trim().toLowerCase();
	const out = [];
	for (const it of OBSIDIAN_TEMPLATES) {
		const label = String(it.label || "").toLowerCase();
		const detail = String(it.detail || "").toLowerCase();
		const group = String(it.group || "").toLowerCase();
		const category = String(it.category || "").toLowerCase();
		const aliases = Array.isArray(it.aliases) ? it.aliases.join(" ").toLowerCase() : "";
		const hay = `${label} ${detail} ${group} ${category} ${it.groupId || ""} ${it.packName || ""} ${aliases}`;
		let score = 10;
		if (q) {
			if (label === q) score = 120;
			else if (label.startsWith(q)) score = 100;
			else if (label.includes(q)) score = 85;
			else if (hay.includes(q)) score = 65;
			else continue;
		}
		// 原生语法排在插件语法前，同类里保持模板库顺序
		if (it.category === "Obsidian") score += 10;
		out.push({
			label: it.label,
			detail: `${it.group} · ${it.detail || ""}`.replace(/ · $/, ""),
			kind: it.category === "Obsidian" ? "Obsidian" : "插件",
			// codeblock 分组的正文在笔记里要带围栏，noteBody 是包好围栏的版本；
			// 代码围栏内补全走 getCandidates()，仍然使用不带围栏的 body。
			body: it.noteBody || it.body,
			score,
		});
	}
	return out
		.map((it, idx) => ({ it, idx }))
		.sort((a, b) => b.it.score - a.it.score || a.idx - b.idx)
		.slice(0, Math.max(1, maxItems))
		.map((x) => x.it);
}

/** 手动补全（Ctrl+Space）候选：光标在正文时给 Obsidian 语法，在代码 / 公式块里给对应语言 */
export function getManualCandidates({ editor, cursor, lang, snippets = [], settings = {} }) {
	if (lang === "__note__") {
		return getObsidianCandidates({ query: "", maxItems: settings.completionMaxItems || 30 });
	}
	return getCandidates({
		editor,
		cursor,
		lang,
		snippets,
		settings: Object.assign({}, settings, { completionMinPrefix: 0, completionFromDocument: false }),
	});
}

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
	const norm = normalizeLang(lang);

	if (settings.completionKeywords !== false) {
		for (const kw of keywordsFor(norm)) {
			const score = matchScore(kw.label, prefix);
			if (!score) continue;
			const key = "kw:" + kw.label;
			if (seen.has(key)) continue;
			seen.add(key);
			out.push({
				label: kw.label,
				detail: kw.detail,
				kind: "模板",
				body: kw.body,
				score: score + 30,
			});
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
 * 返回 { text, cursor, endCursor }，cursor 是插入后的绝对位置。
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
