import esbuild from "esbuild";
import { JSDOM } from "jsdom";
import * as yaml from "js-yaml";
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const TMP = path.join(ROOT, "tests/.tmp");

const results = [];
async function test(name, fn) {
	try {
		await fn();
		results.push({ name, ok: true });
		console.log(`PASS  ${name}`);
	} catch (e) {
		results.push({ name, ok: false, error: e });
		console.log(`FAIL  ${name}\n      ${(e.stack || e.message).split("\n").slice(0, 4).join("\n      ")}`);
	}
}

async function buildPlugin(id, dir) {
	await mkdir(TMP, { recursive: true });
	const outfile = path.join(TMP, `${id}.cjs`);
	await esbuild.build({
		entryPoints: [path.join(ROOT, "plugins", dir, "src/main.js")],
		outfile,
		bundle: true,
		format: "cjs",
		platform: "node",
		target: "es2018",
		external: ["electron"],
		alias: { obsidian: path.join(ROOT, "tests/mock-obsidian.js") },
		logLevel: "error",
	});
	const m = await import(pathToFileURL(outfile).href + `?t=${Date.now()}`);
	return m.default && m.default.default ? m.default.default : m.default;
}

const dom = new JSDOM(`<!doctype html><html><body></body></html>`, { url: "https://example.com/" });
globalThis.document = dom.window.document;
globalThis.window = dom.window;
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Node = dom.window.Node;
globalThis.DOMParser = dom.window.DOMParser;

const mock = await import("./mock-obsidian.js");
mock.__setDocument(dom.window.document);

/* ---------------------------- 直接测纯函数 ---------------------------- */

/* ---------------------------- 代码辅助 ---------------------------- */

const codeblock = await import("../plugins/code-assist/src/codeblock.js");

function fakeEditor(lines, cursorLine) {
	const ed = {
		_line: cursorLine,
		lineCount: () => lines.length,
		getLine: (i) => lines[i],
		getCursor: () => ({ line: ed._line, ch: 0 }),
		setLine: (i, v) => (lines[i] = v),
	};
	return ed;
}

await test("代码块定位：块内 / 块外 / 未闭合", () => {
	const editor = fakeEditor(["前言", "```js", "const a = 1;", "```", "后记"], 2);
	const r = codeblock.findFenceRange(editor);
	assert.equal(r.start, 1);
	assert.equal(r.end, 3);
	assert.equal(r.lang, "js");

	editor._line = 4;
	assert.equal(codeblock.findFenceRange(editor), null);

	const broken = fakeEditor(["```py", "print(1)"], 1);
	assert.equal(codeblock.findFenceRange(broken), null);
});

await test("读取围栏代码内容", () => {
	const editor = fakeEditor(["```ts", "const x: number = 1;", "```"], 1);
	const b = codeblock.readFencedCode(editor);
	assert.equal(b.lang, "ts");
	assert.equal(b.code, "const x: number = 1;");
});

await test("代码清洗：零宽字符/NBSP/全角空格/中文标点", () => {
	const dirty = "const\u00a0a\u200b = \u201c中文\u201d\uff1b\u3000";
	const clean = codeblock.sanitizeCode(dirty, { fixPunctuation: true });
	assert.equal(clean, 'const a = "中文"; ');
});

await test("代码块工具条：包裹 + 复制按钮 + 长代码折叠", async () => {
	const host = dom.window.document.createElement("div");
	host.innerHTML = `<pre><code class="language-js">${Array.from({ length: 40 }, (_, i) => `line${i}`).join("\n")}</code></pre>`;
	codeblock.decorateAll(host, { allowDownload: true, foldLines: 30 });
	const wrap = host.querySelector(".obca-wrap");
	assert.ok(wrap, "没有生成 wrapper");
	assert.ok(wrap.classList.contains("obca-folded"), "长代码没有折叠");
	const buttons = wrap.querySelectorAll(".obca-btn");
	assert.ok(buttons.length >= 3, `按钮数量不对：${buttons.length}`);
	assert.ok([...buttons].some((b) => b.textContent === "复制"));
	assert.ok([...buttons].some((b) => b.textContent.includes("展开")));

	// 重复装饰不应再包一层
	codeblock.decorateAll(host, { allowDownload: true, foldLines: 30 });
	assert.equal(host.querySelectorAll(".obca-wrap").length, 1);
});

/* ---------------------------- 插件整体：固定模板 ---------------------------- */

const app = mock.__createApp();

await test("固定模板插件：新建日记并替换变量", async () => {
	const mod = await buildPlugin("fixed-templates", "fixed-templates");
	const plugin = new mod(app, { id: "ob-fixed-templates" });
	await plugin.onload();
	assert.ok(plugin.commands.length >= 5);

	const daily = plugin.commands.find((c) => c.id === "new-daily");
	assert.ok(daily, "没有日记命令");
	const file = await daily.callback();
	assert.ok(file && file.path, "没有创建文件");
	assert.match(file.path, /^日记\/\d{4}-\d{2}-\d{2}\.md$/);

	const content = app.vault.__files.get(file.path);
	const fm = yaml.load(content.split("---")[1]);
	assert.equal(fm.type, "日记");
	assert.ok(fm.date);
	assert.match(content, /## 今天最重要的三件事/);
});

await test("固定模板插件：模板库初始化 + 已存在不覆盖", async () => {
	const mod = await buildPlugin("fixed-templates2", "fixed-templates");
	const plugin = new mod(app, { id: "ob-fixed-templates" });
	await plugin.onload();
	await plugin.initTemplateLibrary();
	const dir = "模板";
	const files = [...app.vault.__files.keys()].filter((p) => p.startsWith(dir + "/"));
	assert.ok(files.length >= 10, `模板文件不足：${files.length}`);

	// 改一个模板，再初始化不应覆盖
	app.vault.__files.set("模板/日记.md", "# 自定义日记\n");
	await plugin.initTemplateLibrary();
	assert.equal(app.vault.__files.get("模板/日记.md"), "# 自定义日记\n");
});

await test("固定模板插件：优先使用库里自定义模板", async () => {
	const mod = await buildPlugin("fixed-templates3", "fixed-templates");
	const plugin = new mod(app, { id: "ob-fixed-templates" });
	await plugin.onload();
	app.vault.__files.set("模板/读书笔记.md", "# 读《{{title}}》\n\n我的版本\n");
	plugin.settings.openAfterCreate = false;
	const file = await plugin.doCreate({ id: "reading", name: "读书笔记", folderKey: "reading", fileName: "{{title}}" }, "测试书名");
	const content = app.vault.__files.get(file.path);
	assert.match(content, /读《测试书名》/);
	assert.match(content, /我的版本/);
	assert.match(file.path, /^读书\/测试书名\.md$/);
});

await test("固定模板插件：重名自动加序号", async () => {
	const plugin2 = new (await buildPlugin("fixed-templates4", "fixed-templates"))(app, {});
	await plugin2.onload();
	plugin2.settings.openAfterCreate = false;
	const tpl = { id: "project", name: "项目笔记", folderKey: "project", fileName: "{{title}}" };
	const f1 = await plugin2.doCreate(tpl, "同名项目");
	const f2 = await plugin2.doCreate(tpl, "同名项目");
	assert.equal(f1.path, "项目/同名项目.md");
	assert.equal(f2.path, "项目/同名项目 2.md");
});

/* ---------------------------- 插件整体：代码辅助 ---------------------------- */

await test("代码辅助插件：注册命令 + ;; 触发 + 片段插入", async () => {
	const mod = await buildPlugin("code-assist", "code-assist");
	const plugin = new mod(app, { id: "ob-code-assist" });
	await plugin.onload();
	const ids = plugin.commands.map((c) => c.id);
	for (const id of ["insert-snippet", "wrap-selection", "copy-current-block", "clean-current-block", "set-block-lang", "new-code-note", "ai-explain", "trigger-completion", "embed-web", "embed-clipboard"]) {
		assert.ok(ids.includes(id), `缺少命令 ${id}`);
	}
	assert.ok(plugin.suggests && plugin.suggests.length === 2, "应注册 ;; 与代码补全两个 suggest");

	const snippetSuggest = plugin.suggests.find((s) => s.constructor.name === "SnippetSuggest");
	const editor = fakeEditor(["正文 ;;fetch", "```js", ";;x", "```"], 0);
	const ctx = snippetSuggest.onTrigger({ line: 0, ch: editor.getLine(0).length }, editor, null);
	assert.ok(ctx, ";; 没有触发补全");
	assert.equal(ctx.query, "fetch");
	assert.equal(ctx.inCode, false);

	// 代码块内：;; 仍然可用，但插入裸代码
	const inCode = snippetSuggest.onTrigger({ line: 2, ch: 3 }, editor, null);
	assert.ok(inCode, "代码块内应该也能用 ;;");
	assert.equal(inCode.inCode, true);
});

await test("代码补全：关键字 / 片段 / 文档词三类候选", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const { KEYWORDS } = completion;
	for (const lang of ["js", "python", "bash", "sql", "html", "css", "go", "rust", "java", "c"]) {
		assert.ok(KEYWORDS[lang] && KEYWORDS[lang].length >= 3, `${lang} 关键字太少`);
	}

	const editor = fakeEditor(["```python", "def foo():", "    total_count = 1", "    tot", "```"], 3);
	const cursor = { line: 3, ch: 7 };
	const cands = completion.getCandidates({
		editor,
		cursor,
		lang: "python",
		snippets: [{ name: "total 求和", lang: "python", desc: "累计", code: "sum(x)" }],
		settings: { completionMinPrefix: 2 },
	});
	const labels = cands.map((c) => c.label);
	assert.ok(labels.includes("total_count"), "没拿到文档里的词");
	assert.ok(labels.includes("total 求和"), "没拿到片段");

	const kw = completion.getCandidates({
		editor: fakeEditor(["```js", "fo", "```"], 1),
		cursor: { line: 1, ch: 2 },
		lang: "js",
		snippets: [],
		settings: { completionMinPrefix: 2, completionFromDocument: false },
	});
	assert.ok(kw.some((c) => c.label === "for"), "js 的 for 没出来");
});

