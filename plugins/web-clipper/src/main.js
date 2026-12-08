import {
	Plugin,
	Notice,
	Modal,
	Setting,
	PluginSettingTab,
	normalizePath,
	requestUrl,
} from "obsidian";
import { fetchPage, normalizeInputUrl, detectSite } from "./fetch.js";
import { extractFromHtml, extractFromMarkdown, extractFromJson } from "./extract.js";
import { summarize } from "./ai.js";

const DEFAULT_TEMPLATE = `---
type: 剪藏
title: '{{title}}'
source: '{{source}}'
author: '{{author}}'
published: '{{published}}'
url: '{{url}}'
clipped: {{datetime}}
tags:
  - 剪藏
{{tags}}
---

# {{title}}

> 来源：[{{source}}]({{url}}) · {{author}} · {{published}}

{{summary}}

{{content}}

## 我的批注

`;

const DEFAULT_SETTINGS = {
	clipDir: "剪藏",
	attachDir: "附件/剪藏",
	templatePath: "模板/网页剪藏.md",
	fileNamePattern: "{{title}}",
	downloadImages: true,
	maxImages: 40,
	useJina: true,
	jinaKey: "",
	userAgent:
		"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
	skipExisting: true,
	appendSourceFooter: true,
	aiSummary: false,
	aiProvider: "ollama",
	aiEndpoint: "http://10.204.0.169:11434",
	aiModel: "qwen2.5:7b",
	aiKey: "",
};

/* ------------------------------ 输入弹窗 ------------------------------ */

class UrlModal extends Modal {
	constructor(app, preset, onSubmit) {
		super(app);
		this.onSubmit = onSubmit;
		this.preset = preset || "";
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "剪藏网页" });
		const p = contentEl.createEl("p", {
			text: "支持文章、博客、知乎、论坛（Discourse/V2EX/Reddit）、公众号等。",
		});
		p.style.cssText = "margin:0 0 10px;color:var(--text-muted);font-size:13px;";
		const input = contentEl.createEl("input", { type: "text" });
		input.value = this.preset;
		input.placeholder = "https://…";
		input.style.cssText =
			"width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
		input.focus();
		input.select();
		const go = () => {
			const url = normalizeInputUrl(input.value);
			if (!url) return new Notice("看起来不是一个网址");
			this.close();
			this.onSubmit(url);
		};
		input.addEventListener("keydown", (e) => e.key === "Enter" && go());
		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "开始剪藏", cls: "mod-cta" }).addEventListener("click", go);
	}
	onClose() {
		this.contentEl.empty();
	}
}

class BatchModal extends Modal {
	constructor(app, onSubmit) {
		super(app);
		this.onSubmit = onSubmit;
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "批量剪藏" });
		const p = contentEl.createEl("p", {
			text: "一行一个网址，按顺序抓取，失败的会列在最后。",
		});
		p.style.cssText = "margin:0 0 10px;color:var(--text-muted);font-size:13px;";
		const ta = contentEl.createEl("textarea");
		ta.placeholder = "https://a.com/post/1\nhttps://b.com/post/2";
		ta.style.cssText =
			"width:100%;height:180px;padding:8px;font-family:var(--font-monospace);border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:12px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "开始", cls: "mod-cta" }).addEventListener("click", () => {
			const urls = ta.value
				.split("\n")
				.map((l) => normalizeInputUrl(l))
				.filter(Boolean);
			this.close();
			if (!urls.length) return new Notice("没有识别到有效网址");
			this.onSubmit(urls);
		});
	}
	onClose() {
		this.contentEl.empty();
	}
}

/* ------------------------------ 主插件 ------------------------------ */

