import {
	Plugin,
	Notice,
	Modal,
	SuggestModal,
	Setting,
	PluginSettingTab,
	normalizePath,
} from "obsidian";
import { TEMPLATES, TEMPLATE_FILES, BUILTIN_TEMPLATES } from "./templates.js";
import { buildContext, renderTemplate, safeFileName, formatDate, isoWeek } from "./utils.js";

const DEFAULT_SETTINGS = {
	templatesDir: "模板",
	dailyDir: "日记",
	meetingDir: "会议",
	projectDir: "项目",
	readingDir: "读书",
	codeDir: "代码",
	studyDir: "学习",
	bugDir: "排障",
	weeklyDir: "周报",
	ideaDir: "灵感",
	clipDir: "剪藏",
	monthlyDir: "月度",
	retroDir: "复盘",
	requirementDir: "需求",
	interviewDir: "面试",
	contentDir: "选题",
	okrDir: "目标",
	taskDir: "任务",
	apiDir: "接口",
	releaseDir: "发布",
	travelDir: "旅行",
	dateFormat: "YYYY-MM-DD",
	openAfterCreate: true,
};

const FOLDER_KEYS = [
	["dailyDir", "日记目录"],
	["meetingDir", "会议目录"],
	["projectDir", "项目目录"],
	["readingDir", "读书目录"],
	["codeDir", "代码目录"],
	["studyDir", "学习目录"],
	["bugDir", "排障目录"],
	["weeklyDir", "周报目录"],
	["ideaDir", "灵感目录"],
	["clipDir", "剪藏目录"],
	["monthlyDir", "月度总结目录"],
	["retroDir", "复盘目录"],
	["requirementDir", "需求目录"],
	["interviewDir", "面试目录"],
	["contentDir", "选题目录"],
	["okrDir", "目标目录"],
	["taskDir", "任务目录"],
	["apiDir", "接口目录"],
	["releaseDir", "发布目录"],
	["travelDir", "旅行目录"],
];

/** 输入标题的弹窗：回车确认，留空则用默认标题 */
class TitleModal extends Modal {
	constructor(app, tpl, onSubmit) {
		super(app);
		this.tpl = tpl;
		this.onSubmit = onSubmit;
		this.value = "";
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: `新建${this.tpl.name}` });
		const hint = contentEl.createEl("p", {
			text: "输入标题（会写进文件名和 {{title}}），留空则用「未命名」。",
			cls: "obft-hint",
		});
		hint.style.cssText = "margin:0 0 10px;color:var(--text-muted);font-size:13px;";
		const input = contentEl.createEl("input", { type: "text" });
		input.style.cssText =
			"width:100%;padding:8px 10px;font-size:15px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
		input.placeholder = "例如：Obsidian 插件发布流程";
		input.focus();
		const submit = () => {
			this.value = input.value.trim();
			this.close();
			this.onSubmit(this.value);
		};
		input.addEventListener("keydown", (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				submit();
			}
		});
		const row = contentEl.createDiv();
		row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
		const cancel = row.createEl("button", { text: "取消" });
		cancel.addEventListener("click", () => this.close());
		const ok = row.createEl("button", { text: "创建", cls: "mod-cta" });
		ok.addEventListener("click", submit);
		this.inputEl = input;
	}

	onClose() {
		this.contentEl.empty();
	}
}

/** 选择模板的弹窗，支持模糊搜索 */
class PickTemplateModal extends SuggestModal {
	constructor(app, onSubmit) {
		super(app);
		this.onSubmit = onSubmit;
		this.setPlaceholder("输入关键词筛选模板，例如 会议 / 读书 / 代码");
	}

	getSuggestions(query) {
		const q = (query || "").toLowerCase().trim();
		if (!q) return TEMPLATES;
		return TEMPLATES.filter((t) => {
			const hay = [t.id, t.name, ...(t.aliases || [])].join(" ").toLowerCase();
			return hay.includes(q) || q.split(/\s+/).every((w) => hay.includes(w));
		});
	}