await test("代码补全：占位符填充与缩进", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const f = completion.fillTemplate("if (${1:cond}) {\n\t$0\n}");
	assert.equal(f.text, "if (cond) {\n\t\n}");
	assert.equal(f.offset, "if (".length);

	const editor = {
		getLine: (i) => ["```js", "    ", "```"][i],
		lineCount: () => 3,
	};
	const plan = completion.planInsert(editor, { line: 1, ch: 4 }, { label: "for", body: "for (let ${1:i} = 0; ${1:i} < 3; ${1:i}++) {\n\t$0\n}" });
	assert.match(plan.text, /^\n?for \(let i = 0/);
	assert.match(plan.text, /\n {4}\t/);
});

await test("代码辅助插件：代码块内自动补全触发条件", async () => {
	const plugin = new (await buildPlugin("code-assist3", "code-assist"))(app, { id: "ob-code-assist" });
	await plugin.onload();
	const compSuggest = plugin.suggests.find((s) => s.constructor.name === "CodeCompletionSuggest");
	const editor = {
		lines: ["前言", "```js", "  fo", "```"],
		getLine(i) {
			return this.lines[i];
		},
		getCursor() {
			return { line: 2, ch: 4 };
		},
		lineCount() {
			return this.lines.length;
		},
	};
	assert.equal(compSuggest.onTrigger({ line: 0, ch: 2 }, editor, null), null, "代码块外不该触发");
	const ctx = compSuggest.onTrigger({ line: 2, ch: 4 }, editor, null);
	assert.ok(ctx, "代码块内应该触发");
	assert.equal(ctx.query, "fo");
	assert.equal(ctx.lang, "js");
	const items = compSuggest.getSuggestions({ editor, end: { line: 2, ch: 4 }, lang: "js" });
	assert.ok(items.length > 0);
	assert.ok(items.some((c) => c.label === "for"));
});

await test("固定模板：19 个模板全部能建出来（已移除网页剪藏）", async () => {
	const app5 = mock.__createApp();
	const plugin = new (await buildPlugin("fixed-templates5", "fixed-templates"))(app5, { id: "ob-fixed-templates" });
	await plugin.onload();
	const { TEMPLATES, BUILTIN_TEMPLATES, TEMPLATE_FILES } = await import("../plugins/fixed-templates/src/templates.js");
	assert.equal(TEMPLATES.length, 19);
	assert.ok(!TEMPLATES.some((t) => t.id === "clip"), "网页剪藏模板应已删除");
	for (const tpl of TEMPLATES) {
		assert.ok(BUILTIN_TEMPLATES[tpl.id], `${tpl.id} 缺正文`);
		assert.ok(TEMPLATE_FILES[tpl.id], `${tpl.id} 缺模板文件名`);
	}
	plugin.settings.openAfterCreate = false;
	for (const tpl of TEMPLATES) {
		const file = await plugin.doCreate(tpl, `测试${tpl.name}`);
		assert.ok(file && file.path.endsWith(".md"), `${tpl.id} 没建出文件`);
		const content = app5.vault.__files.get(file.path);
		assert.ok(content && content.length > 40, `${tpl.id} 内容太短`);
		assert.ok(!content.includes("{{"), `${tpl.id} 还有没替换的变量`);
	}
	const cmdIds = plugin.commands.map((c) => c.id);
	assert.ok(cmdIds.includes("new-release") && cmdIds.includes("new-api") && cmdIds.includes("new-okr"));
});

await test("代码辅助插件：工具条后处理器不重复包裹", async () => {
	const mod = await buildPlugin("code-assist2", "code-assist");
	const plugin = new mod(app, { id: "ob-code-assist" });
	await plugin.onload();
	const host = dom.window.document.createElement("div");
	host.innerHTML = `<pre><code class="language-python">print(1)</code></pre>`;
	plugin.postProcessor(host);
	plugin.postProcessor(host);
	assert.equal(host.querySelectorAll(".obca-wrap").length, 1);
});

/* ---------------------------- 办公面板 ---------------------------- */

await test("办公面板：ribbon、命令、右键菜单（.md / .canvas）", async () => {
	const mod = await buildPlugin("office-hub", "office-hub");
	const plugin = new mod(app, { id: "ob-office-hub" });
	await plugin.onload();

	assert.ok(plugin.ribbon && plugin.ribbon.icon === "briefcase", "没有注册 ribbon");
	const ids = plugin.commands.map((c) => c.id);
	assert.ok(ids.includes("open-hub"));
	assert.ok(ids.includes("canvas-outline"));

	// .md 右键
	const mdFile = new mock.TFile("笔记/示例.md");
	const mdMenu = new mock.Menu();
	app.workspace.trigger("file-menu", mdMenu, mdFile);
	const mdTitles = mdMenu.items.map((i) => i.title).filter(Boolean);
	assert.ok(mdTitles.some((t) => t.includes("打开面板")));
	assert.ok(mdTitles.some((t) => t.includes("新建日记")));
	assert.ok(mdTitles.some((t) => t.includes("插入模板")));
	assert.ok(mdTitles.some((t) => t.includes("嵌入这篇笔记")));

	// .canvas 右键
	const canvasFile = new mock.TFile("画布/项目.canvas");
	const cMenu = new mock.Menu();
	app.workspace.trigger("file-menu", cMenu, canvasFile);
	const cTitles = cMenu.items.map((i) => i.title).filter(Boolean);
	assert.ok(cTitles.some((t) => t.includes("转成大纲")));
	assert.ok(cTitles.some((t) => t.includes("新建项目笔记")));
	assert.ok(cTitles.some((t) => t.includes("打开面板")));
	assert.ok(cTitles.some((t) => t.includes("网页嵌入")));

	// 非 md/canvas 不出现
	const pdf = new mock.TFile("附件/a.pdf");
	const pMenu = new mock.Menu();
	app.workspace.trigger("file-menu", pMenu, pdf);
	assert.equal(pMenu.items.length, 0);

	// 点击菜单项会走命令
	const item = mdMenu.items.find((i) => i.title && i.title.includes("新建日记"));
	item.click();
	assert.ok(app.commands.executed.includes("ob-fixed-templates:new-daily"));
});

