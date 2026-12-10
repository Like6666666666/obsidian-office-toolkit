/**
 * Obsidian API 的测试替身：只实现插件实际用到的那部分。
 * 用 esbuild 把 obsidian 这个 import 换成这个文件，就能在 node 里跑插件逻辑。
 */

let doc;
export function __setDocument(d) {
	doc = d;
}

const S = (globalThis.__OB_MOCK__ = globalThis.__OB_MOCK__ || { notices: [], responses: new Map() });
const notices = S.notices;
export function __notices() {
	return notices;
}

export class Notice {
	constructor(message, timeout) {
		this.message = message;
		this.timeout = timeout;
		notices.push(message);
	}
	setMessage(m) {
		this.message = m;
		notices.push(m);
	}
	hide() {}
}

class El {
	constructor(tag = "div") {
		this.tagName = tag.toUpperCase();
		this.children = [];
		this.style = {};
		this._text = "";
		this.classList = {
			_values: new Set(),
			add: (c) => this.classList._values.add(c),
			toggle: (c) => {
				if (this.classList._values.has(c)) {
					this.classList._values.delete(c);
					return false;
				}
				this.classList._values.add(c);
				return true;
			},
		};
	}
	createEl(tag, opts = {}) {
		const el = new El(tag);
		if (opts.text) el._text = opts.text;
		el.parent = this;
		this.children.push(el);
		return el;
	}
	createDiv() {
		return this.createEl("div");
	}
	empty() {
		this.children = [];
	}
	setText(t) {
		this._text = t;
	}
}

export class Modal {
	constructor(app) {
		this.app = app;
		this.contentEl = new El("div");
	}
	open() {
		this.onOpen && this.onOpen();
	}
	close() {
		this.onClose && this.onClose();
	}
}

export class PluginSettingTab {
	constructor(app, plugin) {
		this.app = app;
		this.plugin = plugin;
		this.containerEl = new El("div");
	}
}

export class Setting {
	constructor(containerEl) {
		this.containerEl = containerEl;
		this.desc = "";
	}
	setName(n) {
		this.name = n;
		return this;
	}
	setDesc(d) {
		this.desc = d;
		return this;
	}
	addText(cb) {
		const t = {
			value: "",
			inputEl: new El("input"),
			setValue(v) {
				this.value = v;
				return this;
			},
			setPlaceholder(p) {
				this.placeholder = p;
				return this;
			},
			onChange(fn) {
				this.onChangeFn = fn;
				return this;
			},
		};
		cb(t);
		this.control = t;
		return this;
	}
	addTextArea(cb) {
		return this.addText(cb);
	}
	addToggle(cb) {
		const t = {
			value: false,
			setValue(v) {
				this.value = v;
				return this;
			},
			onChange(fn) {
				this.onChangeFn = fn;
				return this;
			},
		};
		cb(t);
		this.control = t;
		return this;
	}
	addButton(cb) {
		const b = {
			setButtonText(t) {
				this.text = t;
				return this;
			},
			setCta() {
				return this;
			},
			setWarning() {
				return this;
			},
			onClick(fn) {
				this.click = fn;
				return this;
			},
		};
		cb(b);
		this.control = b;
		return this;
	}
	addDropdown(cb) {
		const d = {
			options: {},
			addOption(k, v) {
				this.options[k] = v;
				return this;
			},
			setValue(v) {
				this.value = v;
				return this;
			},
			onChange(fn) {
				this.onChangeFn = fn;
				return this;
			},
		};
		cb(d);
		this.control = d;
		return this;
	}
}

export class SuggestModal extends Modal {
	constructor(app) {
		super(app);
	}
	setPlaceholder(p) {
		this.placeholder = p;
	}
}

export class EditorSuggest {
	constructor(app) {
		this.app = app;
		this.context = null;
	}
}

export class Plugin {
	constructor(app, manifest) {
		this.app = app;
		this.manifest = manifest || { id: "test-plugin", name: "test" };
		this.commands = [];
	}
	async loadData() {
		return this.__data || null;
	}
	async saveData(d) {
		this.__data = d;
	}
	registerView(viewType, factory) {
		this.views = this.views || {};
		this.views[viewType] = factory;
	}
	addCommand(c) {
		this.commands.push(c);
		return c;
	}
	addSettingTab(tab) {
		this.settingTab = tab;
	}
	registerMarkdownPostProcessor(fn) {
		this.postProcessor = fn;
	}
	registerEditorSuggest(s) {
		this.suggest = s;
		this.suggests = this.suggests || [];
		this.suggests.push(s);
		return s;
	}
	registerEvent(e) {
		this.lastEvent = e;
	}
	addRibbonIcon(icon, title, cb) {
		this.ribbon = { icon, title, cb };
		return { remove() {} };
	}
}

export function normalizePath(p) {
	return String(p || "")
		.replace(/\\/g, "/")
		.replace(/^\/+|\/+$/g, "")
		.replace(/\/+/g, "/");
}

