/**
 * Obsidian 自带「嵌入网页」语法
 * ------------------------------------------------------------------
 * 官方帮助（Embed web pages）：
 *   - 普通网页：<iframe src="URL"></iframe>
 *   - YouTube：![](https://www.youtube.com/watch?v=ID)（与外部图片相同写法）
 *   - 推文：![](https://twitter.com/user/status/ID)
 * B 站页面本身禁止被 iframe 嵌套，所以换成官方播放器地址，外壳仍是 iframe。
 * 纯函数，方便单测。
 */

/** 从一段文本 / 剪贴板内容里取出网址；不是网址返回空字符串 */
export function extractUrl(text) {
	const s = String(text ?? "").trim();
	if (!s) return "";
	let url = s;
	const m = s.match(/https?:\/\/[^\s<>"']+/i);
	if (m) {
		url = m[0];
	} else {
		// 没写协议：看起来像域名才补 https://
		if (!/^[\w-]+(\.[\w-]+)+([\/?#].*)?$/.test(s)) return "";
		url = "https://" + s;
	}
	// 去掉粘在末尾的标点
	url = url.replace(/[),.;!?，。；：、）】]+$/g, "");
	return url;
}

function escapeAttr(s) {
	return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function youtubeId(u) {
	if (/youtu\.be$/i.test(u.hostname)) {
		const id = u.pathname.split("/").filter(Boolean)[0] || "";
		return /^[\w-]{6,}$/.test(id) ? id : "";
	}
	if (/(^|\.)youtube\.com$/i.test(u.hostname) || /(^|\.)youtube-nocookie\.com$/i.test(u.hostname)) {
		const v = u.searchParams.get("v");
		if (v && /^[\w-]{6,}$/.test(v)) return v;
		const m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/);
		if (m) return m[1];
	}
	return "";
}

/**
 * 把网址转成 Obsidian 内置嵌入语法。
 * 返回 { kind, syntax, url }；不是有效网址返回 null。
 */
export function buildWebEmbed(rawUrl) {
	const url = extractUrl(rawUrl);
	if (!url) return null;
	let u;
	try {
		u = new URL(url);
	} catch (e) {
		return null;
	}

	// YouTube：官方帮助推荐与外部图片相同的 Markdown 写法
	const yt = youtubeId(u);
	if (yt) {
		return { kind: "youtube", syntax: `![](https://www.youtube.com/watch?v=${yt})`, url };
	}

	// 推文 / X：同样用 ![](url)
	if (/(^|\.)(twitter\.com|x\.com)$/i.test(u.hostname) && /\/status\//.test(u.pathname)) {
		return { kind: "tweet", syntax: `![](${url})`, url };
	}

	// B 站：页面禁止 iframe，改用官方播放器地址
	if (/(^|\.)bilibili\.com$/i.test(u.hostname)) {
		const m = u.pathname.match(/\/video\/(BV[\w]+)/i);
		const bv = u.searchParams.get("bvid") || (m ? m[1] : "");
		if (bv && /^BV[\w]+$/i.test(bv)) {
			const page = u.searchParams.get("p") || "1";
			return {
				kind: "bilibili",
				syntax: `<iframe src="https://player.bilibili.com/player.html?bvid=${bv}&page=${page}" width="100%" height="480"></iframe>`,
				url,
			};
		}
	}

	// 普通网页：Obsidian 官方内置 iframe 语法
	return { kind: "webpage", syntax: `<iframe src="${escapeAttr(url)}"></iframe>`, url };
}

/** 给提示文案用的中文类型名 */
export function embedKindLabel(kind) {
	const map = {
		youtube: "YouTube 视频",
		tweet: "推文 / X",
		bilibili: "B 站视频",
		webpage: "网页 iframe",
	};
	return map[kind] || "网页";
}