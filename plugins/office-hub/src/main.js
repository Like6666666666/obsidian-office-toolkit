import { Plugin, Notice, ItemView, normalizePath } from "obsidian";
import { ToolkitUpdateSettingTab } from "./updater.js";

export const VIEW_TYPE = "ob-office-hub-view";

/* 面板上的「快速新建」：命令 id 对应另外三个插件 */
const NEW_ACTIONS = [
	{ label: "日记", sub: "今天干了什么", icon: "📔", cmd: "ob-fixed-templates:new-daily", need: "固定模板" },
	{ label: "会议纪要", sub: "议题 · 结论 · 待办", icon: "🗒️", cmd: "ob-fixed-templates:new-meeting", need: "固定模板" },
	{ label: "项目笔记", sub: "目标 · 里程碑 · 风险", icon: "🎯", cmd: "ob-fixed-templates:new-project", need: "固定模板" },
	{ label: "读书笔记", sub: "摘录 · 理解 · 行动", icon: "📚", cmd: "ob-fixed-templates:new-reading", need: "固定模板" },
	{ label: "代码笔记", sub: "场景 · 代码 · 踩坑", icon: "⌨️", cmd: "ob-fixed-templates:new-code", need: "固定模板" },
	{ label: "学习笔记", sub: "概念 · 用法 · 复习", icon: "🧠", cmd: "ob-fixed-templates:new-study", need: "固定模板" },
	{ label: "排障记录", sub: "现象 · 根因 · 预防", icon: "🔧", cmd: "ob-fixed-templates:new-bug", need: "固定模板" },
	{ label: "周报", sub: "完成 · 阻塞 · 下周", icon: "📊", cmd: "ob-fixed-templates:new-weekly", need: "固定模板" },
	{ label: "灵感速记", sub: "一句话抓住它", icon: "💡", cmd: "ob-fixed-templates:new-idea", need: "固定模板" },
	{ label: "网页剪藏", sub: "空白剪藏笔记", icon: "✂️", cmd: "ob-fixed-templates:new-clip", need: "固定模板" },
];

const CODE_ACTIONS = [
	{ label: "插入代码片段", sub: "弹窗搜索片段库", cmd: "ob-code-assist:insert-snippet", need: "代码辅助" },
	{ label: "清洗当前代码块", sub: "零宽字符 / NBSP / 中文标点", cmd: "ob-code-assist:clean-current-block", need: "代码辅助" },
	{ label: "生成代码笔记", sub: "把选中代码变成一篇笔记", cmd: "ob-code-assist:new-code-note", need: "代码辅助" },
	{ label: "复制当前代码块", sub: "光标放块内即可", cmd: "ob-code-assist:copy-current-block", need: "代码辅助" },
];

class OfficeHubView extends ItemView {
	constructor(leaf, plugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType() {
		return VIEW_TYPE;
	}

	getDisplayText() {
		return "办公工具箱";
	}

	getIcon() {
		return "briefcase";
	}

	async onOpen() {
		this.render();
	}

	render() {
		this.plugin.renderPanel(this.contentEl);
	}
}

export default class OfficeHubPlugin extends Plugin {
	async onload() {
		this.registerView(VIEW_TYPE, (leaf) => new OfficeHubView(leaf, this));

		this.addRibbonIcon("briefcase", "办公工具箱", () => this.activateView());
		this.addSettingTab(new ToolkitUpdateSettingTab(this.app, this));

		this.addCommand({
			id: "open-hub",
			name: "打开办公工具箱面板",
			callback: () => this.activateView(),
		});

		this.addCommand({
			id: "canvas-outline",
			name: "把当前画布转成大纲笔记",
			checkCallback: (checking) => {
				const file = this.app.workspace.getActiveFile();
				const ok = !!file && file.extension === "canvas";
				if (!checking && ok) this.canvasToOutline(file);
				return ok;
			},
		});

		this.addCommand({
			id: "canvas-outline-file",
			name: "把指定的画布文件转成大纲笔记",
			callback: () => {
				const file = this.app.workspace.getActiveFile();
				if (!file || file.extension !== "canvas") {
					new Notice("先打开一个 .canvas 画布");
					return;
				}
				this.canvasToOutline(file);
			},
		});

		// 文件右键：.md 与 .canvas 都有入口
		this.registerEvent(
			this.app.workspace.on("file-menu", (menu, file) => {
				if (!file || typeof file.path !== "string") return;
				if (file.extension === "md") this.buildMarkdownMenu(menu, file);
				else if (file.extension === "canvas") this.buildCanvasMenu(menu, file);
			}),
		);

		// 编辑器内右键：顺手也能用
		this.registerEvent(
			this.app.workspace.on("editor-menu", (menu) => {
				menu.addSeparator();
				this.addItem(menu, "办公工具箱：打开面板", "briefcase", () => this.activateView());
				this.addItem(menu, "办公工具箱：清洗当前代码块", "eraser", () =>
					this.runCommand("ob-code-assist:clean-current-block", "代码辅助"),
				);
			}),
		);
	}