await test("办公面板：DOM 结构与搜索过滤", async () => {
	const mod = await buildPlugin("office-hub2", "office-hub");
	const plugin = new mod(app, { id: "ob-office-hub" });
	await plugin.onload();

	const root = dom.window.document.createElement("div");
	plugin.renderPanel(root);

	assert.equal(root.querySelectorAll(".obhub-card").length, 0, "面板不应再有快速新建卡片");
	assert.ok(root.querySelector(".obhub-search-input"), "缺少搜索框");
	assert.ok(root.querySelector(".obhub-input"), "缺少网页嵌入输入框");
	assert.ok(root.querySelector(".obhub-primary"), "缺少嵌入按钮");
	assert.equal(root.querySelectorAll(".obhub-section").length, 3, "分区数量不对");
	assert.ok(root.querySelectorAll(".obhub-line").length >= 5, "代码区按钮不足");
	const allText = root.textContent || "";
	assert.ok(!allText.includes("快速新建"), "面板不应再出现快速新建");
	assert.ok(!allText.includes("剪藏"), "面板不应再出现网页剪藏");
	assert.ok(allText.includes("网页嵌入"), "面板应提供网页嵌入入口");

	const input = root.querySelector(".obhub-search-input");
	input.value = "嵌入";
	input.dispatchEvent(new dom.window.Event("input"));
	const sections = [...root.querySelectorAll(".obhub-section")];
	assert.notEqual(sections[0].style.display, "none", "网页嵌入区应保持显示");
	assert.equal(sections[1].style.display, "none", "代码区应该被过滤隐藏");
	assert.equal(sections[2].style.display, "none", "画布区应该被过滤隐藏");
});

await test("办公面板：画布转大纲笔记", async () => {
	const mod = await buildPlugin("office-hub3", "office-hub");
	const plugin = new mod(app, { id: "ob-office-hub" });
	await plugin.onload();

	const canvas = {
		nodes: [
			{ id: "n1", type: "text", text: "第一行标题\n第二行细节", x: 10, y: 10 },
			{ id: "n2", type: "file", file: "资料/需求.md", x: 10, y: 300 },
			{ id: "n3", type: "text", text: "下面这个节点", x: 10, y: 500 },
			{ id: "g1", type: "group", label: "阶段一", x: 0, y: 0 },
		],
		edges: [{ id: "e1", fromNode: "n1", toNode: "n3", label: "导致" }],
	};
	app.vault.__files.set("画布/项目.canvas", JSON.stringify(canvas));

	const file = new mock.TFile("画布/项目.canvas");
	await plugin.canvasToOutline(file);

	const out = app.vault.__files.get("项目 大纲.md");
	assert.ok(out, "没有生成大纲文件");
	assert.match(out, /type: 画布大纲/);
	assert.match(out, /# 项目 · 画布大纲/);
	assert.match(out, /第一行标题/);
	assert.match(out, /资料\/需求\.md/);
	assert.match(out, /## 连线/);
	assert.match(out, /「第一行标题.*」→「下面这个节点」/);
	assert.match(out, /分组：阶段一/);
});

/* ---------------------------- 1.2.x：模板库扩容与公式块 ---------------------------- */

await test("公式块定位：$$ / \\[ \\] / \\begin{align}", () => {
	const dollar = fakeEditor(["前言", "$$", "E = mc^2", "$$", "后记"], 2);
	assert.deepEqual(codeblock.findMathRange(dollar), { start: 1, end: 3, lang: "latex" });

	const bracket = fakeEditor(["\\[", "\\frac{a}{b}", "\\]"], 1);
	assert.deepEqual(codeblock.findMathRange(bracket), { start: 0, end: 2, lang: "latex" });

	const env = fakeEditor(["\\begin{aligned}", "a &= b \\\\", "\\end{aligned}"], 1);
	assert.deepEqual(codeblock.findMathRange(env), { start: 0, end: 2, lang: "latex" });

	const single = fakeEditor(["正文", "$$ E=mc^2 $$"], 1);
	assert.deepEqual(codeblock.findMathRange(single), { start: 1, end: 1, lang: "latex" });

	const outside = fakeEditor(["正文", "$$", "x", "$$", "还是正文"], 4);
	assert.equal(codeblock.findMathRange(outside), null);
});

await test("模板库：新领域都有模板，公式/电路/网页视频可搜到", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	assert.ok(completion.TEMPLATE_COUNT >= 400, `模板太少：${completion.TEMPLATE_COUNT}`);
	const groups = ["latex", "physics", "spice", "matlab", "verilog", "vhdl", "mermaid", "obsidian", "mongodb", "redis", "docker"];
	for (const g of groups) {
		assert.ok((completion.KEYWORDS[g] || []).length >= 3, `${g} 模板太少`);
	}
	const pluginGroups = ["dataview", "templater", "tasks", "kanban", "admonition", "excalidraw", "metabind", "buttons", "charts", "canvas"];
	for (const g of pluginGroups) {
		assert.ok((completion.KEYWORDS[g] || []).length >= 3, `${g} 插件模板太少`);
	}
	const latexLabels = completion.KEYWORDS.latex.map((x) => x.label);
	for (const label of ["frac", "sum", "matrix", "maxwell", "schrodinger", "kvl"]) {
		assert.ok(latexLabels.includes(label), `latex 缺 ${label}`);
	}
	const obsidianLabels = completion.KEYWORDS.obsidian.map((x) => x.label);
	for (const label of ["wikilink", "embed", "iframe", "youtube", "tweet", "callout", "frontmatter", "highlight", "blockid"]) {
		assert.ok(obsidianLabels.includes(label), `obsidian 缺 ${label}`);
	}
	// 旧的带内联样式的 iframe 模板已替换为 Obsidian 自带语法
	const iframeTpl = completion.KEYWORDS.obsidian.find((x) => x.label === "iframe");
	assert.equal(completion.fillTemplate(iframeTpl.body).text, "<iframe src=\"https://example.com\"></iframe>");
	assert.ok(!(completion.KEYWORDS.html || []).some((x) => x.label === "bilibili"), "HTML 组不应再有旧 B 站 iframe 模板");
	const spiceLabels = completion.KEYWORDS.spice.map((x) => x.label);
	for (const label of ["tran", "ac", "subckt", "meas", "divider"]) {
		assert.ok(spiceLabels.includes(label), `spice 缺 ${label}`);
	}
});

await test("模板库：语言别名归一化（{.js} / video / C++ / Python3）", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	assert.equal(completion.normalizeLang("{.js}"), "js");
	assert.equal(completion.normalizeLang("JavaScript"), "javascript");
	assert.equal(completion.normalizeLang("video"), "video");
	assert.equal(completion.normalizeLang("dataviewjs"), "dataviewjs");
	assert.equal(completion.normalizeLang("ad-warning"), "admonition");
	assert.equal(completion.normalizeLang("chart"), "chart");
	assert.ok(completion.keywordsFor("templater").some((x) => x.label === "tp.date.now"));
	assert.ok(completion.keywordsFor("ad-warning").some((x) => x.label === "note"));
	assert.ok(completion.keywordsFor("{.js}").length > 10);
	assert.ok(completion.keywordsFor("video").length > 5, "video 应回落到 HTML 嵌入模板");
	assert.ok(completion.keywordsFor("ltspice").length > 5);
	assert.ok(completion.keywordsFor("c++").length > 5);
	assert.ok(completion.keywordsFor("python3").length > 5);
});