	renderSuggestion(tpl, el) {
		el.createEl("div", { text: tpl.name });
		const meta = el.createEl("small", {
			text: `  → ${tpl.folderKey === "clip" ? "剪藏目录" : "对应目录"} · 文件名 ${tpl.fileName}`,
		});
		meta.style.color = "var(--text-muted)";
	}

	onChooseSuggestion(tpl) {
		this.onSubmit(tpl);
	}
}

export default class FixedTemplatesPlugin extends Plugin {
	async onload() {
		await this.loadSettings();

		// 每个模板一条命令
		for (const tpl of TEMPLATES) {
			this.addCommand({
				id: `new-${tpl.id}`,
				name: `新建${tpl.name}`,
				callback: () => this.createFromTemplate(tpl),
			});
		}

		this.addCommand({
			id: "new-pick-template",
			name: "新建笔记（选择模板）",
			callback: () =>
				new PickTemplateModal(this.app, (tpl) => this.createFromTemplate(tpl)).open(),
		});

		this.addCommand({
			id: "insert-template",
			name: "在光标处插入模板正文",
			editorCallback: (editor) => {
				new PickTemplateModal(this.app, async (tpl) => {
					const now = new Date();
					const ctx = buildContext(now, { dateFormat: this.settings.dateFormat });
					const body = await this.readTemplateBody(tpl);
					editor.replaceSelection(renderTemplate(body, ctx, now));
					new Notice(`已插入模板：${tpl.name}`);
				}).open();
			},
		});

		this.addCommand({
			id: "init-template-library",
			name: "初始化 / 补齐模板库",
			callback: () => this.initTemplateLibrary(),
		});

		this.addCommand({
			id: "open-template-folder",
			name: "打开模板库所在文件夹",
			callback: () => {
				const dir = normalizePath(this.settings.templatesDir);
				if (this.app.vault.getAbstractFileByPath(dir)) {
					new Notice(`模板库：${dir}`);
				} else {
					new Notice("模板库还没创建，先执行「初始化 / 补齐模板库」");
				}
			},
		});

		this.addSettingTab(new FixedTemplatesSettingTab(this.app, this));
	}

	/* ------------------------- 核心：新建笔记 ------------------------- */

	async createFromTemplate(tpl) {
		try {
			if (tpl.askTitle) {
				new TitleModal(this.app, tpl, (title) => this.doCreate(tpl, title)).open();
				return null;
			} else {
				return await this.doCreate(tpl, "");
			}
		} catch (e) {
			console.error("[固定模板]", e);
			new Notice(`新建失败：${e.message || e}`);
		}
	}

	async doCreate(tpl, rawTitle) {
		const now = new Date();
		const title = rawTitle || "未命名";
		const ctx = buildContext(now, {
			dateFormat: this.settings.dateFormat,
			title,
		});

		const folder = (this.settings[tpl.folderKey + "Dir"] || "").trim();
		const baseName = safeFileName(renderTemplate(tpl.fileName, ctx, now));
		const body = renderTemplate(await this.readTemplateBody(tpl), ctx, now);

		const uniquePath = await this.uniquePath(folder, baseName);
		await this.ensureFolder(folder);
		const file = await this.app.vault.create(uniquePath, body);
		new Notice(`已创建：${uniquePath}`);
		if (this.settings.openAfterCreate) {
			await this.app.workspace.getLeaf(false).openFile(file);
		}
		return file;
	}

	/** 同目录重名时追加 2、3… */
	async uniquePath(folder, baseName) {
		const dir = normalizePath(folder || "");
		let candidate = normalizePath(dir ? `${dir}/${baseName}.md` : `${baseName}.md`);
		if (!this.app.vault.getAbstractFileByPath(candidate)) return candidate;
		for (let i = 2; i < 200; i++) {
			candidate = normalizePath(dir ? `${dir}/${baseName} ${i}.md` : `${baseName} ${i}.md`);
			if (!this.app.vault.getAbstractFileByPath(candidate)) return candidate;
		}
		return normalizePath(dir ? `${dir}/${baseName} ${Date.now()}.md` : `${baseName} ${Date.now()}.md`);
	}