	onunload() {
		this.app.workspace.detachLeavesOfType(VIEW_TYPE);
	}

	async activateView() {
		const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE);
		if (existing.length) {
			this.app.workspace.revealLeaf(existing[0]);
			return;
		}
		const leaf =
			this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf(true);
		await leaf.setViewState({ type: VIEW_TYPE, active: true });
		this.app.workspace.revealLeaf(leaf);
	}

	/* ------------------------------ 右键菜单 ------------------------------ */

	addItem(menu, title, icon, onClick) {
		menu.addItem((item) => {
			item.setTitle(title).setIcon(icon).onClick(onClick);
		});
	}

	buildMarkdownMenu(menu, file) {
		menu.addSeparator();
		this.addItem(menu, "办公工具箱：打开面板", "briefcase", () => this.activateView());
		this.addItem(menu, "办公工具箱：新建日记", "calendar-plus", () =>
			this.runCommand("ob-fixed-templates:new-daily", "固定模板"),
		);
		this.addItem(menu, "办公工具箱：插入模板到这篇笔记", "file-plus", () =>
			this.runCommand("ob-fixed-templates:insert-template", "固定模板"),
		);
		this.addItem(menu, "办公工具箱：把剪贴板链接剪藏进来", "scissors", () =>
			this.runCommand("ob-web-clipper:clip-clipboard", "网页剪藏"),
		);
		this.addItem(menu, "办公工具箱：AI 解释这段代码", "sparkles", () =>
			this.runCommand("ob-code-assist:ai-explain", "代码辅助"),
		);
	}

	buildCanvasMenu(menu, file) {
		menu.addSeparator();
		this.addItem(menu, "办公工具箱：把画布转成大纲笔记", "list-tree", () =>
			this.canvasToOutline(file),
		);
		this.addItem(menu, "办公工具箱：新建项目笔记", "folder-kanban", () =>
			this.runCommand("ob-fixed-templates:new-project", "固定模板"),
		);
		this.addItem(menu, "办公工具箱：把剪贴板链接剪藏进来", "scissors", () =>
			this.runCommand("ob-web-clipper:clip-clipboard", "网页剪藏"),
		);
		this.addItem(menu, "办公工具箱：打开面板", "briefcase", () => this.activateView());
	}

	/* ------------------------------ 命令桥 ------------------------------ */

	runCommand(id, pluginName) {
		const ok = this.app.commands.executeCommandById(id);
		if (!ok) {
			new Notice(`没有找到命令「${id}」。请先在第三方插件里启用「${pluginName}」。`, 5000);
		}
		return ok;
	}

	isEnabled(pluginId) {
		return !!this.app.plugins?.plugins?.[pluginId];
	}

	/* ------------------------------ 面板 UI ------------------------------ */