/* ------------------------------ requestUrl 替身 ------------------------------ */

const responses = S.responses;
export function __mockResponse(url, res) {
	responses.set(url, res);
}
export function __clearResponses() {
	responses.clear();
}

export async function requestUrl(req) {
	const url = typeof req === "string" ? req : req.url;
	const hit = responses.get(url) || responses.get("*");
	if (!hit) throw new Error(`mock requestUrl: 没有配置 ${url}`);
	if (hit instanceof Error) throw hit;
	return {
		status: hit.status ?? 200,
		text: hit.text ?? "",
		json: hit.json ?? null,
		arrayBuffer: hit.arrayBuffer ?? new ArrayBuffer(0),
		headers: hit.headers ?? { "content-type": "text/html; charset=utf-8" },
	};
}

/* ------------------------------ App 替身 ------------------------------ */

function parseFrontmatter(content) {
	const m = String(content || "").match(/^---\n([\s\S]*?)\n---/);
	if (!m) return {};
	const fm = {};
	for (const line of m[1].split("\n")) {
		const mm = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
		if (mm) {
			let v = mm[2].trim().replace(/^['"]|['"]$/g, "");
			fm[mm[1]] = v;
		}
	}
	return fm;
}

export function __createApp() {
	const files = new Map(); // path -> content
	const folders = new Set();

	const fileObj = (path) => {
		const name = path.split("/").pop();
		const ext = name.includes(".") ? name.split(".").pop() : "";
		return {
			path,
			name,
			basename: ext ? name.slice(0, -(ext.length + 1)) : name,
			extension: ext,
		};
	};

	const vault = {
		adapter: {
			async read(p) {
				if (!files.has(p)) throw new Error(`no file ${p}`);
				return files.get(p);
			},
			async exists(p) {
				return files.has(p) || folders.has(p);
			},
			async write(p, data) {
				files.set(p, data);
			},
			async mkdir(p) {
				folders.add(p);
			},
		},
		getAbstractFileByPath(p) {
			if (files.has(p)) return fileObj(p);
			if (folders.has(p)) return { path: p, children: [] };
			return null;
		},
		async create(p, data) {
			files.set(p, data);
			return fileObj(p);
		},
		async createFolder(p) {
			folders.add(p);
			return { path: p };
		},
		async createBinary(p, buf) {
			files.set(p, buf);
			return fileObj(p);
		},
		async modify(f, data) {
			files.set(f.path, data);
		},
		getMarkdownFiles() {
			return [...files.keys()].filter((p) => p.endsWith(".md")).map(fileObj);
		},
		getFiles() {
			return [...files.keys()].map(fileObj);
		},
		__files: files,
		__folders: folders,
	};

	const opened = [];
	const listeners = {};
	const workspace = {
		on(name, cb) {
			(listeners[name] = listeners[name] || []).push(cb);
			return { name, cb };
		},
		trigger(name, ...args) {
			for (const cb of listeners[name] || []) cb(...args);
		},
		getLeavesOfType() {
			return [];
		},
		getRightLeaf() {
			return {
				setViewState: async () => {},
			};
		},
		revealLeaf() {},
		detachLeavesOfType() {},
		openLinkText() {},
		getLeaf() {
			return {
				async openFile(f) {
					opened.push(f.path);
				},
			};
		},
		getActiveFile() {
			return workspace.__activeFile || null;
		},
		__opened: opened,
	};

	const metadataCache = {
		getFileCache(f) {
			const content = files.get(f.path);
			return content && typeof content === "string" ? { frontmatter: parseFrontmatter(content) } : null;
		},
	};

	const commands = {
		executed: [],
		executeCommandById(id) {
			this.executed.push(id);
			return true;
		},
	};

	return {
		vault,
		workspace,
		metadataCache,
		commands,
		plugins: { plugins: {} },
		__files: files,
		__folders: folders,
		__listeners: listeners,
	};
}

export class ItemView {
	constructor(leaf) {
		this.leaf = leaf;
		this.contentEl = document.createElement("div");
	}
}

export class Menu {
	constructor() {
		this.items = [];
	}
	addItem(cb) {
		const item = {
			title: "",
			icon: "",
			click: null,
			setTitle(t) {
				this.title = t;
				return this;
			},
			setIcon(i) {
				this.icon = i;
				return this;
			},
			onClick(fn) {
				this.click = fn;
				return this;
			},
		};
		cb(item);
		this.items.push(item);
		return this;
	}
	addSeparator() {
		this.items.push({ separator: true });
		return this;
	}
}

export const TFile = class {
	constructor(path) {
		this.path = path;
		this.name = String(path).split("/").pop();
		this.extension = this.name.includes(".") ? this.name.split(".").pop() : "";
		this.basename = this.extension ? this.name.slice(0, -(this.extension.length + 1)) : this.name;
	}
};
export const TFolder = class {};
export const Platform = { isDesktopApp: true };
