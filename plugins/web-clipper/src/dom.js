/**
 * 统一的 HTML 解析入口。
 * Obsidian 运行在 Electron / WebView 里，DOMParser 天生可用，
 * 所以不额外引入 DOM 库：桌面端、移动端都能跑。
 */
export function parseDoc(html) {
	if (typeof DOMParser === "undefined") {
		throw new Error("当前环境没有 DOMParser，无法解析网页");
	}
	return new DOMParser().parseFromString(String(html || ""), "text/html");
}