	renderPanel(root) {
		while (root.firstChild) root.removeChild(root.firstChild);

		const wrap = mk("div", "obhub");
		root.appendChild(wrap);

		const head = mk("div", "obhub-head");
		const titleRow = mk("div", "obhub-title-row");
		titleRow.appendChild(mk("span", "obhub-logo", "💼"));
		titleRow.appendChild(mk("div", "obhub-title", "办公工具箱"));
		head.appendChild(titleRow);
		head.appendChild(mk("div", "obhub-sub", "模板 · 剪藏 · 代码，一个面板搞定"));
		wrap.appendChild(head);

		// 搜索
		const search = mk("div", "obhub-search");
		const input = mk("input", "obhub-search-input");
		input.type = "text";
		input.placeholder = "搜索：日记 / 剪藏 / 片段 / 画布…";
		search.appendChild(input);
		wrap.appendChild(search);

		const sections = [];

		/* 快速新建 */
		const newSec = section("快速新建", "10 类模板，点了就建好");
		const grid = mk("div", "obhub-grid");
		for (const a of NEW_ACTIONS) {
			const card = mk("button", "obhub-card");
			card.type = "button";
			card.dataset.keywords = `${a.label} ${a.sub} 新建 模板 ${a.cmd}`.toLowerCase();
			card.appendChild(mk("span", "obhub-card-icon", a.icon));
			card.appendChild(mk("span", "obhub-card-body"));
			card.lastChild.appendChild(mk("span", "obhub-card-title", a.label));
			card.lastChild.appendChild(mk("span", "obhub-card-sub", a.sub));
			card.addEventListener("click", () => this.runCommand(a.cmd, a.need));
			grid.appendChild(card);
			card.dataset.searchText = card.dataset.keywords;
		}
		newSec.body.appendChild(grid);
		sections.push(newSec.el);

		/* 网页剪藏 */
		const clipSec = section("网页剪藏", "文章 / 知乎 / 论坛都能抓");
		const row = mk("div", "obhub-row");
		const urlInput = mk("input", "obhub-input");
		urlInput.type = "text";
		urlInput.placeholder = "粘贴网址，回车开始剪藏";
		const clipBtn = mk("button", "obhub-primary", "剪藏");
		const doClip = async () => {
			const url = urlInput.value.trim();
			if (!url) {
				new Notice("先粘贴一个网址");
				return;
			}
			try {
				await navigator.clipboard.writeText(url);
			} catch (e) {}
			if (!this.runCommand("ob-web-clipper:clip-clipboard", "网页剪藏")) {
				this.runCommand("ob-web-clipper:clip-url", "网页剪藏");
			}
		};
		clipBtn.addEventListener("click", doClip);
		urlInput.addEventListener("keydown", (e) => {
			if (e.key === "Enter") doClip();
		});
		row.appendChild(urlInput);
		row.appendChild(clipBtn);
		clipSec.body.appendChild(row);

		const clipTools = mk("div", "obhub-chips");
		clipTools.appendChild(chip("批量剪藏", "ob-web-clipper:clip-batch", this, "网页剪藏"));
		clipTools.appendChild(chip("重新剪藏本篇", "ob-web-clipper:clip-current-source", this, "网页剪藏"));
		clipTools.appendChild(chip("打开剪藏目录", "__open_clip_dir", this, "网页剪藏"));
		clipSec.body.appendChild(clipTools);
		clipSec.el.dataset.searchText = "剪藏 网页 知乎 论坛 批量 url";
		sections.push(clipSec.el);

		/* 代码助手 */
		const codeSec = section("代码助手", "片段、清洗、复制、生成笔记");
		const codeGrid = mk("div", "obhub-list");
		for (const a of CODE_ACTIONS) {
			const line = mk("button", "obhub-line");
			line.type = "button";
			line.dataset.searchText = `${a.label} ${a.sub} 代码`.toLowerCase();
			line.appendChild(mk("span", "obhub-line-title", a.label));
			line.appendChild(mk("span", "obhub-line-sub", a.sub));
			line.addEventListener("click", () => this.runCommand(a.cmd, a.need));
			codeGrid.appendChild(line);
		}
		codeSec.body.appendChild(codeGrid);
		sections.push(codeSec.el);

		/* 画布与模板 */
		const toolSec = section("画布与模板", "");
		const toolGrid = mk("div", "obhub-chips");
		toolGrid.appendChild(chip("画布 → 大纲笔记", "__canvas_outline", this, "画布"));
		toolGrid.appendChild(chip("初始化 / 补齐模板库", "ob-fixed-templates:init-template-library", this, "固定模板"));
		toolGrid.appendChild(chip("选择模板新建", "ob-fixed-templates:new-pick-template", this, "固定模板"));
		toolGrid.appendChild(chip("插入模板到当前笔记", "ob-fixed-templates:insert-template", this, "固定模板"));
		toolSec.body.appendChild(toolGrid);
		toolSec.el.dataset.searchText = "画布 canvas 大纲 模板 初始化";
		sections.push(toolSec.el);

		// 分区按顺序挂到面板
		for (const sec of sections) wrap.appendChild(sec);

		/* 底部状态 */
		const foot = mk("div", "obhub-foot");
		const statuses = [
			["ob-fixed-templates", "固定模板"],
			["ob-code-assist", "代码辅助"],
			["ob-web-clipper", "网页剪藏"],
		];
		for (const [id, name] of statuses) {
			const on = this.isEnabled(id);
			const s = mk("span", on ? "obhub-dot on" : "obhub-dot off", on ? `● ${name}` : `○ ${name} 未启用`);
			foot.appendChild(s);
		}
		wrap.appendChild(foot);

		// 搜索过滤
		input.addEventListener("input", () => {
			const q = input.value.trim().toLowerCase();
			for (const sec of sections) {
				let visible = 0;
				const items = sec.querySelectorAll("[data-search-text]");
				items.forEach((el) => {
					const hit = !q || el.dataset.searchText.includes(q);
					el.style.display = hit ? "" : "none";
					if (hit) visible++;
				});
				sec.style.display = visible || !q ? "" : "none";
			}
		});

		// 特殊按钮
		wrap.addEventListener("click", (e) => {
			const btn = e.target.closest("button");
			if (!btn) return;
			if (btn.dataset.special === "canvas") this.canvasOutlineFromActive();
			if (btn.dataset.special === "clipdir") this.openClipDir();
		});
	}