	async ensureFolder(folder) {
		const path = normalizePath(folder || "");
		if (!path) return;
		const parts = path.split("/").filter(Boolean);
		let cur = "";
		for (const p of parts) {
			cur = cur ? `${cur}/${p}` : p;
			if (!this.app.vault.getAbstractFileByPath(cur)) {
				try {
					await this.app.vault.createFolder(cur);
				} catch (e) {
					// 并发或已存在，忽略
				}
			}
		}
	}

	/** 优先读库里的模板文件，读不到就用内置 */
	async readTemplateBody(tpl) {
		const dir = normalizePath(this.settings.templatesDir);
		const fileName = `${TEMPLATE_FILES[tpl.id] || tpl.name}.md`;
		const path = normalizePath(`${dir}/${fileName}`);
		try {
			if (this.app.vault.getAbstractFileByPath(path)) {
				const content = await this.app.vault.adapter.read(path);
				if (content && content.trim()) return content;
			} else if (await this.app.vault.adapter.exists(path)) {
				return await this.app.vault.adapter.read(path);
			}
		} catch (e) {
			console.warn("[固定模板] 读取模板文件失败，使用内置", e);
		}
		return BUILTIN_TEMPLATES[tpl.id] || `# {{title}}\n\n`;
	}

	async initTemplateLibrary() {
		const dir = normalizePath(this.settings.templatesDir);
		await this.ensureFolder(dir);
		let created = 0;
		for (const tpl of TEMPLATES) {
			const path = normalizePath(`${dir}/${TEMPLATE_FILES[tpl.id]}.md`);
			if (this.app.vault.getAbstractFileByPath(path)) continue;
			await this.app.vault.create(path, BUILTIN_TEMPLATES[tpl.id]);
			created++;
		}
		new Notice(
			created ? `模板库已补齐 ${created} 个模板 → ${dir}` : `模板库已是最新（${dir}）`,
		);
	}

	/* ------------------------- 设置 ------------------------- */

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

class FixedTemplatesSettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display() {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("模板库目录")
			.setDesc("存放模板 md 文件的目录。改这里的文件即可自定义模板，插件不会覆盖已有文件。")
			.addText((t) =>
				t
					.setPlaceholder("模板")
					.setValue(this.plugin.settings.templatesDir)
					.onChange(async (v) => {
						this.plugin.settings.templatesDir = v.trim() || "模板";
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("日期格式")
			.setDesc("模板里 {{date}} 的输出格式，例如 YYYY-MM-DD 或 YYYY.MM.DD")
			.addText((t) =>
				t.setValue(this.plugin.settings.dateFormat).onChange(async (v) => {
					this.plugin.settings.dateFormat = v.trim() || "YYYY-MM-DD";
					await this.plugin.saveSettings();
				}),
			);

		new Setting(containerEl)
			.setName("创建后自动打开")
			.addToggle((t) =>
				t.setValue(this.plugin.settings.openAfterCreate).onChange(async (v) => {
					this.plugin.settings.openAfterCreate = v;
					await this.plugin.saveSettings();
				}),
			);

		containerEl.createEl("h3", { text: "各类笔记的存放目录" });
		for (const [key, label] of FOLDER_KEYS) {
			new Setting(containerEl).setName(label).addText((t) =>
				t.setValue(this.plugin.settings[key] || "").onChange(async (v) => {
					this.plugin.settings[key] = v.trim();
					await this.plugin.saveSettings();
				}),
			);
		}

		new Setting(containerEl)
			.setName("模板库维护")
			.setDesc(`共 ${TEMPLATES.length} 个内置模板，缺失的会补进模板目录，已有文件不会被改动。`)
			.addButton((b) =>
				b.setButtonText("初始化 / 补齐").onClick(async () => {
					await this.plugin.initTemplateLibrary();
				}),
			);
	}
}