await test("模板库：$$ 公式块内输入的 f/ma 能拿到公式模板", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const editor = fakeEditor(["$$", "  fr", "$$"], 1);
	const cands = completion.getCandidates({
		editor,
		cursor: { line: 1, ch: 4 },
		lang: "latex",
		snippets: [],
		settings: { completionMinPrefix: 2, completionFromDocument: false },
	});
	assert.ok(cands.some((c) => c.label === "frac"), "公式块里没有 frac");
	const body = cands.find((c) => c.label === "frac").body;
	assert.equal(completion.fillTemplate(body).text, "\\frac{a}{b}");
});

await test("模板库：命令注册与浏览器可用", async () => {
	const mod = await buildPlugin("code-assist-tpl", "code-assist");
	const plugin = new mod(app, { id: "ob-code-assist" });
	await plugin.onload();
	const ids = plugin.commands.map((c) => c.id);
	assert.ok(ids.includes("browse-templates"), "缺少模板库命令");
	assert.equal(plugin.settings.completionMath, true);
});

/* ---------------------------- 1.4.0：Obsidian 语法 / 插件语法 / 网页嵌入 ---------------------------- */

await test("模板库：分组按类别整理，Obsidian 语法与插件语法独立成组", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	assert.ok(completion.TEMPLATE_COUNT >= 750, `模板总数偏少：${completion.TEMPLATE_COUNT}`);
	assert.ok(completion.OBSIDIAN_TEMPLATES.length >= 150, `Obsidian 模板偏少：${completion.OBSIDIAN_TEMPLATES.length}`);
	const ids = completion.TEMPLATE_GROUPS.map((g) => g.id);
	for (const id of ["obsidian", "dataview", "templater", "tasks", "kanban", "admonition", "excalidraw", "metabind", "buttons", "charts", "canvas"]) {
		assert.ok(ids.includes(id), `缺少分组 ${id}`);
	}
	assert.equal(completion.TEMPLATE_GROUPS.find((g) => g.id === "obsidian").category, "Obsidian");
	assert.equal(completion.TEMPLATE_GROUPS.find((g) => g.id === "dataview").category, "Obsidian 插件");
	assert.equal(completion.TEMPLATE_GROUPS.find((g) => g.id === "html").category, "Web / 可视化");
	assert.ok(completion.CATEGORY_ORDER[0] === "Obsidian");
	assert.ok(completion.OBSIDIAN_TEMPLATES.every((it) => it.group && it.category));
});

await test("Obsidian 原生语法模板：双链 / 嵌入 / Callout / 属性 / 网页嵌入", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const list = completion.KEYWORDS.obsidian;
	const by = (label) => list.find((x) => x.label === label);
	for (const label of ["wikilink", "wikilinkalias", "linkheading", "linkblock", "embed", "embedhead", "embedblock", "embedimg", "embedpdf", "embedcanvas", "embedbase", "blockid", "iframesize", "youtube", "tweet", "callout", "calloutfold", "frontmatter", "highlight", "comment", "footnote", "tplvar"]) {
		assert.ok(by(label), `obsidian 缺 ${label}`);
	}
	assert.equal(completion.fillTemplate(by("wikilink").body).text, "[[笔记名]]");
	assert.equal(completion.fillTemplate(by("embed").body).text, "![[笔记名]]");
	assert.equal(completion.fillTemplate(by("embedpdf").body).text, "![[文档.pdf#page=1]]");
	assert.equal(completion.fillTemplate(by("youtube").body).text, "![](https://www.youtube.com/watch?v=VIDEO_ID)");
	assert.equal(completion.fillTemplate(by("tweet").body).text, "![](https://x.com/user/status/STATUS_ID)");
	assert.equal(completion.fillTemplate(by("blockid").body).text, " ^blockid");
});

await test("Obsidian 插件语法模板：Dataview / Templater / Tasks / Charts / Meta Bind 等", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const has = (lang, label) => (completion.KEYWORDS[lang] || []).some((x) => x.label === label);
	assert.ok(has("dataview", "table") && has("dataview", "dataviewjs") && has("dataview", "inline"));
	assert.ok(has("templater", "tp.date.now") && has("templater", "tp.file.title") && has("templater", "tp.system.prompt"));
	assert.ok(has("tasks", "due") && has("tasks", "query") && has("tasks", "recur"));
	assert.ok(has("kanban", "board") && has("kanban", "column"));
	assert.ok(has("admonition", "note") && has("admonition", "collapse"));
	assert.ok(has("excalidraw", "embed") && has("excalidraw", "embed-group"));
	assert.ok(has("metabind", "input-text") && has("metabind", "button-block") && has("metabind", "view"));
	assert.ok(has("buttons", "template") && has("buttons", "command"));
	assert.ok(has("charts", "bar") && has("charts", "line") && has("charts", "pie"));
	assert.ok(has("canvas", "canvas") && has("canvas", "edge"));
	const dv = completion.KEYWORDS.dataview.find((x) => x.label === "table");
	const filled = completion.fillTemplate(dv.body).text;
	assert.match(filled, /^TABLE /);
	assert.match(filled, /FROM "文件夹"/);
});

await test("正文触发识别：> [! Callout、<% Templater、@@ Obsidian 语法", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const t1 = completion.findNoteTrigger("> [!wa");
	assert.deepEqual(t1, { startCh: 4, query: "wa", mode: "callout" });
	const t2 = completion.findNoteTrigger("  > [!note] 标题");
	assert.equal(t2, null, "已经写完 ] 后不应再触发");
	const t3 = completion.findNoteTrigger("<% tp.da");
	assert.equal(t3.mode, "template");
	assert.equal(t3.lang, "templater");
	assert.equal(t3.query, "tp.da");
	assert.equal(t3.startCh, 0);
	assert.equal(completion.findNoteTrigger("<% tp.date.now() %> 正文"), null, "闭合后不应触发");
	const t4 = completion.findNoteTrigger("今天写点 @@嵌入");
	assert.equal(t4.mode, "obsidian");
	assert.equal(t4.query, "嵌入");
	assert.equal(t4.startCh, "今天写点 ".length);

	const callouts = completion.getCalloutCandidates("wa");
	assert.ok(callouts.some((c) => c.label === "warning"));
	assert.ok(completion.getCalloutCandidates("").length >= 10, "空查询应列出全部 Callout 类型");
	const obs = completion.getObsidianCandidates({ query: "嵌入" });
	assert.ok(obs.some((c) => c.label === "embed"));
	assert.ok(obs.some((c) => c.label === "iframe"));
	assert.ok(obs.some((c) => c.kind === "Obsidian"));
	const dv = completion.getObsidianCandidates({ query: "dataview" });
	assert.ok(dv.some((c) => c.label === "table"));
});

