import { Readability } from "@mozilla/readability";
import { parseDoc } from "./dom.js";
import { nodeToMarkdown, cleanupMarkdown } from "./markdown.js";
import { detectSite } from "./fetch.js";

/** 各站点正文容器：命中就省掉 Readability 的猜测 */
const SITE_RULES = {
	zhihu: {
		content: [".Post-RichTextContainer", ".RichContent-inner", ".RichText.ztext", ".RichContent"],
		title: [".Post-Title", ".QuestionHeader-title"],
		author: [".AuthorInfo-name", ".UserLink-link"],
	},
	wechat: {
		content: ["#js_content", ".rich_media_content"],
		title: ["#activity-name", ".rich_media_title"],
		author: ["#js_name", ".rich_media_meta_nickname"],
		published: ["#publish_time"],
	},
	csdn: {
		content: ["#content_views", ".blog-content-box .article_content", "article.baidu_pl"],
		title: [".title-article", "h1.title"],
		author: [".follow-nickName", ".profile-intro-name"],
		published: [".time"],
	},
	juejin: {
		content: [".article-content", "#articleContent", ".markdown-body"],
		title: [".article-title", "h1"],
		author: [".author-name", ".username"],
		published: [".time", ".date"],
	},
	v2ex: {
		content: ["div.topic_content", ".topic_content", "div.cell.item"],
		title: ["h1"],
	},
	tieba: {
		content: [".d_post_content_main", ".d_post_content"],
		title: [".core_title_txt", "h1"],
	},
	jianshu: {
		content: ["article", ".show-content", ".article"],
		title: ["h1", ".title"],
		author: [".author .name", ".nickname"],
	},
	cnblogs: {
		content: ["#cnblogs_post_body", ".postBody"],
		title: ["#cb_post_title_url", "h1"],
		author: ["#post_author", ".author"],
		published: ["#post-date"],
	},
	sspai: {
		content: [".article-content", ".content", "article"],
		title: ["h1", ".title"],
	},
	bilibili: {
		content: [".article-content", ".opus-module-content", ".read-article-holder"],
		title: ["h1", ".article-title"],
		author: [".up-name", ".author"],
	},
	douban: {
		content: ["#link-report", ".note-content", ".article"],
		title: ["h1", "span.title"],
	},
	github: {
		content: [".markdown-body", ".comment-body", "article"],
		title: ["h1", ".markdown-title"],
	},
	generic: { content: ["article", "main", "#content", ".post-content", ".entry-content"] },
};

function text(node) {
	return (node && node.textContent ? node.textContent : "").replace(/\s+/g, " ").trim();
}

function metaContent(document, names) {
	for (const n of names) {
		const el =
			document.querySelector(`meta[property="${n}"]`) ||
			document.querySelector(`meta[name="${n}"]`);
		if (el) {
			const v = el.getAttribute("content");
			if (v) return v.trim();
		}
	}
	return "";
}

function fromJsonLd(document) {
	try {
		const scripts = document.querySelectorAll('script[type="application/ld+json"]');
		for (const s of Array.from(scripts)) {
			const raw = s.textContent || "";
			const data = JSON.parse(raw);
			const list = Array.isArray(data) ? data : data["@graph"] ? data["@graph"] : [data];
			for (const item of list) {
				if (!item || typeof item !== "object") continue;
				if (item.headline || item.name || item.datePublished) {
					return {
						title: item.headline || item.name || "",
						author: typeof item.author === "object" ? item.author.name || "" : item.author || "",
						published: item.datePublished || "",
					};
				}
			}
		}
	} catch (e) {
		/* JSON-LD 坏了就算了 */
	}
	return {};
}

function cleanTitle(title, siteName) {
	let t = (title || "").replace(/\s+/g, " ").trim();
	if (!t) return "";
	// 去掉 " - 站点名" / "_站点名" 这类尾巴
	const tails = [" - ", " | ", "_", " — "];
	for (const tail of tails) {
		const idx = t.lastIndexOf(tail);
		if (idx > 8) {
			const head = t.slice(0, idx).trim();
			const last = t.slice(idx + tail.length).trim();
			if (siteName && last.includes(siteName)) t = head;
			else if (last.length <= 20 && !last.includes("?")) t = head;
		}
	}
	return t || title || "";
}