export default class WebClipperPlugin extends Plugin {
	async onload() {
		await this.loadSettings();
		this.running = false;

		this.addCommand({
			id: "clip-url",
			name: "剪藏网页（输入网址）",
			callback: async () => {
				const cb = await this.readClipboard();
				new UrlModal(this.app, normalizeInputUrl(cb) || "", (url) => this.clipOne(url)).open();
			},
		});

		this.addCommand({
			id: "clip-clipboard",
			name: "剪藏剪贴板里的链接",
			callback: async () => {
				const text = await this.readClipboard();
				const urls = String(text || "")
					.split(/\s+/)
					.map((t) => normalizeInputUrl(t))
					.filter(Boolean);
				if (!urls.length) return new Notice("剪贴板里没有可识别的网址");
				this.clipQueue(urls);
			},
		});

		this.addCommand({
			id: "clip-batch",
			name: "批量剪藏（多行网址）",
			callback: () => new BatchModal(this.app, (urls) => this.clipQueue(urls)).open(),
		});

		this.addCommand({
			id: "clip-current-source",
			name: "重新剪藏当前笔记的原文",
			callback: async () => {
				const file = this.app.workspace.getActiveFile();
				if (!file) return new Notice("先打开一篇剪藏笔记");
				const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
				const url = fm && (fm.url || fm.source_url);
				if (!url) return new Notice("这篇笔记的 frontmatter 里没有 url");
				await this.clipOne(String(url), { overwritePath: file.path });
			},
		});

		this.addSettingTab(new ClipperSettingTab(this.app, this));
	}

	async readClipboard() {
		try {
			return await navigator.clipboard.readText();
		} catch (e) {
			return "";
		}
	}

	/* ------------------------- 队列 ------------------------- */

	async clipQueue(urls) {
		if (this.running) return new Notice("已经在剪藏了，等这一批跑完");
		this.running = true;
		const ok = [];
		const failed = [];
		const notice = new Notice("准备剪藏…", 0);
		try {
			for (let i = 0; i < urls.length; i++) {
				notice.setMessage(`剪藏中 ${i + 1}/${urls.length}\n${urls[i]}`);
				try {
					const file = await this.clipOne(urls[i], { silent: true });
					if (file) ok.push(file.path);
					else ok.push(`（已存在）${urls[i]}`);
				} catch (e) {
					console.error("[剪藏]", urls[i], e);
					failed.push(`${urls[i]} —— ${e.message || e}`);
				}
			}
		} finally {
			notice.hide();
			this.running = false;
		}
		const lines = [`剪藏完成：成功 ${ok.length} 篇${failed.length ? `，失败 ${failed.length} 篇` : ""}`];
		if (ok.length) lines.push(...ok.slice(0, 4));
		if (failed.length) lines.push("失败：", ...failed.slice(0, 4));
		new Notice(lines.join("\n"), failed.length ? 8000 : 4000);
	}

	/* ------------------------- 单篇 ------------------------- */