	openClipDir() {
		const dir = (this.settingsDir("ob-web-clipper", "clipDir") || "剪藏").trim();
		const f = this.app.vault.getAbstractFileByPath(normalizePath(dir));
		if (f) {
			this.app.workspace.openLinkText?.(f.path, "", true);
			new Notice(`剪藏目录：${dir}`);
		} else {
			new Notice(`剪藏目录还不存在：${dir}`);
		}
	}

	settingsDir(pluginId, key) {
		const p = this.app.plugins?.plugins?.[pluginId];
		return p?.settings?.[key] || p?.instance?.settings?.[key] || "";
	}

	canvasOutlineFromActive() {
		const file = this.app.workspace.getActiveFile();
		if (!file || file.extension !== "canvas") {
			new Notice("先打开一个 .canvas 画布，再点这个按钮");
			return;
		}
		this.canvasToOutline(file);
	}

	/* ------------------------------ 画布 → 大纲 ------------------------------ */

	async canvasToOutline(file) {
		const notice = new Notice("正在读取画布…", 0);
		try {
			const raw = await this.app.vault.adapter.read(file.path);
			const data = JSON.parse(raw);
			const nodes = Array.isArray(data.nodes) ? data.nodes.slice() : [];
			const edges = Array.isArray(data.edges) ? data.edges : [];
			nodes.sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0));

			const labelOf = (n) => {
				if (!n) return "（缺失节点）";
				if (n.type === "text") {
					const t = String(n.text || "").replace(/\s+/g, " ").trim();
					return t.length > 80 ? t.slice(0, 80) + "…" : t || "（空文本）";
				}
				if (n.type === "file") return n.file || "（未选文件）";
				if (n.type === "link") return n.url || "（空链接）";
				if (n.type === "group") return n.label || "分组";
				return n.id || "节点";
			};