await test("代码助手插件：正文里 > [! / <% / @@ 能弹出候选", async () => {
	const plugin = new (await buildPlugin("code-assist-note", "code-assist"))(app, { id: "ob-code-assist" });
	await plugin.onload();
	const comp = plugin.suggests.find((s) => s.constructor.name === "CodeCompletionSuggest");

	const mk = (line, ch) => ({
		lines: [line],
		getLine(i) { return this.lines[i]; },
		getCursor() { return { line: 0, ch }; },
		lineCount() { return 1; },
	});

	// > [!wa
	const e1 = mk("> [!wa", 6);
	const c1 = comp.onTrigger({ line: 0, ch: 6 }, e1, null);
	assert.ok(c1 && c1.mode === "callout", "Callout 未触发");
	assert.equal(c1.start.ch, 4);
	const s1 = comp.getSuggestions(Object.assign({ editor: e1 }, c1));
	assert.ok(s1.some((c) => c.label === "warning"));

	// <% tp.da
	const e2 = mk("<% tp.da", 8);
	const c2 = comp.onTrigger({ line: 0, ch: 8 }, e2, null);
	assert.ok(c2 && c2.mode === "template" && c2.lang === "templater");
	const s2 = comp.getSuggestions(Object.assign({ editor: e2 }, c2));
	assert.ok(s2.some((c) => c.label === "tp.date.now"), "Templater 候选没出来");

	// 正文 @@ 嵌入
	const line3 = "写笔记 @@嵌入";
	const e3 = mk(line3, line3.length);
	const c3 = comp.onTrigger({ line: 0, ch: line3.length }, e3, null);
	assert.ok(c3 && c3.mode === "obsidian", "@@ 未触发");
	const s3 = comp.getSuggestions(Object.assign({ editor: e3 }, c3));
	assert.ok(s3.some((c) => c.label === "embed"));
	assert.ok(s3.some((c) => c.label === "iframe"));

	// 关闭正文补全后不再触发
	plugin.settings.completionObsidian = false;
	assert.equal(comp.onTrigger({ line: 0, ch: line3.length }, e3, null), null);
	plugin.settings.completionObsidian = true;

	// 普通正文不打扰
	const e4 = mk("普通正文 fo", 7);
	assert.equal(comp.onTrigger({ line: 0, ch: 7 }, e4, null), null);
});

await test("网页嵌入语法：普通网页 / YouTube / B 站 / 推文", async () => {
	const webembed = await import("../plugins/code-assist/src/webembed.js");
	assert.equal(webembed.extractUrl("看这个 https://example.com/a?x=1。"), "https://example.com/a?x=1");
	assert.equal(webembed.extractUrl("example.com/page"), "https://example.com/page");
	assert.equal(webembed.extractUrl("不是网址"), "");

	assert.equal(webembed.buildWebEmbed("https://example.com/p").syntax, '<iframe src="https://example.com/p"></iframe>');
	const yt = webembed.buildWebEmbed("https://youtu.be/dQw4w9WgXcQ");
	assert.equal(yt.kind, "youtube");
	assert.equal(yt.syntax, "![](https://www.youtube.com/watch?v=dQw4w9WgXcQ)");
	const yt2 = webembed.buildWebEmbed("https://www.youtube.com/shorts/abc123XYZ");
	assert.equal(yt2.kind, "youtube");
	const bb = webembed.buildWebEmbed("https://www.bilibili.com/video/BV1xx411c7mD?p=2");
	assert.equal(bb.kind, "bilibili");
	assert.equal(bb.syntax, '<iframe src="https://player.bilibili.com/player.html?bvid=BV1xx411c7mD&page=2" width="100%" height="480"></iframe>');
	const tw = webembed.buildWebEmbed("https://x.com/user/status/12345");
	assert.equal(tw.kind, "tweet");
	assert.equal(tw.syntax, "![](https://x.com/user/status/12345)");
	assert.equal(webembed.buildWebEmbed("not a url"), null);
});

await test("代码助手插件：embed-web 插入当前笔记 / 无笔记时新建", async () => {
	const app6 = mock.__createApp();
	const plugin = new (await buildPlugin("code-assist-embed", "code-assist"))(app6, { id: "ob-code-assist" });
	await plugin.onload();
	plugin.settings.webEmbedDir = "网页嵌入";

	const editor = {
		text: "",
		getCursor() { return { line: 0, ch: 0 }; },
		getLine() { return ""; },
		getSelection() { return ""; },
		replaceRange(t) { this.text = t; },
		replaceSelection(t) { this.text = t; },
	};
	app6.workspace.activeEditor = { editor };
	const res = await plugin.insertWebEmbed("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
	assert.equal(res.kind, "youtube");
	assert.equal(editor.text.trim(), "![](https://www.youtube.com/watch?v=dQw4w9WgXcQ)");

	editor.text = "";
	await plugin.insertWebEmbed("https://example.com/doc");
	assert.equal(editor.text.trim(), '<iframe src="https://example.com/doc"></iframe>');

	// 没有活动笔记 → 在「网页嵌入」目录新建
	delete app6.workspace.activeEditor;
	await plugin.insertWebEmbed("https://example.com/new");
	const created = [...app6.vault.__files.keys()].filter((k) => k.startsWith("网页嵌入/"));
	assert.equal(created.length, 1, "应新建一篇网页嵌入笔记");
	assert.match(app6.vault.__files.get(created[0]), /<iframe src="https:\/\/example\.com\/new"><\/iframe>/);
	assert.equal(plugin.settings.completionObsidian, true);
});

/* ---------------------------- 1.5.0：/ 呼出代码块 ---------------------------- */

await test("1.5.0 斜杠代码块：识别 / 触发、按语言与关键词筛选", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	assert.deepEqual(completion.findSlashTrigger("/"), { startCh: 0, query: "" });
	const mid = "先写一行 /python";
	assert.deepEqual(completion.findSlashTrigger(mid), { startCh: mid.indexOf("/"), query: "python" });
	assert.equal(completion.findSlashTrigger("https://example.com/a"), null, "网址里的 / 不应触发");
	assert.equal(completion.findSlashTrigger("src/main.js"), null, "路径里的 / 不应触发");
	assert.equal(completion.findSlashTrigger("/usr/bin"), null, "第二个 / 后应关闭触发");
	assert.equal(completion.findSlashTrigger("普通正文"), null);

	const empty = completion.getSlashCandidates("");
	assert.ok(empty.length >= 30, `空查询应列出各语言代码块：${empty.length}`);
	const pyEmpty = empty.find((c) => c.label.includes("python"));
	assert.ok(pyEmpty && pyEmpty.body === "```python\n$0\n```\n", "缺少 python 空白代码块");
	assert.ok(empty.some((c) => c.label.includes("c")), "缺少 C 代码块");
	assert.ok(empty.some((c) => c.label.includes("text")), "缺少纯文本代码块");

	const py = completion.getSlashCandidates("python");
	assert.ok(py.length > 5, "python 候选太少");
	assert.ok(py[0].label.includes("python"), "命中语言时第一项应是该语言的空白代码块");
	const pyFor = py.find((c) => c.label === "for");
	assert.ok(pyFor, "python 候选里没有 for");
	assert.ok(pyFor.body.startsWith("```python\nfor "), "for 应包在 python 围栏里");
	assert.equal(completion.fillTemplate(pyFor.body).text.startsWith("```python\nfor item in items:\n"), true);

	const zh = completion.getSlashCandidates("排序");
	assert.ok(zh.length >= 1, "中文关键词搜不到代码块");
	assert.ok(zh.every((c) => c.body.startsWith("```")), "候选应该都是带围栏的代码块");
	const jsFor = completion.getSlashCandidates("js");
	assert.ok(jsFor.some((c) => c.label === "for"), "js 候选里没有 for");
	assert.equal(completion.getSlashCandidates("zzz不存在的语言").length, 0);
});

