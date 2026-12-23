import {
	Plugin,
	Notice,
	Modal,
	SuggestModal,
	Setting,
	PluginSettingTab,
	EditorSuggest,
	normalizePath,
	requestUrl,
} from "obsidian";
import { DEFAULT_SNIPPETS } from "./snippets.js";
import {
	decorateAll,
	findFenceRange,
	findCompletionRegion,
	readFencedCode,
	sanitizeCode,
	copyText,
} from "./codeblock.js";
import { callAI } from "./ai.js";
import {
	getCandidates,
	getCalloutCandidates,
	getObsidianCandidates,
	getManualCandidates,
	findNoteTrigger,
	findSlashTrigger,
	getSlashCandidates,
	planInsert,
	wordAtCursor,
	SUPPORTED_LANGS,
	templateMatchesQuery,
	ALL_TEMPLATES,
	TEMPLATE_COUNT,
	TEMPLATE_GROUPS,
	CATEGORY_ORDER,
	normalizeLang,
	PACK_SCHEMA,
	validateTemplatePack,
	registerTemplatePacks,
} from "./completion.js";
import { extractUrl, buildWebEmbed, embedKindLabel } from "./webembed.js";

const LANGS = [
	"js", "ts", "python", "java", "go", "rust", "c", "cpp", "csharp",
	"sql", "mongodb", "redis", "bash", "powershell", "json", "yaml", "toml",
	"html", "css", "php", "ruby", "swift", "kotlin", "lua", "r", "julia", "dart",
	"matlab", "latex", "spice", "verilog", "vhdl", "mermaid", "md",
	"docker", "make", "git", "plaintext",
];

const DEFAULT_SETTINGS = {
	enableBar: true,
	allowDownload: true,
	foldLines: 30,
	defaultLang: "js",
	codeNoteDir: "代码",
	webEmbedDir: "网页嵌入",
	enableCompletion: true,
	completionMath: true,
	completionObsidian: true,
	completionSlash: true,
	completionMinPrefix: 2,
	completionMaxItems: 30,
	completionKeywords: true,
	completionSnippets: true,
	completionFromDocument: true,
	aiEnabled: false,
	aiProvider: "ollama",
	aiEndpoint: "http://10.204.0.169:11434",
	aiModel: "qwen2.5:7b",
	aiKey: "",
	snippets: DEFAULT_SNIPPETS,
	templatePacks: [],
};

/* ------------------------------ 语言选择 ------------------------------ */

class LangModal extends Modal {
	constructor(app, preset, onSubmit) {
		super(app);
		this.value = preset || "js";
		this.onSubmit = onSubmit;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "代码语言" });
		const wrap = contentEl.createDiv();
		wrap.style.cssText = "display:flex;gap:8px;align-items:center;";

		const select = wrap.createEl("select");
		select.style.cssText = "flex:1;padding:6px;border-radius:6px;";
		LANGS.forEach((l) => {
			const o = select.createEl("option", { text: l, value: l });
			if (l === this.value) o.selected = true;
		});

		const custom = wrap.createEl("input", { type: "text" });
		custom.placeholder = "或手动输入";
		custom.style.cssText = "width:130px;padding:6px;border-radius:6px;";
		custom.addEventListener("input", () => {
			if (custom.value.trim()) this.value = custom.value.trim();
		});
		select.addEventListener("change", () => {
			if (!custom.value.trim()) this.value = select.value;
		});

		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		const ok = row.createEl("button", { text: "确定", cls: "mod-cta" });
		ok.addEventListener("click", () => {
			this.value = (custom.value.trim() || select.value || "plaintext").replace(/[^\w+#.-]/g, "");
			this.close();
			this.onSubmit(this.value);
		});
	}

	onClose() {
		this.contentEl.empty();
	}
}

/* ------------------------------ 片段选择 ------------------------------ */

class SnippetModal extends SuggestModal {
	constructor(app, snippets, onSubmit) {
		super(app);
		this.snippets = snippets;
		this.onSubmit = onSubmit;
		this.setPlaceholder("搜索片段名称 / 语言 / 说明");
	}

	getSuggestions(query) {
		const q = (query || "").toLowerCase().trim();
		if (!q) return this.snippets;
		return this.snippets.filter((s) =>
			`${s.name} ${s.lang} ${s.desc || ""}`.toLowerCase().includes(q),
		);
	}

	renderSuggestion(s, el) {
		el.createEl("div", { text: s.name });
		const meta = el.createEl("small", { text: `  ${s.lang} · ${s.desc || ""}` });
		meta.style.color = "var(--text-muted)";
	}

	onChooseSuggestion(s) {
		this.onSubmit(s);
	}
}

/* --------------------------- ;; 触发片段 --------------------------- */

class SnippetSuggest extends EditorSuggest {
	constructor(app, plugin) {
		super(app);
		this.plugin = plugin;
		// Obsidian 的真实 EditorSuggest 上下文只会保留 start/end/query，自定义字段要另存在实例上
		this.pendingInCode = false;
	}

