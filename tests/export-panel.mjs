// 把办公工具箱面板的真实渲染结果导出成 JSON，供截图脚本使用
import esbuild from "esbuild";
import { JSDOM } from "jsdom";
import { mkdir } from "node:fs/promises";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const dom = new JSDOM("<!doctype html><html><body></body></html>");
globalThis.document = dom.window.document;
globalThis.window = dom.window;
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });

const mock = await import(pathToFileURL(path.join(ROOT, "tests/mock-obsidian.js")).href);
mock.__setDocument(dom.window.document);

await mkdir(path.join(ROOT, "tests/.tmp"), { recursive: true });
const outfile = path.join(ROOT, "tests/.tmp/office-hub-shot.cjs");
await esbuild.build({
	entryPoints: [path.join(ROOT, "plugins/office-hub/src/main.js")],
	outfile,
	bundle: true,
	format: "cjs",
	platform: "node",
	target: "es2018",
	external: ["electron"],
	alias: { obsidian: path.join(ROOT, "tests/mock-obsidian.js") },
	logLevel: "error",
});

const m = await import(pathToFileURL(outfile).href);
const Cls = m.default?.default || m.default;

const app = mock.__createApp();
// 让三个子插件显示为已启用
app.plugins.plugins = {
	"ob-fixed-templates": { settings: {} },
	"ob-code-assist": { settings: {} },
	"ob-web-clipper": { settings: { clipDir: "剪藏" } },
};

const plugin = new Cls(app, { id: "ob-office-hub" });
await plugin.onload();

const root = dom.window.document.createElement("div");
plugin.renderPanel(root);

const el = (p) => root.querySelector(p);
const textOf = (n) => (n ? n.textContent.trim() : "");

const sections = [...root.querySelectorAll(".obhub-section")].map((sec) => {
	const out = { title: textOf(sec.querySelector(".obhub-sec-title")), desc: textOf(sec.querySelector(".obhub-sec-desc")) };
	const grid = sec.querySelector(".obhub-grid");
	if (grid) {
		out.kind = "grid";
		out.items = [...grid.querySelectorAll(".obhub-card")].map((c) => ({
			icon: textOf(c.querySelector(".obhub-card-icon")),
			title: textOf(c.querySelector(".obhub-card-title")),
			sub: textOf(c.querySelector(".obhub-card-sub")),
		}));
	}
	const list = sec.querySelector(".obhub-list");
	if (list) {
		out.kind = "list";
		out.items = [...list.querySelectorAll(".obhub-line")].map((c) => ({
			title: textOf(c.querySelector(".obhub-line-title")),
			sub: textOf(c.querySelector(".obhub-line-sub")),
		}));
	}
	const row = sec.querySelector(".obhub-row");
	if (row) {
		out.kind = "clip";
		out.placeholder = row.querySelector(".obhub-input")?.placeholder || "";
		out.button = textOf(row.querySelector(".obhub-primary"));
	}
	const chips = sec.querySelector(".obhub-chips");
	if (chips) {
		out.chips = [...chips.querySelectorAll(".obhub-chip")].map((c) => c.textContent.trim());
	}
	return out;
});

const menuOf = (file) => {
	const menu = new mock.Menu();
	app.workspace.trigger("file-menu", menu, file);
	return menu.items.map((i) => (i.separator ? { separator: true } : { title: i.title, icon: i.icon }));
};

const panel = {
	head: {
		title: textOf(el(".obhub-title")),
		sub: textOf(el(".obhub-sub")),
	},
	search: el(".obhub-search-input")?.placeholder || "",
	sections,
	foot: [...root.querySelectorAll(".obhub-dot")].map((d) => ({
		on: d.className.includes("on"),
		text: d.textContent.trim(),
	})),
	mdMenu: menuOf(new mock.TFile("项目/项目计划.md")),
	canvasMenu: menuOf(new mock.TFile("画布/产品架构.canvas")),
};

await writeFile(path.join(ROOT, "tests/.tmp/panel.json"), JSON.stringify(panel, null, 2), "utf8");
console.log("导出 panel.json：", sections.map((s) => `${s.title}(${s.kind})`).join(" / "));
console.log("md 菜单", panel.mdMenu.length, "项 / canvas 菜单", panel.canvasMenu.length, "项");