await test("1.5.0 代码助手：仅 .md 正文的 / 触发，插入带围栏代码块", async () => {
	const appX = mock.__createApp();
	const plugin = new (await buildPlugin("code-assist-slash", "code-assist"))(appX, { id: "ob-code-assist" });
	await plugin.onload();
	const comp = plugin.suggests.find((s) => s.constructor.name === "CodeCompletionSuggest");
	const mk = (line, ch) => ({
		lines: [line],
		getLine(i) {
			return this.lines[i];
		},
		getCursor() {
			return { line: 0, ch };
		},
		lineCount() {
			return 1;
		},
	});

	// 非 .md 文件不触发
	appX.workspace.__activeFile = new mock.TFile("画布/白板.canvas");
	assert.equal(comp.onTrigger({ line: 0, ch: 1 }, mk("/", 1), null), null, "canvas 里不应触发 /");

	// .md 文件里 / 触发
	appX.workspace.__activeFile = new mock.TFile("笔记/测试.md");
	const e1 = mk("/python", 7);
	const c1 = comp.onTrigger({ line: 0, ch: 7 }, e1, null);
	assert.ok(c1 && c1.mode === "slash", "/ 未触发");
	assert.equal(c1.start.ch, 0);
	assert.equal(c1.query, "python");
	const s1 = comp.getSuggestions(Object.assign({ editor: e1 }, c1));
	assert.ok(s1.some((c) => c.label === "for"), "斜杠候选里没有 python for");

	// 行中 / 也能用
	const line2 = "记录 /排序";
	const e2 = mk(line2, line2.length);
	const c2 = comp.onTrigger({ line: 0, ch: line2.length }, e2, null);
	assert.ok(c2 && c2.mode === "slash");
	assert.equal(c2.start.ch, line2.indexOf("/"));
	assert.equal(c2.query, "排序");

	// 普通路径不打扰
	const e3 = mk("https://example.com", 19);
	assert.equal(comp.onTrigger({ line: 0, ch: 19 }, e3, null), null);

	// 关闭开关后不再触发
	plugin.settings.completionSlash = false;
	assert.equal(comp.onTrigger({ line: 0, ch: 7 }, e1, null), null);
	plugin.settings.completionSlash = true;

	// 选中后插入：替换 /python 为带围栏的 python 代码块
	const completion = await import("../plugins/code-assist/src/completion.js");
	const cand = s1.find((c) => c.label === "for");
	const plan = completion.planInsert(e1, c1.start, cand);
	assert.ok(plan.text.startsWith("```python\nfor item in items:\n"), "插入内容应是 python 围栏代码块");
	assert.ok(plan.text.endsWith("\n```\n"), "代码块应正确闭合");
	assert.equal(plan.text.includes("/python"), false, "触发用的 /python 应被替换掉");
});

/* ---------------------------- 1.6.0：插件代码块 + 外部模板包 ---------------------------- */

const SAMPLE_PACK = {
	schema: "ob-code-assist-pack@1",
	id: "my-plugin",
	name: "My Plugin 语法包",
	version: "1.0.0",
	minAppVersion: "1.4.0",
	groups: [
		{
			id: "mywidget",
			name: "My Plugin 代码块",
			category: "Obsidian 插件",
			type: "codeblock",
			fence: "mywidget",
			aliases: ["my-widget", "mw"],
			items: [
				{
					label: "card",
					detail: "卡片代码块",
					body: "title: ${1:卡片标题}\nitems:\n  - ${2:第一项}\n  - $0",
				},
				{
					label: "table",
					detail: "两列表格",
					body: "| ${1:列 A} | ${2:列 B} |\n| --- | --- |\n| $0 |  |",
				},
			],
		},
		{
			id: "myplugin-inline",
			name: "My Plugin 行内语法",
			category: "Obsidian 插件",
			type: "markdown",
			aliases: ["myplugin", "mp"],
			items: [
				{
					label: "myblock",
					detail: "行内提示块",
					body: "> [!myblock] ${1:标题}\n> $0",
				},
			],
		},
	],
};

await test("1.6.0 内置插件代码块：/dataview、/dataviewjs、/tasks、/admonition、/chart", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");

	const dv = completion.getSlashCandidates("dataview");
	assert.equal(dv[0].label, "空代码块 · dataview", "/dataview 第一项应是 dataview 空代码块");
	assert.ok(dv.some((c) => c.label === "空代码块 · dataviewjs"), "应同时列出 dataviewjs 空代码块");
	const dvFor = completion.getSlashCandidates("数据表"); // 通过说明匹配
	assert.ok(Array.isArray(dvFor));
	const dvTable = completion.getSlashCandidates("table").find((c) => c.body.startsWith("```dataview\nTABLE "));
	assert.ok(dvTable, "/table 应能找到 dataview 表格代码块");

	const dvjs = completion.getSlashCandidates("dataviewjs");
	assert.equal(dvjs[0].label, "空代码块 · dataviewjs");
	const dvjsTable = dvjs.find((c) => c.label === "table");
	assert.ok(dvjsTable && dvjsTable.body.startsWith("```dataviewjs\ndv.table("), "dataviewjs 表格应包在 dataviewjs 围栏里");

	const tasks = completion.getSlashCandidates("tasks");
	assert.equal(tasks[0].label, "空代码块 · tasks");
	const tasksDone = tasks.find((c) => c.label === "done");
	assert.ok(tasksDone && tasksDone.body.startsWith("```tasks\ndone\n"), "tasks 查询应包在 tasks 围栏里");

	const admon = completion.getSlashCandidates("admonition");
	assert.equal(admon[0].label, "空代码块 · ad-note");
	const admonNote = admon.find((c) => c.label === "note");
	assert.ok(admonNote && admonNote.body.startsWith("```ad-note\ntitle: "), "admonition 应包在 ad-note 围栏里");

	const charts = completion.getSlashCandidates("chart");
	assert.equal(charts[0].label, "空代码块 · chart");
	const bar = charts.find((c) => c.label === "bar");
	assert.ok(bar && bar.body.startsWith("```chart\ntype: bar\n"), "charts 应包在 chart 围栏里");

	// @@ 搜到 codeblock 分组时，插入的正文必须自带围栏
	const noteTask = completion.getObsidianCandidates({ query: "not-done" }).find((c) => c.label === "not-done");
	assert.ok(noteTask && noteTask.body.startsWith("```tasks\nnot done\n"), "@@ 插入插件代码块应带围栏");
	assert.equal(completion.fillTemplate(noteTask.body).text.startsWith("```tasks\nnot done\n"), true);
});

