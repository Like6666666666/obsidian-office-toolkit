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

const md = await import("../plugins/web-clipper/src/markdown.js");
const extract = await import("../plugins/web-clipper/src/extract.js");
const fetchMod = await import("../plugins/web-clipper/src/fetch.js");

await test("HTML→Markdown：标题/加粗/链接/列表/表格/代码块/引用", () => {
	const html = `
		<h2>小标题</h2>
		<p>一段 <strong>重点</strong> 和 <a href="/rel">链接</a>，还有 <code>inline()</code>。</p>
		<ul><li>第一项</li><li>第二项<ul><li>嵌套项</li></ul></li></ul>
		<table><tr><th>列A</th><th>列B</th></tr><tr><td>1</td><td>2</td></tr></table>
		<pre><code class="language-js">const a = 1;
const b = 2;</code></pre>
		<blockquote>一句引用</blockquote>`;
	const { document } = new JSDOM(`<div id="r">${html}</div>`, { url: "https://example.com" }).window;
	const { markdown } = md.nodeToMarkdown(document.querySelector("#r"), "https://example.com/post");
	assert.match(markdown, /## 小标题/);
	assert.match(markdown, /\*\*重点\*\*/);
	assert.match(markdown, /\[链接\]\(https:\/\/example\.com\/rel\)/);
	assert.match(markdown, /- 第一项/);
	assert.match(markdown, /  - 嵌套项/);
	assert.match(markdown, /\| 列A \| 列B \|/);
	assert.match(markdown, /```js/);
	assert.match(markdown, /> 一句引用/);
});

await test("HTML→Markdown：懒加载图片取 data-src", () => {
	const html = `<div><img data-src="https://cdn.example.com/a.png" src="data:image/gif;base64,R0lGOD"></div>`;
	const { document } = new JSDOM(html, { url: "https://example.com" }).window;
	const r = md.nodeToMarkdown(document.querySelector("div"), "https://example.com");
	assert.match(r.markdown, /!\[\]\(https:\/\/cdn\.example\.com\/a\.png\)/);
	assert.equal(r.images.length, 1);
});

await test("cleanupMarkdown：压缩连续空行", () => {
	const out = md.cleanupMarkdown("a\n\n\n\nb\n\n");
	assert.equal(out, "a\n\nb");
});

/* ---------------------------- 真实页面解析 ---------------------------- */

const csdnHtml = await readFile(path.join(ROOT, "tests/fixtures-csdn.html"), "utf8");

await test("解析真实 CSDN 页面：标题/作者/时间/正文长度", () => {
	const a = extract.extractFromHtml(csdnHtml, "https://blog.csdn.net/blogdevteam/article/details/126135357");
	assert.equal(a.site, "csdn");
	assert.match(a.title, /CSDN帐号管理规范/);
	assert.match(a.author, /CSDN官方博客/);
	assert.match(a.published, /2022-08-03/);
	assert.ok(a.textLength > 1000, `正文太短：${a.textLength}`);
	assert.ok(!/\n ###/m.test(a.markdown), "出现了行首多余空格");
});

await test("解析知乎专栏（模拟 DOM）", () => {
	const html = `<html><head><meta property="og:title" content="如何做笔记"><meta name="author" content="张三"></head>
	<body><div class="Post-RichTextContainer"><h1>正文标题</h1><p>这是知乎专栏的正文内容，用来验证专用 selector 能命中。</p>
	<p>第二段，包含 <strong>重点</strong>。</p></div></body></html>`;
	const a = extract.extractFromHtml(html, "https://zhuanlan.zhihu.com/p/123456");
	assert.equal(a.site, "zhihu");
	assert.equal(a.title, "如何做笔记");
	assert.equal(a.author, "张三");
	assert.match(a.markdown, /这是知乎专栏的正文内容/);
});

await test("Discourse JSON 转 Markdown（含回复）", () => {
	const api = {
		kind: "discourse",
		data: {
			title: "如何配置 Obsidian 同步",
			post_stream: {
				posts: [
					{
						username: "alice",
						created_at: "2026-01-02T03:04:05Z",
						cooked: "<p>主帖内容，讲同步方案。</p>",
					},
					{
						username: "bob",
						created_at: "2026-01-03T00:00:00Z",
						cooked: "<p>我推荐 Syncthing。</p>",
					},
				],
			},
		},
	};
	const a = extract.extractFromJson(api, "https://forum.example.com/t/topic/123");
	assert.equal(a.title, "如何配置 Obsidian 同步");
	assert.match(a.markdown, /主帖内容/);
	assert.match(a.markdown, /## 回复（1）/);
	assert.match(a.markdown, /bob/);
});

await test("站点识别", () => {
	assert.equal(fetchMod.detectSite("https://zhuanlan.zhihu.com/p/1"), "zhihu");
	assert.equal(fetchMod.detectSite("https://www.v2ex.com/t/1"), "v2ex");
	assert.equal(fetchMod.detectSite("https://mp.weixin.qq.com/s/abc"), "wechat");
	assert.equal(fetchMod.detectSite("https://forum.example.com/t/a/1"), "generic");
	assert.equal(fetchMod.detectSite("https://blog.csdn.net/x/article/details/1"), "csdn");
});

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
	for (const id of ["insert-snippet", "wrap-selection", "copy-current-block", "clean-current-block", "set-block-lang", "new-code-note", "ai-explain", "trigger-completion"]) {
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

await test("固定模板：20 个模板全部能建出来", async () => {
	const app5 = mock.__createApp();
	const plugin = new (await buildPlugin("fixed-templates5", "fixed-templates"))(app5, { id: "ob-fixed-templates" });
	await plugin.onload();
	const { TEMPLATES, BUILTIN_TEMPLATES, TEMPLATE_FILES } = await import("../plugins/fixed-templates/src/templates.js");
	assert.equal(TEMPLATES.length, 20);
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

/* ---------------------------- 插件整体：网页剪藏 ---------------------------- */

await test("网页剪藏插件：单篇剪藏落库 + frontmatter 合法", async () => {
	const mod = await buildPlugin("web-clipper", "web-clipper");
	const plugin = new mod(app, { id: "ob-web-clipper" });
	await plugin.onload();
	plugin.settings.openAfterCreate = false;
	plugin.settings.downloadImages = false;
	plugin.settings.aiSummary = false;

	mock.__mockResponse("https://blog.csdn.net/blogdevteam/article/details/126135357", {
		status: 200,
		text: csdnHtml,
		headers: { "content-type": "text/html; charset=utf-8" },
	});

	const file = await plugin.clipOne("https://blog.csdn.net/blogdevteam/article/details/126135357", { silent: true });
	assert.ok(file, "没有生成笔记");
	const content = app.vault.__files.get(file.path);
	const fm = yaml.load(content.match(/^---\n[\s\S]*?\n---\n/)[0].replace(/^---\n/, "").replace(/\n---\n$/, ""));
	assert.equal(fm.type, "剪藏");
	assert.match(fm.title, /CSDN帐号管理规范/);
	assert.equal(fm.url, "https://blog.csdn.net/blogdevteam/article/details/126135357");
	assert.match(fm.clipped, /^\d{4}-\d{2}-\d{2}/);
	assert.match(content, /# CSDN帐号管理规范/);

	// 去重：再剪一次应跳过
	const again = await plugin.clipOne("https://blog.csdn.net/blogdevteam/article/details/126135357", { silent: true });
	assert.equal(again, null);
});

await test("网页剪藏插件：Jina Markdown 通道", async () => {
	const mod = await buildPlugin("web-clipper2", "web-clipper");
	const plugin = new mod(app, { id: "ob-web-clipper" });
	await plugin.onload();
	plugin.settings.openAfterCreate = false;
	plugin.settings.downloadImages = false;
	plugin.settings.skipExisting = false;

	mock.__mockResponse("https://zhuanlan.zhihu.com/p/777", {
		status: 403,
		text: "<html><body>安全验证</body></html>",
	});
	mock.__mockResponse("https://r.jina.ai/https://zhuanlan.zhihu.com/p/777", {
		status: 200,
		text: "Title: 知乎上的好文章\nURL Source: https://zhuanlan.zhihu.com/p/777\nPublished Time: 2026-01-01\nMarkdown Content:\n\n正文第一段，讲清楚这篇文章在说什么，以及为什么值得读完。这里的文字要足够长，才能通过剪藏插件对正文长度的最低要求。\n\n## 小标题\n\n正文第二段，继续展开细节，并且给出一个可以照着做的步骤。每一步都写清楚，避免读者卡住。\n\n- 要点一\n- 要点二\n- 要点三\n\n最后一段收尾，顺便提醒一句：收藏不等于学会。",
	});

	const file = await plugin.clipOne("https://zhuanlan.zhihu.com/p/777", { silent: true });
	const content = app.vault.__files.get(file.path);
	assert.match(content, /知乎上的好文章/);
	assert.match(content, /正文第一段/);
	assert.match(content, /## 小标题/);
});

await test("网页剪藏插件：批量队列统计成功与失败", async () => {
	const mod = await buildPlugin("web-clipper3", "web-clipper");
	const plugin = new mod(app, { id: "ob-web-clipper" });
	await plugin.onload();
	plugin.settings.openAfterCreate = false;
	plugin.settings.downloadImages = false;
	plugin.settings.skipExisting = false;

	mock.__mockResponse("https://example.com/ok", {
		status: 200,
		text: `<html><body><article><h1>好文章</h1><p>${"正文内容。".repeat(50)}</p></article></body></html>`,
	});
	// 失败：没有配置响应
	mock.__notices().length = 0;
	await plugin.clipQueue(["https://example.com/ok", "https://example.com/fail"]);
	const notes = mock.__notices().join("\n");
	assert.match(notes, /剪藏完成：成功 1 篇/);
	assert.match(notes, /失败 1 篇/);
});

await test("网页剪藏插件：图片下载到本地并改写链接", async () => {
	const mod = await buildPlugin("web-clipper4", "web-clipper");
	const plugin = new mod(app, { id: "ob-web-clipper" });
	await plugin.onload();
	plugin.settings.openAfterCreate = false;
	plugin.settings.downloadImages = true;
	plugin.settings.skipExisting = false;
	plugin.settings.useJina = false;

	const articleHtml = `<html><body><article><h1>带图的文章</h1>
		<p>${"这一段用来凑够正文长度，确保剪藏不会因为太短被拒绝。".repeat(6)}</p>
		<p><img src="https://cdn.example.com/pic.png" alt="示意图"></p></article></body></html>`;
	mock.__mockResponse("https://example.com/with-image", { status: 200, text: articleHtml });
	mock.__mockResponse("https://cdn.example.com/pic.png", {
		status: 200,
		arrayBuffer: Buffer.concat([Buffer.from("89504e470d0a1a0a0000000d49484452", "hex"), Buffer.alloc(300, 7)]),
		headers: { "content-type": "image/png" },
	});

	const file = await plugin.clipOne("https://example.com/with-image", { silent: true });
	const content = app.vault.__files.get(file.path);
	assert.match(content, /!\[示意图\]\(附件\/剪藏\/.+-1\.png\)/);

	const attachments = [...app.vault.__files.keys()].filter((p) => p.startsWith("附件/剪藏/"));
	assert.equal(attachments.length, 1, "附件没有被写入");
	assert.ok(!content.includes("https://cdn.example.com/pic.png"), "原图链接没有被替换");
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
	assert.ok(mdTitles.some((t) => t.includes("剪贴板链接")));

	// .canvas 右键
	const canvasFile = new mock.TFile("画布/项目.canvas");
	const cMenu = new mock.Menu();
	app.workspace.trigger("file-menu", cMenu, canvasFile);
	const cTitles = cMenu.items.map((i) => i.title).filter(Boolean);
	assert.ok(cTitles.some((t) => t.includes("转成大纲")));
	assert.ok(cTitles.some((t) => t.includes("新建项目笔记")));
	assert.ok(cTitles.some((t) => t.includes("打开面板")));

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

	assert.equal(root.querySelectorAll(".obhub-card").length, 10, "新建卡片数量不对");
	assert.ok(root.querySelector(".obhub-search-input"), "缺少搜索框");
	assert.ok(root.querySelector(".obhub-input"), "缺少剪藏输入框");
	assert.ok(root.querySelector(".obhub-primary"), "缺少剪藏按钮");
	assert.equal(root.querySelectorAll(".obhub-section").length, 4, "分区数量不对");
	assert.ok(root.querySelectorAll(".obhub-line").length >= 4, "代码区按钮不足");

	const input = root.querySelector(".obhub-search-input");
	input.value = "剪藏";
	input.dispatchEvent(new dom.window.Event("input"));
	const sections = [...root.querySelectorAll(".obhub-section")];
	assert.equal(sections[2].style.display, "none", "代码区应该被过滤隐藏");
	assert.equal(sections[3].style.display, "none", "画布区应该被过滤隐藏");
	const visibleCards = [...root.querySelectorAll(".obhub-card")].filter((c) => c.style.display !== "none");
	assert.equal(visibleCards.length, 1, "应该只剩「网页剪藏」一张卡");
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

/* ---------------------------- 汇总 ---------------------------- */

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} 通过`);
if (failed.length) {
	for (const f of failed) console.error(`\n[${f.name}]\n`, f.error);
	process.exit(1);
}