	async clipOne(url, opts = {}) {
		const settings = this.settings;

		if (settings.skipExisting && !opts.overwritePath) {
			const existing = this.findExisting(url);
			if (existing) {
				new Notice(`已经剪藏过：${existing.path}`);
				return null;
			}
		}

		const notice = new Notice(`抓取中…\n${url}`, 0);
		let article;
		try {
			const res = await fetchPage(requestUrl, url, settings);
			notice.setMessage("解析正文…");
			if (res.kind === "html") {
				article = extractFromHtml(res.text, res.finalUrl || url);
			} else if (res.kind === "markdown") {
				article = extractFromMarkdown(res.text, res.meta || {}, url);
			} else {
				article = extractFromJson(res, url);
			}
			if (res.warning) new Notice(`注意：${res.warning}`);
			article.via = res.via;
		} catch (e) {
			notice.hide();
			throw e;
		}

		if (!article || article.textLength < 60) {
			notice.hide();
			throw new Error("正文太短或没解析出来（可能被反爬、需要登录，或页面靠 JS 渲染）");
		}

		const now = new Date();
		const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
		const quote = (v) => String(v || "").replace(/'/g, "’").replace(/\r?\n/g, " ");
		const ctx = {
			date: dateStr,
			time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
			datetime: `${dateStr} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
			title: quote(article.title),
			source: quote(article.siteName || hostOf(url)),
			author: quote(article.author || ""),
			published: fmtDate(article.published),
			url,
			content: "",
			summary: "",
			tags: "",
		};

		// 文件名先定下来，图片按它命名
		const folder = normalizePath(this.settings.clipDir || "");
		const base = safeName(renderVars(this.settings.fileNamePattern || "{{title}}", ctx));
		let path = await this.uniquePath(folder, base, opts.overwritePath);

		// 图片
		if (settings.downloadImages) {
			notice.setMessage("下载图片…");
			try {
				article.markdown = await this.localizeImages(article, base);
			} catch (e) {
				console.warn("[剪藏] 图片下载失败", e);
			}
		}

		// AI 摘要
		let summaryBlock = "";
		if (settings.aiSummary && settings.aiEndpoint) {
			notice.setMessage("生成摘要…");
			try {
				const s = await summarize(requestUrl, settings, article.title, article.markdown);
				if (s) {
					summaryBlock = buildSummary(s);
					ctx.tags = s.tags.map((t) => `  - ${t}`).join("\n");
				}
			} catch (e) {
				console.warn("[剪藏] 摘要失败", e);
				new Notice("AI 摘要失败，已跳过（正文照常保存）");
			}
		}
		if (!summaryBlock && article.excerpt) {
			summaryBlock = `> ${article.excerpt.replace(/\n+/g, " ").trim()}`;
		}

		ctx.summary = summaryBlock;
		ctx.content = article.markdown;
		if (!ctx.author) ctx.author = "未知";
		if (!ctx.published) ctx.published = "";

		const template = await this.readTemplate();
		let body = renderVars(template, ctx);
		if (settings.appendSourceFooter && !template.includes("{{url}}")) {
			body += `\n---\n原文：${url}\n`;
		}

		notice.setMessage("写入笔记…");
		await this.ensureFolder(folder);
		let file;
		if (opts.overwritePath) {
			file = this.app.vault.getAbstractFileByPath(opts.overwritePath);
			if (file && file.path) await this.app.vault.modify(file, body);
		}
		if (!file) file = await this.app.vault.create(path, body);

		notice.hide();
		new Notice(`已剪藏：${file.path}${article.via === "jina" ? "（经 Jina 兜底）" : ""}`);
		if (!opts.silent) await this.app.workspace.getLeaf(false).openFile(file);
		return file;
	}

	async localizeImages(article, base) {
		const images = (article.images || []).filter((i) => /^https?:/.test(i.url));
		if (!images.length) return article.markdown;
		const dir = normalizePath(this.settings.attachDir || "附件/剪藏");
		await this.ensureFolder(dir);

		const map = new Map();
		let n = 0;
		for (const img of images) {
			if (map.has(img.url)) continue;
			if (n >= (this.settings.maxImages || 40)) break;
			try {
				const res = await requestUrl({
					url: img.url,
					headers: {
						"User-Agent": this.settings.userAgent,
						Referer: article.url,
						Accept: "image/avif,image/webp,image/png,image/*,*/*;q=0.8",
					},
					throw: false,
				});
				if (res.status >= 400) continue;
				const buf = res.arrayBuffer;
				if (!buf || buf.byteLength < 200 || buf.byteLength > 12 * 1024 * 1024) continue;
				n++;
				const ext = pickExt(res.headers, img.url);
				const p = normalizePath(`${dir}/${safeName(base).slice(0, 40)}-${n}.${ext}`);
				if (!this.app.vault.getAbstractFileByPath(p)) {
					await this.app.vault.createBinary(p, buf);
				}
				map.set(img.url, p);
			} catch (e) {
				/* 单张失败就继续 */
			}
		}

		let md = article.markdown;
		for (const [from, to] of map) {
			md = md.split(`](${from})`).join(`](${to})`);
			md = md.split(`](${encodeURI(from)})`).join(`](${to})`);
		}
		if (map.size) new Notice(`已本地化 ${map.size} 张图片 → ${dir}`);
		return md;
	}

	/* ------------------------- 辅助 ------------------------- */

	async readTemplate() {
		const p = normalizePath(this.settings.templatePath || "");
		try {
			if (p && this.app.vault.getAbstractFileByPath(p)) {
				const c = await this.app.vault.adapter.read(p);
				if (c && c.trim()) return c;
			}
		} catch (e) {}
		return DEFAULT_TEMPLATE;
	}

	findExisting(url) {
		const files = this.app.vault.getMarkdownFiles();
		for (const f of files) {
			const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
			if (!fm) continue;
			const u = fm.url || fm.source_url || fm.source;
			if (typeof u === "string" && u.replace(/\/$/, "") === url.replace(/\/$/, "")) return f;
		}
		return null;
	}

	async uniquePath(folder, base, overwrite) {
		if (overwrite) return overwrite;
		let p = normalizePath(folder ? `${folder}/${base}.md` : `${base}.md`);
		if (!this.app.vault.getAbstractFileByPath(p)) return p;
		for (let i = 2; i < 200; i++) {
			p = normalizePath(folder ? `${folder}/${base} ${i}.md` : `${base} ${i}.md`);
			if (!this.app.vault.getAbstractFileByPath(p)) return p;
		}
		return normalizePath(folder ? `${folder}/${base} ${Date.now()}.md` : `${base} ${Date.now()}.md`);
	}

	async ensureFolder(folder) {
		if (!folder) return;
		const parts = folder.split("/").filter(Boolean);
		let cur = "";
		for (const p of parts) {
			cur = cur ? `${cur}/${p}` : p;
			if (!this.app.vault.getAbstractFileByPath(cur)) {
				try {
					await this.app.vault.createFolder(cur);
				} catch (e) {}
			}
		}
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

/* ------------------------------ 工具 ------------------------------ */

const pad = (n) => String(n).padStart(2, "0");

function hostOf(url) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch (e) {
		return url;
	}
}

function fmtDate(s) {
	if (!s) return "";
	const d = new Date(s);
	if (isNaN(d.getTime())) return String(s).slice(0, 10);
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function safeName(s) {
	return (
		String(s || "")
			.replace(/[\\/:*?"<>|#^[\]]/g, "")
			.replace(/\s+/g, " ")
			.trim()
			.slice(0, 90) || "未命名剪藏"
	);
}

function renderVars(text, ctx) {
	return String(text).replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (raw, name) =>
		Object.prototype.hasOwnProperty.call(ctx, name) ? String(ctx[name] ?? "") : raw,
	);
}

function buildSummary(s) {
	const lines = [`> **摘要**：${s.summary}`];
	if (s.points && s.points.length) {
		lines.push(">");
		lines.push("> **要点**");
		for (const p of s.points) lines.push(`> - ${p}`);
	}
	return lines.join("\n");
}

function pickExt(headers, url) {
	const ct = String(
		(Object.keys(headers || {}).find((k) => k.toLowerCase() === "content-type") &&
			headers[Object.keys(headers).find((k) => k.toLowerCase() === "content-type")]) ||
			"",
	).toLowerCase();
	if (ct.includes("png")) return "png";
	if (ct.includes("jpeg") || ct.includes("jpg")) return "jpg";
	if (ct.includes("webp")) return "webp";
	if (ct.includes("gif")) return "gif";
	if (ct.includes("svg")) return "svg";
	if (ct.includes("avif")) return "avif";
	const m = String(url).match(/\.(png|jpg|jpeg|webp|gif|svg|avif)(?:[?#]|$)/i);
	return m ? m[1].toLowerCase().replace("jpeg", "jpg") : "png";
}

/* ------------------------------ 设置页 ------------------------------ */

class ClipperSettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display() {
		const { containerEl } = this;
		containerEl.empty();
		const s = this.plugin.settings;

		new Setting(containerEl).setName("剪藏目录").addText((t) =>
			t.setValue(s.clipDir).onChange(async (v) => {
				s.clipDir = v.trim();
				await this.plugin.saveSettings();
			}),
		);

		new Setting(containerEl)
			.setName("文件名规则")
			.setDesc("可用变量：{{title}} {{date}} {{source}} {{author}}")
			.addText((t) =>
				t.setValue(s.fileNamePattern).onChange(async (v) => {
					s.fileNamePattern = v.trim() || "{{title}}";
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("剪藏模板")
			.setDesc("默认复用「模板/网页剪藏.md」，变量：{{title}} {{url}} {{source}} {{author}} {{published}} {{datetime}} {{summary}} {{content}} {{tags}}")
			.addText((t) =>
				t.setValue(s.templatePath).onChange(async (v) => {
					s.templatePath = v.trim();
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("下载正文图片到本地")
			.setDesc("图片存到附件目录，正文链接自动改成本地路径；失败的保留原链接。")
			.addToggle((t) =>
				t.setValue(s.downloadImages).onChange(async (v) => {
					s.downloadImages = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl).setName("附件目录").addText((t) =>
			t.setValue(s.attachDir).onChange(async (v) => {
				s.attachDir = v.trim();
				await this.plugin.saveSettings();
			}),
		);

		new Setting(containerEl)
			.setName("最多下载多少张图")
			.addText((t) =>
				t.setValue(String(s.maxImages)).onChange(async (v) => {
					s.maxImages = Math.max(0, parseInt(v, 10) || 0);
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("重复链接跳过")
			.setDesc("按 frontmatter 里的 url 判断，已剪藏过的不再重复入库。")
			.addToggle((t) =>
				t.setValue(s.skipExisting).onChange(async (v) => {
					s.skipExisting = v;
					await this.plugin.saveSettings();
				}),
			);

		containerEl.createEl("h3", { text: "抓取策略" });
		new Setting(containerEl)
			.setName("Jina Reader 兜底")
			.setDesc("直连被反爬（403/验证码/登录墙）时，改用 r.jina.ai 转 Markdown。国内网络可能需要代理，失败会自动跳过。")
			.addToggle((t) =>
				t.setValue(s.useJina).onChange(async (v) => {
					s.useJina = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("Jina API Key（可选）")
			.setDesc("不填也能用，免费额度有限速。")
			.addText((t) => {
				t.inputEl.type = "password";
				t.setValue(s.jinaKey).onChange(async (v) => {
					s.jinaKey = v.trim();
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.setName("User-Agent")
			.setDesc("部分站点（公众号、贴吧）按 UA 决定是否给正文。")
			.addTextArea((t) => {
				t.setValue(s.userAgent).onChange(async (v) => {
					s.userAgent = v.trim();
					await this.plugin.saveSettings();
				});
				t.inputEl.style.height = "60px";
			});

		containerEl.createEl("h3", { text: "AI 摘要（可选）" });
		new Setting(containerEl)
			.setName("剪藏时生成摘要与标签")
			.addToggle((t) =>
				t.setValue(s.aiSummary).onChange(async (v) => {
					s.aiSummary = v;
					await this.plugin.saveSettings();
				}),
			);
		new Setting(containerEl)
			.setName("接口类型")
			.addDropdown((d) =>
				d
					.addOption("ollama", "Ollama")
					.addOption("openai", "OpenAI 兼容")
					.setValue(s.aiProvider)
					.onChange(async (v) => {
						s.aiProvider = v;
						await this.plugin.saveSettings();
					}),
			);
		new Setting(containerEl).setName("接口地址").addText((t) =>
			t.setValue(s.aiEndpoint).onChange(async (v) => {
				s.aiEndpoint = v.trim();
				await this.plugin.saveSettings();
			}),
		);
		new Setting(containerEl).setName("模型名").addText((t) =>
			t.setValue(s.aiModel).onChange(async (v) => {
				s.aiModel = v.trim();
				await this.plugin.saveSettings();
			}),
		);
		if (s.aiProvider === "openai") {
			new Setting(containerEl).setName("API Key").addText((t) => {
				t.inputEl.type = "password";
				t.setValue(s.aiKey).onChange(async (v) => {
					s.aiKey = v.trim();
					await this.plugin.saveSettings();
				});
			});
		}

		const tips = containerEl.createEl("p", {
			text: "小提示：知乎回答页经常要求登录，直连会 403。可打开 Jina 兜底，或在浏览器里登录后复制正文另行整理。",
		});
		tips.style.cssText = "color:var(--text-muted);font-size:12px;margin-top:16px;";
	}
}