await test("1.6.0 模板包校验：schema / id / fence / items / category / 长度限制", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const ok = completion.validateTemplatePack(SAMPLE_PACK);
	assert.equal(ok.ok, true, JSON.stringify(ok.errors));
	assert.equal(ok.pack.schema, "ob-code-assist-pack@1");
	assert.equal(ok.pack.groups.length, 2);

	// 仓库里的示例模板包必须始终通过校验
	const examplePack = JSON.parse(await readFile(path.join(ROOT, "examples/plugin-pack.example.json"), "utf8"));
	const exampleRes = completion.validateTemplatePack(examplePack);
	assert.equal(exampleRes.ok, true, `示例模板包校验失败：${exampleRes.errors.join("；")}`);
	assert.equal(examplePack.id, "my-plugin");

	assert.equal(completion.validateTemplatePack(null).ok, false);
	assert.equal(completion.validateTemplatePack([]).ok, false);
	assert.equal(completion.validateTemplatePack(Object.assign({}, SAMPLE_PACK, { schema: "other@1" })).ok, false);
	assert.equal(completion.validateTemplatePack(Object.assign({}, SAMPLE_PACK, { id: "My Plug!" })).ok, false);
	assert.equal(completion.validateTemplatePack(Object.assign({}, SAMPLE_PACK, { groups: [] })).ok, false);

	const noFence = JSON.parse(JSON.stringify(SAMPLE_PACK));
	noFence.groups[0].fence = "";
	assert.equal(completion.validateTemplatePack(noFence).ok, false, "codeblock 分组必须有 fence");

	const badFence = JSON.parse(JSON.stringify(SAMPLE_PACK));
	badFence.groups[0].fence = "bad fence!";
	assert.equal(completion.validateTemplatePack(badFence).ok, false, "fence 含空格/符号应拒绝");

	const dupGroup = JSON.parse(JSON.stringify(SAMPLE_PACK));
	dupGroup.groups.push(JSON.parse(JSON.stringify(dupGroup.groups[0])));
	assert.equal(completion.validateTemplatePack(dupGroup).ok, false, "组 id 重复应拒绝");

	const badCat = JSON.parse(JSON.stringify(SAMPLE_PACK));
	badCat.groups[0].category = "未知分类";
	assert.equal(completion.validateTemplatePack(badCat).ok, false, "未知分类应拒绝");

	const emptyItem = JSON.parse(JSON.stringify(SAMPLE_PACK));
	emptyItem.groups[0].items[0].label = "";
	assert.equal(completion.validateTemplatePack(emptyItem).ok, false, "空 label 应拒绝");

	const longBody = JSON.parse(JSON.stringify(SAMPLE_PACK));
	longBody.groups[0].items[0].body = "x".repeat(20001);
	assert.equal(completion.validateTemplatePack(longBody).ok, false, "body 超过 20000 字符应拒绝");

	const tooMany = JSON.parse(JSON.stringify(SAMPLE_PACK));
	tooMany.groups[0].items = Array.from({ length: 201 }, (_, i) => ({ label: "x" + i, body: "x" }));
	assert.equal(completion.validateTemplatePack(tooMany).ok, false, "模板超过 200 个应拒绝");
});

await test("1.6.0 模板包注册：/、@@、代码围栏内补全、模板浏览器都能命中", async () => {
	const completion = await import("../plugins/code-assist/src/completion.js");
	const baseCount = completion.TEMPLATE_COUNT;
	const baseGroups = completion.TEMPLATE_GROUPS.length;
	const baseObsidian = completion.OBSIDIAN_TEMPLATES.length;
	try {
		const reg = completion.registerTemplatePack(SAMPLE_PACK);
		assert.equal(reg.ok, true, JSON.stringify(reg.errors));
		assert.equal(completion.TEMPLATE_COUNT, baseCount + 3, "模板总数应 +3");
		assert.equal(completion.TEMPLATE_GROUPS.length, baseGroups + 2, "分组数应 +2");
		assert.equal(completion.OBSIDIAN_TEMPLATES.length, baseObsidian + 3, "两个组都是 Obsidian 插件，应进入 @@ 数据源");

		// / 列表：空查询、语言、别名、中文说明都能筛到
		const empty = completion.getSlashCandidates("");
		assert.ok(empty.some((c) => c.label === "空代码块 · mywidget"), "/ 空列表应有 mywidget");
		const byLang = completion.getSlashCandidates("mywidget");
		assert.equal(byLang[0].label, "空代码块 · mywidget");
		assert.ok(byLang.some((c) => c.label === "card"), "/mywidget 应列出 card 模板");
		assert.ok(completion.getSlashCandidates("my-widget").some((c) => c.label === "空代码块 · mywidget"), "别名应命中");
		assert.ok(completion.getSlashCandidates("卡片").some((c) => c.label === "card"), "中文说明应能筛到");
		const card = byLang.find((c) => c.label === "card");
		assert.equal(card.body, "```mywidget\ntitle: ${1:卡片标题}\nitems:\n  - ${2:第一项}\n  - $0\n```\n");
		assert.equal(completion.fillTemplate(card.body).text, "```mywidget\ntitle: 卡片标题\nitems:\n  - 第一项\n  - \n```\n");

		// 代码围栏内补全：fence / aliases 写进了 KEYWORDS，返回不带围栏的正文
		assert.equal(completion.normalizeLang("mywidget"), "mywidget");
		assert.ok((completion.KEYWORDS.mywidget || []).some((it) => it.label === "card"));
		assert.ok(completion.keywordsFor("mw").some((it) => it.label === "table"));
		const editor = fakeEditor(["```mywidget", "  ca", "```"], 1);
		const cands = completion.getCandidates({
			editor,
			cursor: { line: 1, ch: 4 },
			lang: "mywidget",
			snippets: [],
			settings: { completionMinPrefix: 2, completionFromDocument: false },
		});
		const ca = cands.find((c) => c.label === "card");
		assert.ok(ca, "代码围栏内输入 ca 应补全 card");
		assert.equal(ca.body.includes("```"), false, "围栏内补全不应嵌套围栏");

		// @@ 正文：代码块组插入带围栏的 noteBody，markdown 组插入正文
		const obsCard = completion.getObsidianCandidates({ query: "mywidget" }).find((c) => c.label === "card");
		assert.ok(obsCard && obsCard.body.startsWith("```mywidget\n"), "@@ 命中代码块组时应带围栏");
		assert.equal(obsCard.kind, "插件");
		const obsInline = completion.getObsidianCandidates({ query: "myblock" }).find((c) => c.label === "myblock");
		assert.ok(obsInline && obsInline.body.startsWith("> [!myblock] "), "@@ 应能搜到 markdown 组");
		assert.ok(obsInline.detail.includes("My Plugin 行内语法"));
		assert.ok(completion.getObsidianCandidates({ query: "mp" }).some((c) => c.label === "myblock"), "组别名应可搜");

		// 模板浏览器数据源 ALL_TEMPLATES 包含新条目，且带 group/category
		const allCard = completion.ALL_TEMPLATES.find((it) => it.groupId === "mywidget" && it.label === "card");
		assert.ok(allCard && allCard.category === "Obsidian 插件" && allCard.noteBody);
		assert.equal(completion.templateMatchesQuery(allCard, "mywidget"), true, "模板浏览器应能按围栏 / 分组别名 mywidget 搜到");
		assert.equal(completion.templateMatchesQuery(allCard, "mw"), true, "模板浏览器应能按别名 mw 搜到");
		assert.equal(completion.templateMatchesQuery(allCard, "my-plugin"), true, "模板浏览器应能按模板包 id 搜到");
		assert.equal(completion.templateMatchesQuery(allCard, "卡片"), true, "模板浏览器应能按中文说明搜到");
		assert.equal(completion.templateMatchesQuery(allCard, "no-such-xyz"), false);

		// 重复 pack id / 分组 id 冲突应拒绝
		const dupPack = completion.registerTemplatePack(SAMPLE_PACK);
		assert.equal(dupPack.ok, false);
		assert.ok(dupPack.errors.join(" ").includes("my-plugin"));
		const conflict = JSON.parse(JSON.stringify(SAMPLE_PACK));
		conflict.id = "my-plugin-2";
		const conflictRes = completion.registerTemplatePack(conflict);
		assert.equal(conflictRes.ok, false);
		assert.ok(conflictRes.errors.join(" ").includes("mywidget"));
		assert.equal(completion.TEMPLATE_COUNT, baseCount + 3, "失败的注册不应改变模板数量");
	} finally {
		completion.clearCustomGroups();
	}
	assert.equal(completion.TEMPLATE_COUNT, baseCount, "清理后应恢复模板总数");
	assert.equal(completion.TEMPLATE_GROUPS.length, baseGroups, "清理后应恢复分组数");
	assert.equal(completion.OBSIDIAN_TEMPLATES.length, baseObsidian, "清理后应恢复 Obsidian 模板数");
	assert.equal(completion.getSlashCandidates("mywidget").length, 0, "清理后 /mywidget 不应再出现");
	assert.equal(completion.KEYWORDS.mywidget, undefined, "清理后自定义别名应移除");
});

