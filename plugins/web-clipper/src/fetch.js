/**
 * 抓取层：直连 → 站点专用接口 → Jina Reader 兜底
 * 只依赖 Obsidian 的 requestUrl（绕 CORS），不额外装依赖。
 */

const BROWSER_UA =
	"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36";

const BLOCK_HINTS = [
	"安全验证",
	"验证码",
	"请登录",
	"登录后查看",
	"环境异常",
	"访问过于频繁",
	"404 Not Found",
	"页面不存在",
	"Just a moment",
	"Enable JavaScript",
	"Access denied",
	"captcha",
];

export function looksBlocked(text, status) {
	if (!text) return true;
	if (status === 401 || status === 403 || status === 429) return true;

	// 先剔掉脚本/样式/注释，正文里的"验证码"字样不该被当成拦截页
	const cleaned = String(text)
		.replace(/<script[\s\S]*?<\/script>/gi, " ")
		.replace(/<style[\s\S]*?<\/style>/gi, " ")
		.replace(/<!--[\s\S]*?-->/g, " ");
	const titleM = cleaned.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
	const title = titleM ? titleM[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
	const bodyText = cleaned.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
	const isShort = bodyText.length < 800;

	if (isShort && /(安全验证|访问验证|请输入验证码|Just a moment|Attention Required|Access denied|页面不存在|404|Error|登录)/i.test(title)) {
		return true;
	}
	if (isShort && BLOCK_HINTS.some((h) => bodyText.includes(h))) return true;
	return false;
}

/** 猜站点类型，供解析器选择专用规则 */
export function detectSite(url) {
	let host = "";
	try {
		host = new URL(url).hostname.toLowerCase();
	} catch (e) {
		return "generic";
	}
	if (host.includes("zhihu.com")) return "zhihu";
	if (host.includes("mp.weixin.qq.com")) return "wechat";
	if (host.includes("csdn.net")) return "csdn";
	if (host.includes("juejin.cn")) return "juejin";
	if (host === "www.v2ex.com" || host === "v2ex.com") return "v2ex";
	if (host.includes("tieba.baidu.com")) return "tieba";
	if (host.includes("jianshu.com")) return "jianshu";
	if (host.includes("cnblogs.com")) return "cnblogs";
	if (host.includes("sspai.com")) return "sspai";
	if (host.includes("reddit.com")) return "reddit";
	if (host.includes("news.ycombinator.com")) return "hn";
	if (host.includes("discourse")) return "discourse";
	if (host.includes("medium.com")) return "medium";
	if (host.includes("substack.com")) return "substack";
	if (host.includes("github.com")) return "github";
	if (host.includes("bilibili.com")) return "bilibili";
	if (host.includes("douban.com")) return "douban";
	return "generic";
}

function headerOf(headers, name) {
	if (!headers) return "";
	const lower = name.toLowerCase();
	for (const k of Object.keys(headers)) {
		if (k.toLowerCase() === lower) return headers[k];
	}
	return "";
}

/** 处理 GBK 等非 UTF-8 页面，避免中文乱码 */
function decodeBody(res) {
	const ct = String(headerOf(res.headers, "content-type") || "");
	const buf = res.arrayBuffer;
	if (!buf || buf.byteLength === 0) return res.text || "";
	let charset = (ct.match(/charset=["']?([\w-]+)/i) || [])[1] || "";
	if (!charset) {
		// 先按 utf-8 试读开头，找 meta charset
		const peek = new TextDecoder("utf-8").decode(buf.slice(0, 4096));
		const meta = peek.match(/<meta[^>]+charset=["']?([\w-]+)/i);
		if (meta) charset = meta[1];
	}
	if (charset && !/utf-8|utf8/i.test(charset)) {
		try {
			return new TextDecoder(charset.toLowerCase()).decode(buf);
		} catch (e) {
			/* 不支持的编码，回退 utf-8 */
		}
	}
	try {
		return new TextDecoder("utf-8").decode(buf);
	} catch (e) {
		return res.text || "";
	}
}

async function fetchDirect(requestUrl, url, settings) {
	const res = await requestUrl({
		url,
		method: "GET",
		headers: {
			"User-Agent": settings.userAgent || BROWSER_UA,
			Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
			"Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
			"Cache-Control": "no-cache",
		},
		throw: false,
	});
	return {
		ok: res.status >= 200 && res.status < 400,
		status: res.status,
		text: decodeBody(res),
		url,
		contentType: String(headerOf(res.headers, "content-type") || ""),
	};
}

/** Jina Reader：返回现成 markdown，知乎/Reddit 这类强反爬站很有效 */
async function fetchJina(requestUrl, url, settings) {
	const res = await requestUrl({
		url: `https://r.jina.ai/${url}`,
		method: "GET",
		headers: {
			Accept: "text/plain",
			"X-Return-Format": "markdown",
			...(settings.jinaKey ? { Authorization: `Bearer ${settings.jinaKey}` } : {}),
		},
		throw: false,
	});
	if (res.status >= 400) throw new Error(`Jina ${res.status}`);
	const raw = res.text || "";
	// 解析 Jina 的头部：Title / URL Source / Published Time
	const meta = {};
	const bodyStart = raw.indexOf("Markdown Content:");
	let body = raw;
	if (bodyStart >= 0) {
		const head = raw.slice(0, bodyStart);
		for (const line of head.split("\n")) {
			const m = line.match(/^([A-Za-z ]+):\s*(.*)$/);
			if (m) meta[m[1].trim()] = m[2].trim();
		}
		body = raw.slice(bodyStart + "Markdown Content:".length).replace(/^\s*\n/, "");
	}
	return {
		ok: true,
		status: 200,
		kind: "markdown",
		text: body,
		meta: {
			title: meta["Title"] || "",
			url: meta["URL Source"] || url,
			published: meta["Published Time"] || "",
		},
	};
}

const DISCOURSE_HINT = /\/t\/(?:[^/]+)\/(\d+)/;

/** 论坛专用接口：Discourse / Reddit / HN 的 JSON 比 HTML 干净得多 */
async function tryJsonApi(requestUrl, url, settings, site) {
	const u = new URL(url);

	if (site === "reddit") {
		const clean = `${u.origin}${u.pathname.replace(/\/$/, "")}.json?limit=500&raw_json=1`;
		const res = await requestUrl({
			url: clean,
			headers: { "User-Agent": settings.userAgent || BROWSER_UA, Accept: "application/json" },
			throw: false,
		});
		if (res.status === 200 && res.json) return { kind: "reddit", data: res.json };
	}

	if (site === "hn") {
		const id = u.searchParams.get("id");
		if (id) {
			const res = await requestUrl({
				url: `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
				throw: false,
			});
			if (res.status === 200 && res.json) return { kind: "hn", data: res.json };
		}
	}

	// Discourse：几乎所有 Discourse 站点都支持 /t/<slug>/<id>.json
	const m = u.pathname.match(DISCOURSE_HINT);
	if (m && !site_isKnownSpecial(site)) {
		const jsonUrl = `${u.origin}${u.pathname.replace(/\/$/, "")}.json`;
		const res = await requestUrl({
			url: jsonUrl,
			headers: { "User-Agent": settings.userAgent || BROWSER_UA, Accept: "application/json" },
			throw: false,
		});
		if (res.status === 200 && res.json && res.json.post_stream) {
			return { kind: "discourse", data: res.json };
		}
	}
	return null;
}

function site_isKnownSpecial(site) {
	return ["zhihu", "wechat", "csdn", "juejin", "v2ex", "tieba"].includes(site);
}

/**
 * 主入口
 * @returns {{kind:'html'|'markdown'|'json', text?, data?, meta?, via, site, finalUrl}}
 */
export async function fetchPage(requestUrl, url, settings = {}) {
	const site = detectSite(url);

	// 1) 结构化接口优先（论坛）
	try {
		const api = await tryJsonApi(requestUrl, url, settings, site);
		if (api) return { ...api, via: "api", site, finalUrl: url };
	} catch (e) {
		console.warn("[剪藏] JSON 接口失败，继续直连", e);
	}

	// 2) 直连 HTML
	let direct = null;
	try {
		direct = await fetchDirect(requestUrl, url, settings);
	} catch (e) {
		console.warn("[剪藏] 直连失败", e);
	}

	if (direct && direct.ok && !looksBlocked(direct.text, direct.status)) {
		return { kind: "html", text: direct.text, via: "direct", site, finalUrl: url };
	}

	// 3) Jina 兜底
	if (settings.useJina !== false) {
		try {
			const jina = await fetchJina(requestUrl, url, settings);
			if (jina.text && jina.text.trim().length > 120) {
				return { ...jina, via: "jina", site, finalUrl: url };
			}
		} catch (e) {
			console.warn("[剪藏] Jina 失败", e);
		}
	}

	// 4) 都不行：把直连结果交回去（上层会给出明确提示）
	if (direct) {
		return {
			kind: "html",
			text: direct.text,
			via: "direct",
			site,
			finalUrl: url,
			warning:
				direct.status === 403 || direct.status === 401
					? "站点要求登录或触发了反爬（403/401），可在设置里开启 Jina 兜底，或手动复制正文后用「从 HTML 剪藏」"
					: "抓取到的内容可能不完整",
		};
	}
	throw new Error("抓取失败：网络不可达，且 Jina 兜底未开启或失败");
}

/** 把 HTML 字符串直接解析（用于"从剪贴板 HTML 剪藏"） */
export function normalizeInputUrl(input) {
	const s = String(input || "").trim();
	if (!s) return "";
	if (/^https?:\/\//i.test(s)) return s;
	if (/^www\./i.test(s)) return `https://${s}`;
	return "";
}