	onTrigger(cursor, editor) {
		const before = editor.getLine(cursor.line).slice(0, cursor.ch);
		const m = before.match(/;;([^\s;`]*)$/);
		if (!m) return null;
		// 光标正踩在围栏那一行上时不触发（避免把 ``` 改坏）
		if (/^\s*(`{3,}|~{3,})/.test(editor.getLine(cursor.line))) return null;
		const fence = findFenceRange(editor, cursor.line);
		this.pendingInCode = !!fence;
		return {
			start: { line: cursor.line, ch: cursor.ch - m[0].length },
			end: cursor,
			query: m[1],
			inCode: this.pendingInCode,
		};
	}

	getSuggestions(context) {
		const q = (context.query || "").toLowerCase();
		const all = this.plugin.settings.snippets;
		if (!q) return all.slice(0, 8);
		return all.filter((s) => `${s.name} ${s.lang}`.toLowerCase().includes(q)).slice(0, 8);
	}

	renderSuggestion(s, el) {
		el.createEl("div", { text: s.name });
		const meta = el.createEl("small", { text: `  ${s.lang}` });
		meta.style.color = "var(--text-muted)";
	}

	selectSuggestion(s) {
		const ctx = this.context;
		if (!ctx) return;
		const { editor } = ctx;
		// 代码块内直接插正文，块外才包围栏
		const inCode = ctx.inCode !== undefined ? ctx.inCode : this.pendingInCode;
		const insert = inCode ? s.code.replace(/\n+$/, "") : buildSnippetBlock(s, editor, ctx.start);
		editor.replaceRange(insert, ctx.start, ctx.end);
	}
}

/* --------------------------- 代码块内自动补全 --------------------------- */

class CodeCompletionSuggest extends EditorSuggest {
	constructor(app, plugin) {
		super(app);
		this.plugin = plugin;
		// Obsidian 真实编辑器只把 start/end/query 传进 context；mode/lang 另存实例，
		// 否则 /、@@、Callout、Templater 都会掉进普通语言补全分支。
		this.pendingMeta = null;
	}

	onTrigger(cursor, editor) {
		this.pendingMeta = null;
		const s = this.plugin.settings;
		if (!s.enableCompletion) return null;
		const line = editor.getLine(cursor.line) || "";
		const before = line.slice(0, cursor.ch);
		// ;; 交给片段补全处理，别两个弹窗抢
		if (/;;[^\s;`]*$/.test(before)) return null;

		// ① 代码围栏 或 数学公式块：按语言 / 领域补全
		const region = findCompletionRegion(editor, cursor.line);
		if (region) {
			if (region.kind === "math" && !s.completionMath) return null;
			// 单行的公式块（$$ E=mc^2 $$）整行都算内容，不跳过
			const singleLine = region.start === region.end;
			if (!singleLine && (cursor.line === region.start || cursor.line === region.end)) return null;
			const m = before.match(/([\w$@#.-]*[\w$@-])$/);
			if (!m) return null;
			if (m[1].length < Math.max(1, s.completionMinPrefix ?? 2)) return null;
			this.pendingMeta = { mode: "region", lang: region.lang || s.defaultLang };
			return {
				start: { line: cursor.line, ch: cursor.ch - m[1].length },
				end: cursor,
				query: m[1],
				lang: this.pendingMeta.lang,
				mode: "region",
			};
		}

		// ② 正文：Obsidian 语法 + 常用插件语法
		if (s.completionObsidian === false) return null;
		const trig = findNoteTrigger(before);
		if (trig) {
			this.pendingMeta = { mode: trig.mode, lang: trig.lang || "" };
			return {
				start: { line: cursor.line, ch: trig.startCh },
				end: cursor,
				query: trig.query,
				mode: this.pendingMeta.mode,
				lang: this.pendingMeta.lang,
			};
		}

		// ③ 正文里输入 / → 呼出代码块（只在 .md 文件里）
		if (s.completionSlash === false) return null;
		const file = this.plugin.app.workspace.getActiveFile();
		if (!file || file.extension !== "md") return null;
		const slash = findSlashTrigger(before);
		if (!slash) return null;
		this.pendingMeta = { mode: "slash", lang: "" };
		return {
			start: { line: cursor.line, ch: slash.startCh },
			end: cursor,
			query: slash.query,
			mode: this.pendingMeta.mode,
		};
	}

	getSuggestions(context) {
		const s = this.plugin.settings;
		const meta = this.pendingMeta || {};
		const mode = context.mode || meta.mode || "";
		const lang = context.lang || meta.lang || "";
		if (mode === "callout") return getCalloutCandidates(context.query);
		if (mode === "slash") {
			return getSlashCandidates(context.query, {
				maxItems: Math.max(10, s.completionMaxItems || 40),
			});
		}
		if (mode === "obsidian") {
			return getObsidianCandidates({
				query: context.query,
				maxItems: Math.max(10, s.completionMaxItems || 40),
			});
		}
		const settings =
			mode === "template"
				? Object.assign({}, s, { completionMinPrefix: 0, completionFromDocument: false })
				: s;
		return getCandidates({
			editor: context.editor,
			cursor: context.end,
			lang,
			snippets: s.snippets,
			settings,
		});
	}

	renderSuggestion(c, el) {
		const row = el.createDiv();
		row.style.cssText = "display:flex;align-items:center;gap:8px;";
		const main = row.createEl("span", { text: c.label });
		main.style.cssText = "font-family:var(--font-monospace);font-size:13px;";
		const badge = row.createEl("span", { text: c.kind });
		badge.style.cssText =
			"font-size:10px;padding:0 5px;border-radius:4px;color:var(--text-muted);border:1px solid var(--background-modifier-border);";
		if (c.detail) {
			const d = row.createEl("small", { text: c.detail });
			d.style.cssText = "color:var(--text-faint);font-size:11px;white-space:nowrap;";
		}
	}

	selectSuggestion(c) {
		const ctx = this.context;
		if (!ctx) return;
		const { editor } = ctx;
		const plan = planInsert(editor, ctx.start, c);
		editor.replaceRange(plan.text, ctx.start, ctx.end);
		editor.setCursor(plan.cursor);
	}
}

/** 手动补全面板：光标在任意位置都能叫出来（Ctrl+P 搜「代码补全」） */
class ManualCompletionModal extends SuggestModal {
	constructor(app, plugin, onSubmit) {
		super(app);
		this.plugin = plugin;
		this.onSubmit = onSubmit;
		this.setPlaceholder("输入前缀筛选，回车插入");
		this.items = [];
	}

	openWith(editor, cursor, lang) {
		this.editor = editor;
		this.lang = lang;
		this.base = cursor;
		this.items = getManualCandidates({
			editor,
			cursor,
			lang,
			snippets: this.plugin.settings.snippets,
			settings: this.plugin.settings,
		});
		if (!this.items.length) {
			const where = lang === "__note__" ? "正文" : `语言 ${lang}`;
			new Notice(`没有可补全的内容（${where}）`);
			return;
		}
		this.open();
	}

	getSuggestions(query) {
		const q = (query || "").toLowerCase();
		if (!q) return this.items;
		return this.items.filter((c) => c.label.toLowerCase().includes(q) || (c.detail || "").toLowerCase().includes(q));
	}

	renderSuggestion(c, el) {
		el.createEl("div", { text: `${c.label}   〔${c.kind}〕` });
		if (c.detail) {
			const d = el.createEl("small", { text: c.detail });
			d.style.color = "var(--text-muted)";
		}
	}

	onChooseSuggestion(c) {
		this.onSubmit(c);
	}
}

/**
 * 模板库浏览器：不用记缩写，直接搜「公式 / 分压 / 建表 / 视频」也能找到。
 * 当前代码块（或公式块）对应的语言会排在前面。
 */
class TemplateBrowserModal extends SuggestModal {
	constructor(app) {
		super(app);
		this.setPlaceholder("搜模板：嵌入 / callout / dataview / for / 分压 / 麦克斯韦…");
		this.currentLang = "";
		this.currentGroup = "";
		const editor = app.workspace.activeEditor?.editor;
		if (editor) {
			const region = findCompletionRegion(editor, editor.getCursor().line);
			if (region) {
				this.currentLang = normalizeLang(region.lang || "");
				const g = TEMPLATE_GROUPS.find((x) => x.aliases.includes(this.currentLang));
				if (g) this.currentGroup = g.id;
			}
		}
	}

	getSuggestions(query) {
		const q = (query || "").trim().toLowerCase();
		let items = ALL_TEMPLATES.map((it) => ({
			...it,
			first: this.currentGroup && it.groupId === this.currentGroup ? 0 : 1,
			cat: Math.max(0, CATEGORY_ORDER.indexOf(it.category)),
		}));
		if (q) {
			items = items.filter((it) => templateMatchesQuery(it, q));
		}
		return items
			.sort(
				(a, b) =>
					a.first - b.first ||
					a.cat - b.cat ||
					a.group.localeCompare(b.group) ||
					a.label.localeCompare(b.label),
			)
			.slice(0, 100);
	}

	renderSuggestion(it, el) {
		const row = el.createDiv();
		row.style.cssText = "display:flex;align-items:center;gap:8px;";
		const label = row.createEl("span", { text: it.label });
		label.style.cssText = "font-family:var(--font-monospace);font-size:13px;";
		const badge = row.createEl("span", { text: it.group });
		badge.style.cssText =
			"font-size:10px;padding:0 5px;border-radius:4px;color:var(--text-muted);border:1px solid var(--background-modifier-border);";
		if (it.detail) {
			const d = row.createEl("small", { text: it.detail });
			d.style.cssText = "color:var(--text-faint);font-size:11px;";
		}
	}

	onChooseSuggestion(it) {
		const editor = this.app.workspace.activeEditor?.editor;
		if (!editor) {
			new Notice("先把光标放到要插入的位置（正文、代码块或公式块都行）");
			return;
		}
		const cursor = editor.getCursor();
		const w = wordAtCursor(editor, cursor);
		const start = w ? w.start : cursor;
		// 代码块分组的模板在正文里插入要带围栏；光标已经在代码围栏里时只插正文，避免嵌套围栏
		const region = findCompletionRegion(editor, cursor.line);
		const chosen = it.noteBody && !region ? Object.assign({}, it, { body: it.noteBody }) : it;
		const plan = planInsert(editor, start, chosen);
		editor.replaceRange(plan.text, start, cursor);
		editor.setCursor(plan.cursor);
		new Notice(`已插入：${it.label}（${it.group}）`);
	}
}

/** 生成插入文本：行中触发时先补一个换行，避免围栏粘在句子里 */
function buildSnippetBlock(s, editor, start) {
	const before = editor.getLine(start.line).slice(0, start.ch);
	const needLeadingNL = before.trim().length > 0;
	const body = "```" + s.lang + "\n" + s.code.replace(/\n+$/, "") + "\n```";
	return (needLeadingNL ? "\n" : "") + body + "\n";
}

/* ------------------------------ 主插件 ------------------------------ */

export default class CodeAssistPlugin extends Plugin {
	async onload() {
		await this.loadSettings();
		this.applyTemplatePacks();

		this.registerMarkdownPostProcessor((el) => {
			if (!this.settings.enableBar) return;
			try {
				decorateAll(el, {
					allowDownload: this.settings.allowDownload,
					foldLines: this.settings.foldLines,
				});
			} catch (e) {
				console.warn("[代码辅助] 工具条渲染失败", e);
			}
		});

		this.addCommand({
			id: "insert-snippet",
			name: "插入代码片段",
			editorCallback: (editor) =>
				new SnippetModal(this.app, this.settings.snippets, (s) => {
					const cur = editor.getCursor();
					editor.replaceRange(buildSnippetBlock(s, editor, cur), cur);
					new Notice(`已插入：${s.name}`);
				}).open(),
		});

		this.addCommand({
			id: "wrap-selection",
			name: "把选区 / 当前行包成代码块",
			editorCallback: (editor) => {
				new LangModal(this.app, this.settings.defaultLang, (lang) => {
					const sel = editor.getSelection();
					if (sel) {
						editor.replaceSelection("```" + lang + "\n" + sel + "\n```");
					} else {
						const line = editor.getCursor().line;
						const text = editor.getLine(line);
						editor.replaceRange(
							"```" + lang + "\n" + text + "\n```",
							{ line, ch: 0 },
							{ line, ch: text.length },
						);
					}
					new Notice(`已包成 ${lang} 代码块`);
				}).open();
			},
		});

		this.addCommand({
			id: "copy-current-block",
			name: "复制当前代码块",
			editorCallback: async (editor) => {
				const block = readFencedCode(editor);
				if (!block) return new Notice("光标不在代码块内");
				const ok = await copyText(block.code);
				new Notice(ok ? `已复制 ${block.code.split("\n").length} 行` : "复制失败");
			},
		});

		this.addCommand({
			id: "clean-current-block",
			name: "清洗当前代码块（零宽字符 / NBSP / 全角空格）",
			editorCallback: (editor) => {
				const r = findFenceRange(editor);
				if (!r) return new Notice("光标不在代码块内");
				let changed = 0;
				for (let i = r.start + 1; i < r.end; i++) {
					const line = editor.getLine(i);
					const clean = sanitizeCode(line, { fixPunctuation: true });
					if (clean !== line) {
						editor.setLine(i, clean);
						changed++;
					}
				}
				new Notice(changed ? `已清洗 ${changed} 行` : "这个代码块很干净");
			},
		});

		this.addCommand({
			id: "set-block-lang",
			name: "为当前代码块设置语言",
			editorCallback: (editor) => {
				const r = findFenceRange(editor);
				if (!r) return new Notice("光标不在代码块内");
				new LangModal(this.app, r.lang || this.settings.defaultLang, (lang) => {
					const line = editor.getLine(r.start);
					editor.setLine(r.start, line.replace(/(`{3,}|~{3,})[^\s]*/, `$1${lang}`));
					new Notice(`已设为 ${lang}`);
				}).open();
			},
		});

		this.addCommand({
			id: "new-code-note",
			name: "新建代码笔记（带代码块）",
			editorCallback: async (editor) => {
				const sel = editor.getSelection();
				this.promptCodeNote(sel);
			},
		});

		this.addCommand({
			id: "ai-explain",
			name: "AI 解释这段代码",
			editorCallback: async (editor) => {
				if (!this.settings.aiEnabled) {
					new Notice("先在设置里打开「AI 辅助」并填好接口地址");
					return;
				}
				const block = readFencedCode(editor);
				const sel = editor.getSelection();
				const code = block ? block.code : sel;
				const lang = block ? block.lang || this.settings.defaultLang : this.settings.defaultLang;
				if (!code || !code.trim()) return new Notice("先把光标放进代码块，或选中一段代码");
				if (code.length > 4000) new Notice("代码较长，只取前 4000 字符");
				const notice = new Notice("正在请求模型…", 0);
				try {
					const answer = await callAI(
						requestUrl,
						this.settings,
						`请解释下面这段 ${lang} 代码。要求：先用一句话说明它做什么，再列 3-5 条关键点，最后指出潜在问题或风险。不要复述代码。\n\n\`\`\`${lang}\n${code.slice(0, 4000)}\n\`\`\``,
					);
					notice.hide();
					if (!answer) return new Notice("模型返回为空");
					const insertAt = block
						? { line: block.range.end + 1, ch: 0 }
						: editor.getCursor();
					const quoted = answer
						.split("\n")
						.map((l) => (l.trim() ? `> ${l}` : ">"))
						.join("\n");
					editor.replaceRange(`\n> **AI 解读**\n${quoted}\n`, insertAt);
					new Notice("已插入解读");
				} catch (e) {
					notice.hide();
					new Notice(`AI 调用失败：${e.message || e}`, 5000);
				}
			},
		});

		this.addCommand({
			id: "insert-code-from-file",
			name: "把库里的某个文件插入为代码块",
			callback: async () => {
				new FilePickModal(this.app, async (file) => {
					const content = await this.app.vault.adapter.read(file.path);
					const ext = file.extension || "txt";
					const lang = extToLang(ext);
					const editor = this.app.workspace.activeEditor?.editor;
					const body = "```" + lang + "\n" + content.replace(/\n+$/, "") + "\n```\n";
					if (editor) {
						editor.replaceSelection(body);
					} else {
						await this.app.workspace.getLeaf(false).createFile?.(`片段-${file.basename}.md`, body);
					}
					new Notice(`已插入 ${file.name}（${content.split("\n").length} 行）`);
				}).open();
			},
		});

		this.registerEditorSuggest(new SnippetSuggest(this.app, this));
		this.registerEditorSuggest(new CodeCompletionSuggest(this.app, this));

		this.addCommand({
			id: "trigger-completion",
			name: "代码补全（手动呼出）",
			editorCallback: (editor) => {
				const cursor = editor.getCursor();
				const region = findCompletionRegion(editor, cursor.line);
				const lang = region ? region.lang || this.settings.defaultLang : "__note__";
				const w = region ? wordAtCursor(editor, cursor) : null;
				const start = w ? w.start : cursor;
				new ManualCompletionModal(this.app, this, (c) => {
					const plan = planInsert(editor, start, c);
					editor.replaceRange(plan.text, start, cursor);
					editor.setCursor(plan.cursor);
					new Notice(`已插入：${c.label}`);
				}).openWith(editor, cursor, lang);
			},
		});

		this.addCommand({
			id: "embed-web",
			name: "插入网页嵌入（Obsidian 自带语法）",
			callback: async () => {
				let prefill = "";
				try {
					prefill = extractUrl(await navigator.clipboard.readText());
				} catch (e) {}
				new UrlModal(this.app, prefill, (value) => this.insertWebEmbed(value)).open();
			},
		});

		this.addCommand({
			id: "embed-clipboard",
			name: "把剪贴板里的链接嵌入当前笔记",
			callback: async () => {
				let text = "";
				try {
					text = await navigator.clipboard.readText();
				} catch (e) {}
				if (!extractUrl(text)) {
					new Notice("剪贴板里没有可识别的网址");
					return;
				}
				await this.insertWebEmbed(text);
			},
		});

		this.addCommand({
			id: "browse-templates",
			name: `浏览模板库（共 ${ALL_TEMPLATES.length} 个模板）`,
			callback: () => new TemplateBrowserModal(this.app).open(),
		});

		this.addCommand({
			id: "list-completion-langs",
			name: "查看支持补全的语言",
			callback: () => {
				new Notice(`覆盖 ${TEMPLATE_GROUPS.length} 个语言 / 领域、${ALL_TEMPLATES.length} 个模板：Obsidian 语法、Dataview、Templater、Tasks、编程语言、数理公式、电路仿真等。执行命令「浏览模板库」可搜索全部。`, 10000);
			},
		});

		this.addSettingTab(new CodeAssistSettingTab(this.app, this));
	}

	promptCodeNote(code) {
		const modal = new TitleOnlyModal(this.app, "新建代码笔记", async (title) => {
			new LangModal(this.app, this.settings.defaultLang, async (lang) => {
				const now = new Date();
				const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
				const folder = normalizePath(this.settings.codeNoteDir || "");
				await ensureFolder(this.app, folder);
				const name = `${title || "代码片段"}-${date}`.replace(/[\\/:*?"<>|#^[\]]/g, "");
				let path = normalizePath(folder ? `${folder}/${name}.md` : `${name}.md`);
				let i = 2;
				while (this.app.vault.getAbstractFileByPath(path)) {
					path = normalizePath(folder ? `${folder}/${name} ${i}.md` : `${name} ${i}.md`);
					i++;
				}
				const body = `---
type: 代码笔记
language: ${lang}
created: ${date}
tags:
  - 代码
---

# ${title || "代码片段"}

## 场景 / 要解决什么


## 代码
\`\`\`${lang}
${(code || "").trim()}
\`\`\`

## 说明


## 坑与备注

`;
				const file = await this.app.vault.create(path, body);
				await this.app.workspace.getLeaf(false).openFile(file);
				new Notice(`已创建 ${path}`);
			}).open();
		});
		modal.open();
	}

	/** 把网址转成 Obsidian 内置嵌入语法；有活动笔记就插到光标处，没有就新建笔记 */
	async insertWebEmbed(rawUrl) {
		const embed = buildWebEmbed(rawUrl);
		if (!embed) {
			new Notice("没有识别到有效网址，请粘贴 http(s):// 开头的链接");
			return null;
		}
		const editor = this.app.workspace.activeEditor?.editor;
		if (editor) {
			const cursor = editor.getCursor();
			const line = editor.getLine(cursor.line) || "";
			const before = line.slice(0, cursor.ch);
			const block = embed.syntax;
			const prefix = cursor.ch > 0 && before.trim() ? "\n" : "";
			const suffix = cursor.ch >= line.length || !line.slice(cursor.ch).trim() ? "\n" : "\n";
			if (editor.getSelection()) {
				editor.replaceSelection(block);
			} else {
				editor.replaceRange(prefix + block + suffix, cursor);
			}
			new Notice(`已插入${embedKindLabel(embed.kind)}嵌入语法`);
			return embed;
		}
		// 没有打开的笔记：新建一篇放嵌入语法
		const now = new Date();
		const p2 = (n) => String(n).padStart(2, "0");
		const date = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`;
		const time = `${p2(now.getHours())}${p2(now.getMinutes())}`;
		const folder = normalizePath(this.settings.webEmbedDir || "");
		await ensureFolder(this.app, folder);
		const base = `网页嵌入-${date}-${time}`;
		let path = normalizePath(folder ? `${folder}/${base}.md` : `${base}.md`);
		let i = 2;
		while (this.app.vault.getAbstractFileByPath(path)) {
			path = normalizePath(folder ? `${folder}/${base} ${i}.md` : `${base} ${i}.md`);
			i++;
		}
		const body = `---\ntype: 网页嵌入\nurl: ${embed.url}\ncreated: ${date}\n---\n\n# 网页嵌入\n\n${embed.syntax}\n`;
		const file = await this.app.vault.create(path, body);
		if (file && typeof file === "object" && this.app.workspace.getLeaf) {
			await this.app.workspace.getLeaf(false).openFile?.(file);
		}
		new Notice(`已新建 ${path}`);
		return embed;
	}

	async loadSettings() {
		const data = await this.loadData();
		this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
		if (!Array.isArray(this.settings.snippets) || !this.settings.snippets.length) {
			this.settings.snippets = DEFAULT_SNIPPETS.slice();
		}
		if (!Array.isArray(this.settings.templatePacks)) {
			this.settings.templatePacks = [];
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	/** 把设置里启用的模板包重新注册到模板库（先清旧的外部模板，内置模板不受影响） */
	applyTemplatePacks() {
		const active = (this.settings.templatePacks || []).filter((p) => p && p.enabled !== false);
		const res = registerTemplatePacks(active);
		if (!res.ok) console.warn("[代码辅助] 模板包加载失败：", res.errors);
		return res;
	}

	/** 导入一个模板包：校验 → 写入设置 → 重新注册；失败自动回滚 */
	async importTemplatePack(pack) {
		const checked = validateTemplatePack(pack);
		if (!checked.ok) return checked;
		const normalized = checked.pack;
		const existing = Array.isArray(this.settings.templatePacks) ? this.settings.templatePacks.slice() : [];
		if (existing.some((p) => p && p.id === normalized.id)) {
			return { ok: false, errors: [`模板包 id 已存在：${normalized.id}（先删除旧包再导入）`] };
		}
		normalized.enabled = true;
		this.settings.templatePacks = existing.concat(normalized);
		const result = this.applyTemplatePacks();
		if (!result.ok) {
			this.settings.templatePacks = existing;
			this.applyTemplatePacks();
			return { ok: false, errors: result.errors };
		}
		await this.saveSettings();
		return { ok: true, errors: [], pack: normalized };
	}

	/** 删除模板包（按 pack id） */
	async removeTemplatePack(id) {
		this.settings.templatePacks = (this.settings.templatePacks || []).filter((p) => p && p.id !== id);
		this.applyTemplatePacks();
		await this.saveSettings();
	}

	/** 启用 / 停用模板包 */
	async setTemplatePackEnabled(id, enabled) {
		const pack = (this.settings.templatePacks || []).find((p) => p && p.id === id);
		if (!pack) return false;
		pack.enabled = !!enabled;
		this.applyTemplatePacks();
		await this.saveSettings();
		return true;
	}
}

/* ------------------------------ 辅助类 ------------------------------ */

class TitleOnlyModal extends Modal {
	constructor(app, heading, onSubmit) {
		super(app);
		this.heading = heading;
		this.onSubmit = onSubmit;
		this.value = "";
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: this.heading });
		const input = contentEl.createEl("input", { type: "text" });
		input.placeholder = "标题，例如：解析 zip 里的 manifest";
		input.style.cssText =
			"width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
		input.focus();
		const go = () => {
			this.value = input.value.trim();
			this.close();
			this.onSubmit(this.value);
		};
		input.addEventListener("keydown", (e) => e.key === "Enter" && go());
		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "下一步", cls: "mod-cta" }).addEventListener("click", go);
	}
	onClose() {
		this.contentEl.empty();
	}
}

class FilePickModal extends SuggestModal {
	constructor(app, onSubmit) {
		super(app);
		this.onSubmit = onSubmit;
		this.setPlaceholder("输入文件名筛选（只列文本类文件）");
	}
	getSuggestions(query) {
		const q = (query || "").toLowerCase();
		const files = this.app.vault
			.getFiles()
			.filter((f) => /^(js|ts|py|json|md|txt|sh|sql|yml|yaml|css|html|java|go|rs|c|cpp|toml|ini|conf)$/.test(f.extension));
		if (!q) return files.slice(0, 50);
		return files.filter((f) => f.path.toLowerCase().includes(q)).slice(0, 50);
	}
	renderSuggestion(f, el) {
		el.createEl("div", { text: f.name });
		const s = el.createEl("small", { text: `  ${f.path}` });
		s.style.color = "var(--text-muted)";
	}
	onChooseSuggestion(f) {
		this.onSubmit(f);
	}
}

class CodeAssistSettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display() {
		const { containerEl } = this;
		containerEl.empty();
		const s = this.plugin.settings;

		new Setting(containerEl)
			.setName("代码块悬浮工具条")
			.setDesc("在阅读视图 / 实时预览的代码块右上角显示「复制 / 下载 / 展开」。")
			.addToggle((t) =>
				t.setValue(s.enableBar).onChange(async (v) => {
					s.enableBar = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("允许下载代码块")
			.addToggle((t) =>
				t.setValue(s.allowDownload).onChange(async (v) => {
					s.allowDownload = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("超过多少行折叠")
			.setDesc("0 表示不折叠")
			.addText((t) =>
				t.setValue(String(s.foldLines)).onChange(async (v) => {
					s.foldLines = Math.max(0, parseInt(v, 10) || 0);
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl).setName("默认代码语言").addText((t) =>
			t.setValue(s.defaultLang).onChange(async (v) => {
				s.defaultLang = v.trim() || "js";
				await this.plugin.saveSettings();
			}),
		);

		new Setting(containerEl).setName("代码笔记目录").addText((t) =>
			t.setValue(s.codeNoteDir).onChange(async (v) => {
				s.codeNoteDir = v.trim();
				await this.plugin.saveSettings();
			}),
		);

		containerEl.createEl("h3", { text: "代码补全" });

		new Setting(containerEl)
			.setName("在代码块内自动补全")
			.setDesc("在 ``` 围栏里打字时弹出候选：编程语言模板、Obsidian 插件语法（dataview / templater / chart 等）、片段库、本文档已出现的标识符。")
			.addToggle((t) =>
				t.setValue(s.enableCompletion).onChange(async (v) => {
					s.enableCompletion = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("在正文里补全 Obsidian / 插件语法")
			.setDesc("触发方式：行首输入 > [! 补全 Callout 类型；输入 <% 补全 Templater；输入 @@ 搜 Obsidian 原生语法与常用插件语法；也可用「代码补全（手动呼出）」。")
			.addToggle((t) =>
				t.setValue(s.completionObsidian !== false).onChange(async (v) => {
					s.completionObsidian = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("在 .md 正文输入 / 呼出代码块")
			.setDesc("在 Markdown 笔记正文里输入 /，弹出所有代码块类型；继续输入语言或关键词筛选（如 /python、/排序），回车插入带围栏的代码块，光标自动停在要填的位置。")
			.addToggle((t) =>
				t.setValue(s.completionSlash !== false).onChange(async (v) => {
					s.completionSlash = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("在数学公式块里也补全")
			.setDesc("$$ … $$、\\[ … \\]、\\begin{align} 里输入时套用 LaTeX 模板（分式、求和、麦克斯韦方程组等）。")
			.addToggle((t) =>
				t.setValue(s.completionMath !== false).onChange(async (v) => {
					s.completionMath = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName(`模板库（${ALL_TEMPLATES.length} 个模板）`)
			.setDesc("分七大组：Obsidian 语法、Obsidian 插件、编程语言、Web / 可视化、数据 / 数据库、理科 / 工程、配置 / 工具，中文英文都能搜。")
			.addButton((b) =>
				b.setButtonText("打开模板库").onClick(() => new TemplateBrowserModal(this.app).open()),
			);

		const packs = Array.isArray(s.templatePacks) ? s.templatePacks : [];
		containerEl.createEl("h3", { text: `插件模板包（${packs.length}）` });
		containerEl.createEl("p", {
			text: `给 Code Assist 添加新插件的语法与代码块：导入符合 ${PACK_SCHEMA} 的 JSON 模板包后，/ 列表、@@ 搜索、代码围栏内补全和模板浏览器都会立即生效，无需重新打包。`,
			cls: "setting-item-description",
		});
		if (!packs.length) {
			containerEl.createEl("p", {
				text: "还没有导入模板包。支持 type=codeblock（围栏代码块）和 type=markdown（行内 / 区块正文语法）两类分组。",
				cls: "setting-item-description",
			});
		}
		packs.forEach((pack) => {
			const groups = Array.isArray(pack.groups) ? pack.groups : [];
			const itemCount = groups.reduce((n, g) => n + (Array.isArray(g.items) ? g.items.length : 0), 0);
			const item = new Setting(containerEl)
				.setName(`${pack.name || pack.id}${pack.enabled === false ? "（已停用）" : ""}`)
				.setDesc(`id: ${pack.id} · v${pack.version || "1.0.0"} · ${groups.length} 个分组 · ${itemCount} 个模板`);
			item.addToggle((t) =>
				t.setValue(pack.enabled !== false).onChange(async (v) => {
					await this.plugin.setTemplatePackEnabled(pack.id, v);
					new Notice(`已${v ? "启用" : "停用"}模板包：${pack.name || pack.id}`);
					this.display();
				}),
			);
			item.addButton((b) =>
				b.setButtonText("删除").setWarning().onClick(async () => {
					await this.plugin.removeTemplatePack(pack.id);
					new Notice(`已删除模板包：${pack.name || pack.id}`);
					this.display();
				}),
			);
		});
		new Setting(containerEl)
			.setName("导入 / 导出模板包")
			.setDesc(`模板包格式：${PACK_SCHEMA}（JSON，详见 README / 示例模板包）`)
			.addButton((b) =>
				b.setButtonText("导入模板包").setCta().onClick(() =>
					new ImportPackModal(this.app, async (data) => this.plugin.importTemplatePack(data), () => this.display()).open(),
				),
			)
			.addButton((b) => b.setButtonText("导出全部").onClick(() => this.exportPacks()));

		new Setting(containerEl)
			.setName("触发所需最少字符")
			.setDesc("默认 2：打到两个字符才弹窗，避免一直打扰。")
			.addText((t) =>
				t.setValue(String(s.completionMinPrefix)).onChange(async (v) => {
					s.completionMinPrefix = Math.max(1, Math.min(6, parseInt(v, 10) || 2));
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("候选上限")
			.addText((t) =>
				t.setValue(String(s.completionMaxItems)).onChange(async (v) => {
					s.completionMaxItems = Math.max(5, Math.min(80, parseInt(v, 10) || 30));
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("补全来源：模板库")
			.setDesc(`${TEMPLATE_GROUPS.length} 个语言 / 领域，共 ${ALL_TEMPLATES.length} 个模板：Obsidian 语法 / Dataview / Templater / Tasks / JS / Python / LaTeX / SPICE 等`)
			.addToggle((t) =>
				t.setValue(s.completionKeywords !== false).onChange(async (v) => {
					s.completionKeywords = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("补全来源：片段库")
			.setDesc("按片段名匹配，插入时只放正文，不带代码围栏。")
			.addToggle((t) =>
				t.setValue(s.completionSnippets !== false).onChange(async (v) => {
					s.completionSnippets = v;
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("补全来源：本文档已出现的词")
			.setDesc("把你本篇里写过的变量名、函数名按出现频率排序后参与补全。")
			.addToggle((t) =>
				t.setValue(s.completionFromDocument !== false).onChange(async (v) => {
					s.completionFromDocument = v;
					await this.plugin.saveSettings();
				}),
			);

		containerEl.createEl("p", {
			text: "快捷键建议：设置 → 快捷键 → 搜「代码补全（手动呼出）」，绑到 Ctrl+Space；光标不在代码块里也能用。",
			cls: "setting-item-description",
		});

		containerEl.createEl("h3", { text: "AI 辅助（可选）" });
		new Setting(containerEl)
			.setName("启用 AI 解释")
			.setDesc("调用本机或局域网里的 Ollama / OpenAI 兼容接口，只在你手动执行命令时发送代码。")
			.addToggle((t) =>
				t.setValue(s.aiEnabled).onChange(async (v) => {
					s.aiEnabled = v;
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

		new Setting(containerEl)
			.setName("接口地址")
			.setDesc("Ollama 例：http://10.204.0.169:11434；OpenAI 兼容例：https://api.xxx.com/v1")
			.addText((t) =>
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

		containerEl.createEl("h3", { text: `代码片段（${s.snippets.length}）` });
		containerEl.createEl("p", {
			text: "在编辑器里输入 ;; 加片段名即可触发补全，也可以用命令「插入代码片段」。",
			cls: "setting-item-description",
		});

		s.snippets.forEach((snip, idx) => {
			const item = new Setting(containerEl)
				.setName(snip.name)
				.setDesc(`${snip.lang} · ${snip.desc || "无说明"} · ${snip.code.split("\n").length} 行`);
			item.addButton((b) =>
				b.setButtonText("删除").setWarning().onClick(async () => {
					s.snippets.splice(idx, 1);
					await this.plugin.saveSettings();
					this.display();
				}),
			);
		});

		new Setting(containerEl).addButton((b) =>
			b.setButtonText("添加片段").setCta().onClick(() => {
				new AddSnippetModal(this.app, async (snip) => {
					s.snippets.push(snip);
					await this.plugin.saveSettings();
					this.display();
				}).open();
			}),
		);
	}

	/** 导出全部模板包为 JSON 文件（单个直接导出对象，多个导出数组） */
	exportPacks() {
		const packs = Array.isArray(this.plugin.settings.templatePacks) ? this.plugin.settings.templatePacks : [];
		if (!packs.length) {
			new Notice("还没有可导出的模板包");
			return;
		}
		const data = packs.length === 1 ? packs[0] : packs;
		const text = JSON.stringify(data, null, 2);
		const blob = new Blob([text], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = packs.length === 1 ? `code-assist-pack-${packs[0].id}.json` : "code-assist-template-packs.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		new Notice(`已导出 ${packs.length} 个模板包`);
	}
}

class UrlModal extends Modal {
	constructor(app, preset, onSubmit) {
		super(app);
		this.value = preset || "";
		this.onSubmit = onSubmit;
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "插入网页嵌入" });
		contentEl.createEl("p", {
			text: "普通网页用 iframe，YouTube / 推文用 ![](链接)，都是 Obsidian 自带语法，不会抓取网页正文。",
			cls: "setting-item-description",
		});
		const input = contentEl.createEl("input", { type: "text" });
		input.placeholder = "粘贴网址，例如 https://example.com 或 B 站 / YouTube 链接";
		input.value = this.value;
		input.style.cssText =
			"width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
		input.focus();
		const go = () => {
			const v = input.value.trim();
			if (!v) return;
			this.close();
			this.onSubmit(v);
		};
		input.addEventListener("keydown", (e) => e.key === "Enter" && go());
		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "插入嵌入", cls: "mod-cta" }).addEventListener("click", go);
	}
	onClose() {
		this.contentEl.empty();
	}
}

class AddSnippetModal extends Modal {
	constructor(app, onSubmit) {
		super(app);
		this.onSubmit = onSubmit;
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "添加代码片段" });
		const mk = (placeholder, type = "text") => {
			const i = contentEl.createEl("input", { type });
			i.placeholder = placeholder;
			i.style.cssText =
				"width:100%;margin:6px 0;padding:7px 9px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
			return i;
		};
		const name = mk("名称，例如：读取 CSV");
		const lang = mk("语言，例如：python");
		const desc = mk("一句话说明（可空）");
		const code = contentEl.createEl("textarea");
		code.placeholder = "代码正文";
		code.style.cssText =
			"width:100%;height:160px;margin:6px 0;padding:7px 9px;font-family:var(--font-monospace);border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:8px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "保存", cls: "mod-cta" }).addEventListener("click", () => {
			if (!name.value.trim() || !code.value.trim()) return;
			this.close();
			this.onSubmit({
				name: name.value.trim(),
				lang: (lang.value.trim() || "plaintext").replace(/[^\w+#.-]/g, ""),
				desc: desc.value.trim(),
				code: code.value.replace(/\t/g, "  "),
			});
		});
	}
	onClose() {
		this.contentEl.empty();
	}
}

/* ------------------------------ 导入模板包 ------------------------------ */

class ImportPackModal extends Modal {
	constructor(app, onSubmit, onDone) {
		super(app);
		this.onSubmit = onSubmit;
		this.onDone = onDone;
	}
	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "导入模板包（JSON）" });
		contentEl.createEl("p", {
			text: `支持 ${PACK_SCHEMA} 格式：可以导入单个模板包对象，也可以导入「导出全部」得到的数组。只接受纯文本模板，不会执行任何脚本。`,
			cls: "setting-item-description",
		});

		const fileWrap = contentEl.createDiv();
		fileWrap.style.cssText = "margin:10px 0 6px;";
		const fileInput = fileWrap.createEl("input", { type: "file" });
		try {
			fileInput.accept = ".json,application/json";
		} catch (e) {}

		const ta = contentEl.createEl("textarea");
		ta.placeholder = "选择 .json 文件，或直接在这里粘贴模板包 JSON…";
		ta.style.cssText =
			"width:100%;height:220px;margin:6px 0;padding:8px 10px;font-family:var(--font-monospace);font-size:12px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";

		const msg = contentEl.createEl("div");
		msg.style.cssText = "color:var(--text-error);white-space:pre-wrap;font-size:12px;min-height:18px;margin:4px 0;";
		const showError = (text) => {
			if (!text) {
				if (msg.setText) msg.setText("");
				else msg.textContent = "";
				return;
			}
			if (msg.setText) msg.setText(text);
			else msg.textContent = text;
		};

		fileInput.addEventListener("change", () => {
			const file = fileInput.files && fileInput.files[0];
			if (!file) return;
			const reader = new FileReader();
			reader.onload = () => {
				ta.value = String(reader.result || "");
				showError("");
			};
			reader.onerror = () => showError("读取文件失败，请重试或直接粘贴 JSON 文本");
			reader.readAsText(file);
		});

		let busy = false;
		const doImport = async () => {
			if (busy) return;
			let data;
			try {
				data = JSON.parse(ta.value);
			} catch (e) {
				showError(`JSON 解析失败：${e.message || e}`);
				return;
			}
			const list = Array.isArray(data) ? data : [data];
			if (!list.length) {
				showError("模板包内容为空");
				return;
			}
			busy = true;
			showError("");
			const errors = [];
			let okCount = 0;
			for (const pack of list) {
				const res = await this.onSubmit(pack);
				if (res && res.ok) okCount++;
				else errors.push((res && res.errors && res.errors.join("；")) || "导入失败");
			}
			busy = false;
			if (errors.length) {
				showError(errors.join("\n"));
				if (okCount && this.onDone) this.onDone();
				return;
			}
			this.close();
			if (this.onDone) this.onDone();
			new Notice(`已导入 ${okCount} 个模板包`);
		};

		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:8px;";
		row.createEl("button", { text: "取消" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "导入", cls: "mod-cta" }).addEventListener("click", doImport);
	}
	onClose() {
		this.contentEl.empty();
	}
}

/* ------------------------------ 工具函数 ------------------------------ */

function extToLang(ext) {
	const map = {
		js: "js", mjs: "js", cjs: "js", ts: "ts", tsx: "tsx", jsx: "jsx",
		py: "python", json: "json", md: "md", txt: "text", sh: "bash",
		sql: "sql", yml: "yaml", yaml: "yaml", css: "css", html: "html",
		java: "java", go: "go", rs: "rust", c: "c", cpp: "cpp", toml: "toml",
		ini: "ini", conf: "conf",
	};
	return map[ext] || "plaintext";
}

async function ensureFolder(app, folder) {
	if (!folder) return;
	const parts = folder.split("/").filter(Boolean);
	let cur = "";
	for (const p of parts) {
		cur = cur ? `${cur}/${p}` : p;
		if (!app.vault.getAbstractFileByPath(cur)) {
			try {
				await app.vault.createFolder(cur);
			} catch (e) {}
		}
	}
}
