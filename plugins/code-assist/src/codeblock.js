/** 代码块增强：复制/折叠/下载 + 光标定位代码块 + 代码清洗 */

const WRAP_CLASS = "obca-wrap";

export function getCodeText(pre) {
	const code = pre.querySelector("code");
	return (code || pre).textContent || "";
}

export function getLang(pre) {
	const code = pre.querySelector("code");
	if (!code) return "";
	const cls = Array.from(code.classList).find((c) => c.startsWith("language-"));
	return cls ? cls.slice("language-".length) : "";
}

/** 复制文本，Electron 里 navigator.clipboard 可用，失败退回 execCommand */
export async function copyText(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch (e) {
		try {
			const ta = document.createElement("textarea");
			ta.value = text;
			ta.style.position = "fixed";
			ta.style.opacity = "0";
			document.body.appendChild(ta);
			ta.select();
			const ok = document.execCommand("copy");
			document.body.removeChild(ta);
			return ok;
		} catch (e2) {
			return false;
		}
	}
}

/** 给单个代码块加上悬浮操作条 */
export function decorateCodeBlock(pre, opts = {}) {
	if (!pre || pre.dataset.obcaDecorated === "1") return;
	if (pre.closest(`.${WRAP_CLASS}`)) {
		pre.dataset.obcaDecorated = "1";
		return;
	}

	const wrap = document.createElement("div");
	wrap.className = WRAP_CLASS;
	pre.parentNode.insertBefore(wrap, pre);
	wrap.appendChild(pre);
	pre.dataset.obcaDecorated = "1";

	const bar = document.createElement("div");
	bar.className = "obca-bar";
	wrap.appendChild(bar);

	// 复制
	const copyBtn = document.createElement("button");
	copyBtn.className = "obca-btn";
	copyBtn.type = "button";
	copyBtn.textContent = "复制";
	copyBtn.addEventListener("click", async (ev) => {
		ev.preventDefault();
		ev.stopPropagation();
		const ok = await copyText(getCodeText(pre));
		copyBtn.textContent = ok ? "已复制" : "复制失败";
		setTimeout(() => (copyBtn.textContent = "复制"), 1400);
	});
	bar.appendChild(copyBtn);

	// 下载
	if (opts.allowDownload) {
		const dl = document.createElement("button");
		dl.className = "obca-btn";
		dl.type = "button";
		dl.textContent = "下载";
		dl.addEventListener("click", (ev) => {
			ev.preventDefault();
			ev.stopPropagation();
			const ext = extOf(getLang(pre));
			const blob = new Blob([getCodeText(pre)], { type: "text/plain;charset=utf-8" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `snippet.${ext}`;
			a.click();
			setTimeout(() => URL.revokeObjectURL(url), 3000);
		});
		bar.appendChild(dl);
	}

	// 长代码折叠
	const lines = getCodeText(pre).split("\n").length;
	if (opts.foldLines && lines > opts.foldLines) {
		wrap.classList.add("obca-folded");
		const fold = document.createElement("button");
		fold.className = "obca-btn obca-fold-btn";
		fold.type = "button";
		fold.textContent = `展开（${lines} 行）`;
		fold.addEventListener("click", (ev) => {
			ev.preventDefault();
			ev.stopPropagation();
			const folded = wrap.classList.toggle("obca-folded");
			fold.textContent = folded ? `展开（${lines} 行）` : "收起";
		});
		bar.appendChild(fold);
	}
}

export function decorateAll(rootEl, opts = {}) {
	if (!rootEl) return;
	const pres = rootEl.querySelectorAll ? rootEl.querySelectorAll("pre") : [];
	pres.forEach((pre) => {
		const lang = getLang(pre);
		if (/^(mermaid|chart|plantuml|dot|vega)$/i.test(lang)) return;
		decorateCodeBlock(pre, opts);
	});
}

function extOf(lang) {
	const map = {
		js: "js",
		javascript: "js",
		ts: "ts",
		typescript: "ts",
		python: "py",
		py: "py",
		bash: "sh",
		shell: "sh",
		sh: "sh",
		sql: "sql",
		yaml: "yml",
		yml: "yml",
		json: "json",
		html: "html",
		css: "css",
		java: "java",
		go: "go",
		rust: "rs",
		c: "c",
		cpp: "cpp",
		"c++": "cpp",
	};
	return map[(lang || "").toLowerCase()] || "txt";
}

/** 从光标所在行定位代码块；用奇偶配对判断开/闭围栏，避免误判段落 */
export function findFenceRange(editor, atLine) {
	const cur = typeof atLine === "number" ? atLine : editor.getCursor().line;
	const n = editor.lineCount();
	let start = -1;
	let lang = "";
	for (let i = 0; i < n; i++) {
		const m = editor.getLine(i).match(/^\s*(`{3,}|~{3,})(.*)$/);
		if (!m) continue;
		if (start === -1) {
			start = i;
			lang = (m[2] || "").trim().split(/\s+/)[0] || "";
		} else {
			if (cur >= start && cur <= i) return { start, end: i, lang };
			start = -1;
		}
	}
	return null;
}

/**
 * 定位光标所在的数学公式区域。
 * 支持三种写法：$$ … $$、\[ … \]、\begin{env} … \end{env}。
 * 单行写法（$$ E=mc^2 $$）也能识别。
 */
export function findMathRange(editor, atLine) {
	const cur = typeof atLine === "number" ? atLine : editor.getCursor().line;
	const n = editor.lineCount();
	const at = (i) => editor.getLine(i) || "";

	// $$ … $$
	let open = -1;
	for (let i = 0; i < n; i++) {
		const s = at(i).trim();
		if (!s.startsWith("$$")) continue;
		const single = s.length > 4 && s.endsWith("$$");
		if (single) {
			if (i === cur) return { start: i, end: i, lang: "latex" };
			continue;
		}
		if (open === -1) open = i;
		else {
			if (cur >= open && cur <= i) return { start: open, end: i, lang: "latex" };
			open = -1;
		}
	}

	// \[ … \]
	open = -1;
	for (let i = 0; i < n; i++) {
		const s = at(i).trim();
		if (s.startsWith("\\[")) {
			const single = s.length > 4 && s.endsWith("\\]");
			if (single) {
				if (i === cur) return { start: i, end: i, lang: "latex" };
				continue;
			}
			open = i;
			continue;
		}
		if (s.startsWith("\\]") && open !== -1) {
			if (cur >= open && cur <= i) return { start: open, end: i, lang: "latex" };
			open = -1;
		}
	}

	// \begin{env} … \end{env}，支持嵌套
	const stack = [];
	for (let i = 0; i < n; i++) {
		const line = at(i);
		const begins = line.match(/\\begin\{([\w*]+)\}/g) || [];
		const ends = line.match(/\\end\{([\w*]+)\}/g) || [];
		for (const b of begins) stack.push({ env: b.replace(/\\begin\{|\}/g, ""), line: i });
		for (const e of ends) {
			const env = e.replace(/\\end\{|\}/g, "");
			for (let k = stack.length - 1; k >= 0; k--) {
				if (stack[k].env !== env) continue;
				const st = stack[k];
				stack.length = k;
				if (cur >= st.line && cur <= i) return { start: st.line, end: i, lang: "latex" };
				break;
			}
		}
	}
	return null;
}

/**
 * 统一入口：光标在代码围栏里就返回围栏，在公式块里就返回公式块。
 * 补全与手动命令都用它，避免两边逻辑分叉。
 */
export function findCompletionRegion(editor, atLine) {
	const fence = findFenceRange(editor, atLine);
	if (fence) return { ...fence, kind: "fence" };
	const math = findMathRange(editor, atLine);
	if (math) return { ...math, kind: "math" };
	return null;
}

/** 取光标所在代码块的内容（不含围栏） */
export function readFencedCode(editor) {
	const r = findFenceRange(editor);
	if (!r) return null;
	const lines = [];
	for (let i = r.start + 1; i < r.end; i++) lines.push(editor.getLine(i));
	return { lang: r.lang, code: lines.join("\n"), range: r };
}

/** 清洗从网页复制来的代码：不可见字符、NBSP、全角空格，可选中文标点 */
export function sanitizeCode(text, opts = {}) {
	let s = text
		.replace(/\u00a0/g, " ")
		.replace(/[\u200b\u200c\u200d\u2060\ufeff]/g, "")
		.replace(/\u3000/g, " ");
	if (opts.fixPunctuation) {
		s = s
			.replace(/[\u201c\u201d]/g, '"')
			.replace(/[\u2018\u2019]/g, "'")
			.replace(/\uff1b/g, ";")
			.replace(/\uff0c/g, ",")
			.replace(/\uff1a/g, ":")
			.replace(/\uff08/g, "(")
			.replace(/\uff09/g, ")");
	}
	return s;
}
