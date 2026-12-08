/**
 * HTML → Markdown
 * 只处理网页正文里常见的那批标签，够用且不引入额外依赖。
 */

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "CANVAS", "IFRAME", "FORM", "INPUT", "BUTTON"]);
const BLOCK = new Set([
	"ARTICLE", "SECTION", "DIV", "MAIN", "HEADER", "FOOTER", "ASIDE", "NAV",
	"FIGURE", "FIGCAPTION", "ADDRESS", "DETAILS", "SUMMARY", "DL", "DT", "DD",
]);

function abs(url, base) {
	if (!url) return "";
	const s = String(url).trim();
	if (/^(data:|mailto:|tel:|javascript:|#)/i.test(s)) return s;
	try {
		return new URL(s, base || "https://example.com").href;
	} catch (e) {
		return s;
	}
}

const collapse = (s) => s.replace(/[ \t\r\n\f\v]+/g, " ");

function inline(node, ctx) {
	if (node.nodeType === 3) {
		const t = collapse(node.textContent || "");
		return t;
	}
	if (node.nodeType !== 1) return "";
	const tag = node.tagName;
	if (SKIP.has(tag)) return "";

	switch (tag) {
		case "STRONG":
		case "B": {
			const t = children(node, ctx).trim();
			return t ? `**${t}**` : "";
		}
		case "EM":
		case "I": {
			const t = children(node, ctx).trim();
			return t ? `*${t}*` : "";
		}
		case "DEL":
		case "S":
		case "STRIKE": {
			const t = children(node, ctx).trim();
			return t ? `~~${t}~~` : "";
		}
		case "CODE": {
			const t = node.textContent || "";
			const fence = t.includes("`") ? "``" : "`";
			return `${fence}${t}${fence}`;
		}
		case "A": {
			const href = abs(node.getAttribute("href"), ctx.baseUrl);
			const text = children(node, ctx).trim() || href;
			if (!href || href === text) return text;
			return `[${text}](${href})`;
		}
		case "IMG": {
			const raw =
				node.getAttribute("data-src") ||
				node.getAttribute("data-actualsrc") ||
				node.getAttribute("data-original") ||
				node.getAttribute("src");
			const src = abs(raw, ctx.baseUrl);
			if (!src) return "";
			const alt = (node.getAttribute("alt") || "").replace(/[\[\]]/g, "");
			ctx.images.push({ url: src, alt });
			return `![${alt}](${src})`;
		}
		case "BR":
			return "\n";
		case "SUP":
			return `^${children(node, ctx)}^`;
		case "SUB":
			return `~${children(node, ctx)}~`;
		default:
			return children(node, ctx);
	}
}

function block(node, ctx) {
	const tag = node.tagName;
	if (SKIP.has(tag)) return "";

	switch (tag) {
		case "H1":
		case "H2":
		case "H3":
		case "H4":
		case "H5":
		case "H6": {
			const level = Number(tag[1]);
			const t = inlineChildren(node, ctx).trim();
			return t ? `${"#".repeat(level)} ${t}\n\n` : "";
		}
		case "P":
		case "SUMMARY":
		case "DT": {
			const t = inlineChildren(node, ctx).trim();
			return t ? `${t}\n\n` : "";
		}
		case "DD": {
			const t = inlineChildren(node, ctx).trim();
			return t ? `: ${t}\n\n` : "";
		}
		case "PRE": {
			const code = node.querySelector("code") || node;
			const text = (code.textContent || "").replace(/\n+$/, "");
			const cls = (code.className || "") + " " + (node.className || "");
			const langM = cls.match(/language-([\w+#.-]+)/);
			const lang = langM ? langM[1] : "";
			const fence = text.includes("```") ? "~~~~" : "```";
			return `${fence}${lang}\n${text}\n${fence}\n\n`;
		}
		case "BLOCKQUOTE": {
			const t = children(node, ctx).trim();
			if (!t) return "";
			return (
				t
					.split("\n")
					.map((l) => (l.trim() ? `> ${l}` : ">"))
					.join("\n") + "\n\n"
			);
		}
		case "UL":
		case "OL": {
			const ordered = tag === "OL";
			const start = parseInt(node.getAttribute("start") || "1", 10) || 1;
			let idx = 0;
			const items = [];
			for (const li of Array.from(node.children)) {
				if (li.tagName !== "LI") continue;
				const marker = ordered ? `${start + idx}. ` : "- ";
				items.push(renderLi(li, ctx, marker));
				idx++;
			}
			return items.length ? items.join("\n") + "\n\n" : "";
		}
		case "TABLE":
			return renderTable(node, ctx);
		case "HR":
			return "---\n\n";
		case "FIGURE": {
			const parts = [];
			const img = node.querySelector("img");
			if (img) parts.push(block(img, ctx) || inline(img, ctx));
			const cap = node.querySelector("figcaption");
			if (cap) {
				const t = inlineChildren(cap, ctx).trim();
				if (t) parts.push(`*${t}*`);
			}
			return parts.length ? parts.join("\n\n") + "\n\n" : children(node, ctx);
		}
		case "IMG":
			return inline(node, ctx) + "\n\n";
		case "IFRAME":
			return "";
		default: {
			const t = children(node, ctx);
			if (BLOCK.has(tag)) return t.trim() ? `${t.trim()}\n\n` : "";
			return t;
		}
	}
}

function renderLi(li, ctx, marker) {
	const parts = [];
	let inlinePart = "";
	for (const child of Array.from(li.childNodes)) {
		if (child.nodeType === 1 && (child.tagName === "UL" || child.tagName === "OL")) {
			const t = block(child, ctx).trim();
			if (t) {
				parts.push(
					t
						.split("\n")
						.map((l) => `  ${l}`)
						.join("\n"),
				);
			}
		} else if (child.nodeType === 1 && child.tagName === "P") {
			inlinePart += inlineChildren(child, ctx).trim() + "\n";
		} else {
			inlinePart += inline(child, ctx);
		}
	}
	const body = inlinePart.trim().replace(/\n/g, "\n  ");
	const first = `${marker}${body}`;
	return parts.length ? `${first}\n${parts.join("\n")}` : first;
}

function renderTable(table, ctx) {
	const rows = Array.from(table.querySelectorAll("tr")).map((tr) =>
		Array.from(tr.querySelectorAll("th,td")).map((cell) =>
			inlineChildren(cell, ctx)
				.replace(/\|/g, "\\|")
				.replace(/\n+/g, " ")
				.trim(),
		),
	);
	if (!rows.length) return "";
	const width = Math.max(...rows.map((r) => r.length));
	const norm = rows.map((r) => {
		const out = r.slice();
		while (out.length < width) out.push("");
		return out;
	});
	const line = (cells) => `| ${cells.join(" | ")} |`;
	const sep = `| ${Array.from({ length: width }, () => "---").join(" | ")} |`;
	return `${line(norm[0])}\n${sep}\n${norm.slice(1).map(line).join("\n")}\n\n`;
}

/* 拼接时丢掉"站在换行口上的纯空格"，否则会出现行首缩进 */
function join(out, piece) {
	if (!piece) return out;
	if (/^ +$/.test(piece)) {
		if (!out || /[\s]$/.test(out)) return out;
		return out + " ";
	}
	return out + piece;
}

function inlineChildren(node, ctx) {
	let out = "";
	for (const child of Array.from(node.childNodes)) out = join(out, inline(child, ctx));
	return out;
}

function children(node, ctx) {
	let out = "";
	for (const child of Array.from(node.childNodes)) {
		out = join(out, child.nodeType === 1 ? block(child, ctx) : inline(child, ctx));
	}
	return out;
}

/** 收尾清理：去多余空行、去行尾空格，但保留代码块内格式 */
export function cleanupMarkdown(md) {
	const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
	const out = [];
	let inFence = false;
	let blankRun = 0;
	for (const raw of lines) {
		const line = raw;
		if (/^(\s*)(```|~~~)/.test(line)) inFence = !inFence;
		if (inFence) {
			out.push(line.replace(/[ \t]+$/, ""));
			blankRun = 0;
			continue;
		}
		if (!line.trim()) {
			blankRun++;
			if (blankRun > 1) continue;
			out.push("");
			continue;
		}
		blankRun = 0;
		out.push(line.replace(/[ \t]+$/, ""));
	}
	while (out.length && !out[out.length - 1].trim()) out.pop();
	return out.join("\n").trim();
}

/** 用 linkedom 的 DOM 节点转 markdown */
export function nodeToMarkdown(rootNode, baseUrl) {
	const ctx = { baseUrl, images: [] };
	const md = children(rootNode, ctx);
	return { markdown: cleanupMarkdown(md), images: ctx.images };
}