			const today = new Date();
			const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
			const lines = [];
			lines.push("---");
			lines.push("type: 画布大纲");
			lines.push(`source: "[[${file.name}]]"`);
			lines.push(`created: ${date}`);
			lines.push("tags:");
			lines.push("  - 画布大纲");
			lines.push("---");
			lines.push("");
			lines.push(`# ${file.basename} · 画布大纲`);
			lines.push("");
			lines.push(`> 由 ${file.name} 生成于 ${date}，共 ${nodes.length} 个节点、${edges.length} 条连线。`);
			lines.push("");
			lines.push("## 节点（从上到下、从左到右）");
			lines.push("");

			const texts = nodes.filter((n) => n.type === "text");
			const others = nodes.filter((n) => n.type !== "text");
			let idx = 1;
			for (const n of texts) {
				const t = String(n.text || "").trim();
				if (!t) continue;
				const rows = t.split("\n").slice(0, 6);
				lines.push(`${idx}. ${rows[0]}`);
				for (const r of rows.slice(1)) lines.push(`   ${r}`);
				idx++;
			}
			for (const n of others) {
				const label = labelOf(n);
				if (n.type === "file") lines.push(`${idx}. 📄 [[${label}]]`);
				else if (n.type === "link") lines.push(`${idx}. 🔗 ${label}`);
				else if (n.type === "group") lines.push(`${idx}. 📁 分组：${label}`);
				idx++;
			}
			lines.push("");
			if (edges.length) {
				lines.push("## 连线");
				lines.push("");
				const byId = new Map(nodes.map((n) => [n.id, n]));
				for (const e of edges) {
					const from = labelOf(byId.get(e.fromNode)).slice(0, 30);
					const to = labelOf(byId.get(e.toNode)).slice(0, 30);
					const label = e.label ? `（${e.label}）` : "";
					lines.push(`- 「${from}」→「${to}」${label}`);
				}
				lines.push("");
			}

			const dir = file.parent ? file.parent.path : "";
			const base = `${file.basename} 大纲`;
			let path = normalizePath(dir ? `${dir}/${base}.md` : `${base}.md`);
			if (this.app.vault.getAbstractFileByPath(path)) {
				path = normalizePath(dir ? `${dir}/${base} ${date}.md` : `${base} ${date}.md`);
			}
			const out = await this.app.vault.create(path, lines.join("\n"));
			notice.hide();
			new Notice(`已生成大纲：${out.path}`);
			await this.app.workspace.getLeaf(false).openFile(out);
		} catch (e) {
			notice.hide();
			console.error("[办公工具箱] 画布转换失败", e);
			new Notice(`画布转换失败：${e.message || e}`, 6000);
		}
	}
}

/* ------------------------------ 面板小工具 ------------------------------ */

function mk(tag, cls, text) {
	const el = document.createElement(tag);
	if (cls) el.className = cls;
	if (text != null) el.textContent = text;
	return el;
}

function section(title, desc) {
	const el = mk("div", "obhub-section");
	const t = mk("div", "obhub-sec-title", title);
	el.appendChild(t);
	if (desc) el.appendChild(mk("div", "obhub-sec-desc", desc));
	const body = mk("div", "obhub-sec-body");
	el.appendChild(body);
	return { el, body };
}

function chip(label, cmd, plugin, need) {
	const b = mk("button", "obhub-chip", label);
	b.type = "button";
	if (cmd === "__canvas_outline") {
		b.dataset.special = "canvas";
		b.dataset.searchText = label.toLowerCase();
	} else if (cmd === "__open_clip_dir") {
		b.dataset.special = "clipdir";
		b.dataset.searchText = label.toLowerCase();
	} else {
		b.dataset.searchText = label.toLowerCase();
		b.addEventListener("click", () => plugin.runCommand(cmd, need));
	}
	return b;
}
