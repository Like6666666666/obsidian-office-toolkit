/** 用真实网络跑一遍抓取 + 解析（requestUrl 用 node fetch 代替，DOMParser 用 jsdom 提供） */
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!doctype html><html><body></body></html>");
globalThis.DOMParser = dom.window.DOMParser;
globalThis.document = dom.window.document;
globalThis.Node = dom.window.Node;
import { fetchPage } from "../plugins/web-clipper/src/fetch.js";
import { extractFromHtml, extractFromMarkdown, extractFromJson } from "../plugins/web-clipper/src/extract.js";

async function requestUrl(req) {
	const r = await fetch(req.url, { headers: req.headers || {} });
	const buf = Buffer.from(await r.arrayBuffer());
	const headers = {};
	r.headers.forEach((v, k) => (headers[k] = v));
	return { status: r.status, text: buf.toString("utf8"), arrayBuffer: buf, headers };
}

const urls = process.argv.slice(2);
for (const url of urls) {
	try {
		const res = await fetchPage(requestUrl, url, { useJina: false, userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36" });
		const a = res.kind === "html" ? extractFromHtml(res.text, url) : res.kind === "markdown" ? extractFromMarkdown(res.text, res.meta, url) : extractFromJson(res, url);
		console.log(`\n=== ${url}\nvia=${res.via} kind=${res.kind} 标题=${a.title}\n作者=${a.author} 时间=${a.published} 字数=${a.textLength} 图片=${a.images.length}`);
		console.log(a.markdown.slice(0, 400).replace(/\n+/g, " ⏎ "));
	} catch (e) {
		console.log(`\n=== ${url}\n失败：${e.message}`);
	}
}