/** 兜底：找 <p> 文字最多的容器 */
function densestBlock(document) {
	let best = null;
	let bestScore = 0;
	const candidates = Array.from(document.querySelectorAll("div,article,section,main"));
	for (const el of candidates) {
		const ps = Array.from(el.querySelectorAll("p"));
		if (ps.length < 2) continue;
		const len = ps.reduce((n, p) => n + (p.textContent || "").length, 0);
		const links = el.querySelectorAll("a").length;
		const score = len - links * 8;
		if (score > bestScore && len > 200) {
			bestScore = score;
			best = el;
		}
	}
	return best;
}

/**
 * @param {string} html
 * @param {string} url
 * @returns {{title,author,published,siteName,markdown,images,excerpt,quality}}
 */
export function extractFromHtml(html, url) {
	const site = detectSite(url);
	const rule = SITE_RULES[site] || SITE_RULES.generic;
	const document = parseDoc(html);

	const jsonLd = fromJsonLd(document);
	const siteName =
		metaContent(document, ["og:site_name", "twitter:site", "application-name"]) ||
		(new URL(url).hostname || "").replace(/^www\./, "");

	let title =
		metaContent(document, ["og:title", "twitter:title"]) ||
		jsonLd.title ||
		text(document.querySelector("h1")) ||
		text(document.querySelector("title"));
	let author =
		metaContent(document, ["author", "article:author", "og:article:author"]) ||
		jsonLd.author ||
		"";
	let published =
		metaContent(document, [
			"article:published_time",
			"og:article:published_time",
			"publishdate",
			"pubdate",
			"date",
		]) ||
		jsonLd.published ||
		"";

	let contentNode = null;
	// 1) 站点专用容器（取文本最长的那个，避免命中评论框之类）
	let bestLen = 0;
	for (const sel of rule.content || []) {
		for (const el of Array.from(document.querySelectorAll(sel))) {
			const len = (el.textContent || "").length;
			if (len > bestLen) {
				bestLen = len;
				contentNode = el;
			}
		}
	}
	if (contentNode && bestLen < 200) contentNode = null;

	// 2) Readability
	let readability = null;
	if (!contentNode) {
		try {
			// 重新解析一份干净的 document 交给 Readability，避免它改动原树
			const cleanDoc = parseDoc(html);
			readability = new Readability(cleanDoc, { charThreshold: 120 }).parse();
		} catch (e) {
			console.warn("[剪藏] Readability 失败", e);
		}
		if (readability && readability.content) {
			const d2 = parseDoc(`<div id="__r">${readability.content}</div>`);
			contentNode = d2.querySelector("#__r");
			title = readability.title || title;
			author = author || readability.byline || "";
			published = published || readability.publishedTime || "";
		}
	}

	// 3) 兜底
	if (!contentNode) contentNode = densestBlock(document) || document.body;

	// 站点专用标题/作者
	if (rule.title && (!title || title.length < 2)) {
		for (const sel of rule.title) {
			const t = text(document.querySelector(sel));
			if (t) {
				title = t;
				break;
			}
		}
	}
	if (rule.author && !author) {
		for (const sel of rule.author) {
			const t = text(document.querySelector(sel));
			if (t) {
				author = t;
				break;
			}
		}
	}
	if (rule.published && !published) {
		for (const sel of rule.published) {
			const t = text(document.querySelector(sel));
			if (t) {
				published = t;
				break;
			}
		}
	}

	const bodyHtml = contentNode.innerHTML || "";
	const { markdown, images } = nodeToMarkdown(contentNode, url);
	const textLen = markdown.replace(/[#>*`\-\[\]()\s]/g, "").length;

	return {
		site,
		url,
		title: cleanTitle(title, siteName) || "未命名页面",
		author: (author || "").replace(/\s+/g, " ").trim(),
		published: (published || "").trim(),
		siteName,
		markdown,
		images,
		excerpt: metaContent(document, ["og:description", "description", "twitter:description"]),
		textLength: textLen,
		rawHtmlLength: bodyHtml.length,
	};
}

/** Jina Reader 已经给了 markdown，直接收拾一下 */
export function extractFromMarkdown(markdown, meta, url) {
	const md = cleanupMarkdown(markdown || "");
	const images = [];
	const re = /!\[([^\]]*)\]\(([^)\s]+)/g;
	let m;
	while ((m = re.exec(md))) images.push({ url: m[2], alt: m[1] });

	return {
		site: detectSite(url),
		url,
		title: (meta.title || "").trim() || "未命名页面",
		author: (meta.author || "").trim(),
		published: (meta.published || "").trim(),
		siteName: new URL(url).hostname.replace(/^www\./, ""),
		markdown: md,
		images,
		excerpt: "",
		textLength: md.length,
	};
}

function tsToIso(ts) {
	const d = new Date((ts || 0) * 1000);
	return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

/** 论坛 JSON → 统一结构 */
export function extractFromJson(api, url) {
	if (api.kind === "discourse") {
		const d = api.data;
		const posts = (d.post_stream && d.post_stream.posts) || [];
		const first = posts[0] || {};
		const { markdown, images } = first.cooked
			? nodeToMarkdown(parseDoc(`<div id="__p">${first.cooked}</div>`).querySelector("#__p"), url)
			: { markdown: "", images: [] };

		const replies = posts.slice(1).map((p) => {
			const { markdown: body } = p.cooked
				? nodeToMarkdown(parseDoc(`<div id="__p">${p.cooked}</div>`).querySelector("#__p"), url)
				: { markdown: "" };
			const who = p.username || p.name || "匿名";
			const when = (p.created_at || "").slice(0, 10);
			return `### ${who} · ${when}\n\n${body}`;
		});

		return {
			site: "discourse",
			url,
			title: d.title || "论坛主题",
			author: first.username || "",
			published: (first.created_at || "").slice(0, 10),
			siteName: new URL(url).hostname,
			markdown: replies.length
				? `${markdown}\n\n## 回复（${replies.length}）\n\n${replies.join("\n\n")}`
				: markdown,
			images,
			excerpt: "",
			textLength: markdown.length,
		};
	}

	if (api.kind === "reddit") {
		const post = api.data[0].data.children[0].data;
		const comments = [];
		const walk = (listing, depth) => {
			for (const c of listing.data.children) {
				const cd = c.data;
				if (!cd || !cd.body) continue;
				comments.push(`${"  ".repeat(depth)}- **${cd.author}**：${cd.body.replace(/\n/g, "\n  ")}`);
				if (cd.replies && cd.replies.data) walk(cd.replies, depth + 1);
			}
		};
		if (api.data[1] && api.data[1].data) walk(api.data[1], 0);
		return {
			site: "reddit",
			url,
			title: post.title || "Reddit 帖子",
			author: post.author || "",
			published: tsToIso(post.created_utc),
			siteName: `r/${post.subreddit}`,
			markdown: `${post.selftext || ""}\n\n${comments.length ? `## 评论（${comments.length}）\n\n${comments.join("\n")}` : ""}`,
			images: [],
			excerpt: "",
			textLength: (post.selftext || "").length,
		};
	}

	if (api.kind === "hn") {
		const d = api.data;
		const doc2 = parseDoc(`<div id="__t">${d.text || ""}</div>`);
		const { markdown, images } = nodeToMarkdown(doc2.querySelector("#__t"), url);
		return {
			site: "hn",
			url,
			title: d.title || "Hacker News",
			author: d.by || "",
			published: tsToIso(d.time),
			siteName: "Hacker News",
			markdown: `${markdown}\n\n${d.url ? `原文链接：${d.url}` : ""}`,
			images,
			excerpt: "",
			textLength: markdown.length,
		};
	}

	throw new Error("未知的接口类型");
}