await test("1.6.0 代码助手插件：模板包导入 / 停用 / 启用 / 删除 / 重载持久化", async () => {
	const appP = mock.__createApp();
	const mod = await buildPlugin("code-assist-packs", "code-assist");
	const plugin = new mod(appP, { id: "ob-code-assist" });
	plugin.__data = { templatePacks: [] };
	const slashLabels = (p, q) => {
		const comp = p.suggests.find((s) => s.constructor.name === "CodeCompletionSuggest");
		return comp.getSuggestions({ mode: "slash", query: q });
	};
	try {
		await plugin.onload();
		assert.equal(slashLabels(plugin, "mywidget").length, 0);

		const res = await plugin.importTemplatePack(SAMPLE_PACK);
		assert.equal(res.ok, true, JSON.stringify(res.errors));
		assert.equal(plugin.settings.templatePacks.length, 1);
		assert.equal(plugin.settings.templatePacks[0].enabled, true);
		assert.equal(plugin.__data.templatePacks.length, 1, "导入后应保存到 data.json（saveData）");
		assert.ok(slashLabels(plugin, "mywidget").some((c) => c.label === "card"), "导入后 /mywidget 应能命中 card");

		const comp = plugin.suggests.find((s) => s.constructor.name === "CodeCompletionSuggest");
		const obs = comp.getSuggestions({ mode: "obsidian", query: "myblock" });
		assert.ok(obs.some((c) => c.label === "myblock" && c.body.startsWith("> [!myblock]")), "导入后 @@ 应能命中 markdown 语法");

		const dup = await plugin.importTemplatePack(SAMPLE_PACK);
		assert.equal(dup.ok, false, "同 id 模板包重复导入应失败");
		assert.equal(plugin.settings.templatePacks.length, 1);

		const invalid = await plugin.importTemplatePack({ schema: "bad" });
		assert.equal(invalid.ok, false);
		assert.equal(plugin.settings.templatePacks.length, 1);

		await plugin.setTemplatePackEnabled("my-plugin", false);
		assert.equal(plugin.settings.templatePacks[0].enabled, false);
		assert.equal(slashLabels(plugin, "mywidget").length, 0, "停用后 /mywidget 应消失");

		await plugin.setTemplatePackEnabled("my-plugin", true);
		assert.ok(slashLabels(plugin, "mywidget").some((c) => c.label === "card"), "重新启用后 /mywidget 应恢复");

		// 模拟重载：新插件实例读取上次保存的 data
		const saved = JSON.parse(JSON.stringify(plugin.__data));
		const plugin2 = new mod(appP, { id: "ob-code-assist" });
		plugin2.__data = saved;
		await plugin2.onload();
		assert.ok(slashLabels(plugin2, "mywidget").some((c) => c.label === "card"), "重载后应从设置恢复模板包");

		await plugin2.removeTemplatePack("my-plugin");
		assert.equal(plugin2.settings.templatePacks.length, 0);
		assert.equal(slashLabels(plugin2, "mywidget").length, 0, "删除后 /mywidget 应消失");

		// 冲突分组导入应回滚，不破坏已有模板包
		const ok3 = await plugin2.importTemplatePack(SAMPLE_PACK);
		assert.equal(ok3.ok, true);
		const conflict = JSON.parse(JSON.stringify(SAMPLE_PACK));
		conflict.id = "my-plugin-2";
		const bad = await plugin2.importTemplatePack(conflict);
		assert.equal(bad.ok, false);
		assert.equal(plugin2.settings.templatePacks.length, 1);
		assert.ok(slashLabels(plugin2, "mywidget").some((c) => c.label === "card"), "冲突回滚后原模板包仍可用");
	} finally {
		const completion = await import("../plugins/code-assist/src/completion.js");
		completion.clearCustomGroups();
	}
});

await test("1.6.0 真实 EditorSuggest：context 只保留 start/end/query 时 / @@ Callout Templater 仍生效", async () => {
	const appR = mock.__createApp();
	const plugin = new (await buildPlugin("code-assist-realctx", "code-assist"))(appR, { id: "ob-code-assist" });
	appR.workspace.__activeFile = new mock.TFile("笔记/真实上下文测试.md");
	await plugin.onload();
	const comp = plugin.suggests.find((s) => s.constructor.name === "CodeCompletionSuggest");
	const snippetSuggest = plugin.suggests.find((s) => s.constructor.name === "SnippetSuggest");
	const mk = (line, ch) => ({
		lines: [line],
		getLine(i) { return this.lines[i]; },
		getCursor() { return { line: 0, ch }; },
		lineCount() { return 1; },
	});
	// 模拟 Obsidian 真实行为：自定义 mode/lang/inCode 字段不会传进 context
	const stripped = (c, editor) => ({ editor, start: c.start, end: c.end, query: c.query });

	// /dataview
	const e1 = mk("/dataview", 9);
	const c1 = comp.onTrigger({ line: 0, ch: 9 }, e1, null);
	assert.ok(c1 && c1.mode === "slash");
	const s1 = comp.getSuggestions(stripped(c1, e1));
	assert.ok(s1.some((c) => c.label === "空代码块 · dataview"), "真实上下文中 / 应进入斜杠代码块列表，而不是片段库");
	assert.ok(s1.some((c) => c.label === "空代码块 · dataviewjs"), "/dataview 应列出 dataviewjs 空代码块");

	// /mywidget（导入模板包后）
	plugin.__data = { templatePacks: [] };
	await plugin.importTemplatePack(SAMPLE_PACK);
	const e2 = mk("/mywidget", 9);
	const c2 = comp.onTrigger({ line: 0, ch: 9 }, e2, null);
	const s2 = comp.getSuggestions(stripped(c2, e2));
	assert.ok(s2.some((c) => c.label === "card"), "真实上下文中 /mywidget 应命中模板包 card");

	// Callout / Templater / @@
	const e3 = mk("> [!wa", 6);
	const s3 = comp.getSuggestions(stripped(comp.onTrigger({ line: 0, ch: 6 }, e3, null), e3));
	assert.ok(s3.some((c) => c.label === "warning"), "真实上下文中 Callout 应弹出 warning");
	const e4 = mk("<% tp.da", 8);
	const s4 = comp.getSuggestions(stripped(comp.onTrigger({ line: 0, ch: 8 }, e4, null), e4));
	assert.ok(s4.some((c) => c.label === "tp.date.now"), "真实上下文中 Templater 应弹出 tp.date.now");
	const line5 = "写笔记 @@嵌入";
	const e5 = mk(line5, line5.length);
	const s5 = comp.getSuggestions(stripped(comp.onTrigger({ line: 0, ch: line5.length }, e5, null), e5));
	assert.ok(s5.some((c) => c.label === "embed"), "真实上下文中 @@ 应弹出 embed");

	// 片段补全在代码块内：inCode 字段被剥离后也不能再包一层围栏
	const lines = ["```js", ";;x", "```"];
	let replaced = null;
	const ed = {
		lines,
		getLine(i) { return lines[i]; },
		getCursor() { return { line: 1, ch: 3 }; },
		lineCount() { return lines.length; },
		replaceRange(text) { replaced = text; },
	};
	const sc = snippetSuggest.onTrigger({ line: 1, ch: 3 }, ed, null);
	snippetSuggest.context = stripped(sc, ed);
	snippetSuggest.selectSuggestion({ name: "x", lang: "js", code: "const a = 1;\n" });
	assert.equal(replaced, "const a = 1;", "代码块内片段不应再被围栏包住");

	const completion = await import("../plugins/code-assist/src/completion.js");
	completion.clearCustomGroups();
});

/* ---------------------------- 汇总 ---------------------------- */

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} 通过`);
if (failed.length) {
	for (const f of failed) console.error(`\n[${f.name}]\n`, f.error);
	process.exit(1);
}
