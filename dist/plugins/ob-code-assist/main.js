var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// plugins/code-assist/src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => CodeAssistPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// plugins/code-assist/src/snippets.js
var DEFAULT_SNIPPETS = [
  {
    name: "fetch \u8BF7\u6C42 JSON",
    lang: "js",
    desc: "\u5E26\u9519\u8BEF\u5904\u7406\u7684 fetch\uFF0C\u8FD4\u56DE JSON",
    code: `async function getJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(\`HTTP \${res.status}: \${url}\`);
  return res.json();
}`
  },
  {
    name: "Python requests \u5E26\u91CD\u8BD5",
    lang: "python",
    desc: "requests + \u8D85\u65F6 + \u4E09\u6B21\u91CD\u8BD5",
    code: `import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

def make_session():
    s = requests.Session()
    retry = Retry(total=3, backoff_factor=0.5, status_forcelist=[429, 500, 502, 503, 504])
    s.mount("http://", HTTPAdapter(max_retries=retry))
    s.mount("https://", HTTPAdapter(max_retries=retry))
    return s

session = make_session()
resp = session.get("https://example.com", timeout=10)
resp.raise_for_status()`
  },
  {
    name: "Git \u64A4\u9500\u4E0A\u6B21\u63D0\u4EA4\u4F46\u4FDD\u7559\u6539\u52A8",
    lang: "bash",
    desc: "\u672C\u5730\u8FD8\u6CA1 push \u65F6\u6700\u5E38\u7528",
    code: `git reset --soft HEAD~1`
  },
  {
    name: "Git \u627E\u56DE\u8BEF\u5220\u5206\u652F",
    lang: "bash",
    desc: "\u4ECE reflog \u627E\u5230\u63D0\u4EA4\u518D\u5EFA\u5206\u652F",
    code: `git reflog
git branch recover-branch <commit-hash>`
  },
  {
    name: "SQL \u5206\u9875\u67E5\u8BE2\uFF08\u6DF1\u5206\u9875\u4F18\u5316\uFF09",
    lang: "sql",
    desc: "\u7528\u6E38\u6807\u4EE3\u66FF OFFSET\uFF0C\u907F\u514D\u6DF1\u5206\u9875\u53D8\u6162",
    code: `SELECT id, title, created_at
FROM articles
WHERE (created_at, id) < (:last_created_at, :last_id)
ORDER BY created_at DESC, id DESC
LIMIT :page_size;`
  },
  {
    name: "TypeScript \u63A5\u53E3 + \u7C7B\u578B\u5B88\u536B",
    lang: "ts",
    desc: "\u54CD\u5E94\u7ED3\u6784\u6536\u7A84",
    code: `interface ApiResult<T> {
  code: number;
  data: T;
  message?: string;
}

function isApiResult<T>(v: unknown): v is ApiResult<T> {
  return typeof v === "object" && v !== null && "code" in v && "data" in v;
}`
  },
  {
    name: "Python \u865A\u62DF\u73AF\u5883\u521B\u5EFA",
    lang: "bash",
    desc: "venv + \u4F9D\u8D56\u51BB\u7ED3",
    code: `python3 -m venv .venv
source .venv/bin/activate     # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
pip freeze > requirements.lock`
  },
  {
    name: "Docker Compose \u5355\u670D\u52A1\u6A21\u677F",
    lang: "yaml",
    desc: "\u5E26\u5065\u5EB7\u68C0\u67E5\u4E0E\u6301\u4E45\u5316",
    code: `services:
  app:
    image: myapp:latest
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      - TZ=Asia/Shanghai
    volumes:
      - ./data:/app/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 30s
      timeout: 5s
      retries: 3`
  },
  {
    name: "Obsidian \u67E5\u8BE2\u5F53\u65E5\u7B14\u8BB0\uFF08dataview\uFF09",
    lang: "dataview",
    desc: "\u5217\u51FA\u672C\u5468\u65B0\u5EFA\u7684\u7B14\u8BB0",
    code: `TABLE file.ctime AS \u521B\u5EFA\u65F6\u95F4
FROM ""
WHERE file.cday >= date(today) - dur(7 days)
SORT file.ctime DESC
LIMIT 30`
  }
];

// plugins/code-assist/src/codeblock.js
var WRAP_CLASS = "obca-wrap";
function getCodeText(pre) {
  const code = pre.querySelector("code");
  return (code || pre).textContent || "";
}
function getLang(pre) {
  const code = pre.querySelector("code");
  if (!code) return "";
  const cls = Array.from(code.classList).find((c) => c.startsWith("language-"));
  return cls ? cls.slice("language-".length) : "";
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e2) {
      return false;
    }
  }
}
function decorateCodeBlock(pre, opts = {}) {
  if (!pre || pre.dataset.obcaDecorated === "1") return;
  if (pre.closest(`.${WRAP_CLASS}`)) {
    pre.dataset.obcaDecorated = "1";
    return;
  }
  const wrap = document.createElement("div");
  wrap.className = WRAP_CLASS;
  pre.parentNode.insertBefore(wrap, pre);
  wrap.appendChild(pre);
  pre.dataset.obcaDecorated = "1";
  const bar = document.createElement("div");
  bar.className = "obca-bar";
  wrap.appendChild(bar);
  const copyBtn = document.createElement("button");
  copyBtn.className = "obca-btn";
  copyBtn.type = "button";
  copyBtn.textContent = "\u590D\u5236";
  copyBtn.addEventListener("click", async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const ok = await copyText(getCodeText(pre));
    copyBtn.textContent = ok ? "\u5DF2\u590D\u5236" : "\u590D\u5236\u5931\u8D25";
    setTimeout(() => copyBtn.textContent = "\u590D\u5236", 1400);
  });
  bar.appendChild(copyBtn);
  if (opts.allowDownload) {
    const dl = document.createElement("button");
    dl.className = "obca-btn";
    dl.type = "button";
    dl.textContent = "\u4E0B\u8F7D";
    dl.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const ext = extOf(getLang(pre));
      const blob = new Blob([getCodeText(pre)], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `snippet.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3e3);
    });
    bar.appendChild(dl);
  }
  const lines = getCodeText(pre).split("\n").length;
  if (opts.foldLines && lines > opts.foldLines) {
    wrap.classList.add("obca-folded");
    const fold = document.createElement("button");
    fold.className = "obca-btn obca-fold-btn";
    fold.type = "button";
    fold.textContent = `\u5C55\u5F00\uFF08${lines} \u884C\uFF09`;
    fold.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const folded = wrap.classList.toggle("obca-folded");
      fold.textContent = folded ? `\u5C55\u5F00\uFF08${lines} \u884C\uFF09` : "\u6536\u8D77";
    });
    bar.appendChild(fold);
  }
}
function decorateAll(rootEl, opts = {}) {
  if (!rootEl) return;
  const pres = rootEl.querySelectorAll ? rootEl.querySelectorAll("pre") : [];
  pres.forEach((pre) => {
    const lang = getLang(pre);
    if (/^(mermaid|chart|plantuml|dot|vega)$/i.test(lang)) return;
    decorateCodeBlock(pre, opts);
  });
}
function extOf(lang) {
  const map = {
    js: "js",
    javascript: "js",
    ts: "ts",
    typescript: "ts",
    python: "py",
    py: "py",
    bash: "sh",
    shell: "sh",
    sh: "sh",
    sql: "sql",
    yaml: "yml",
    yml: "yml",
    json: "json",
    html: "html",
    css: "css",
    java: "java",
    go: "go",
    rust: "rs",
    c: "c",
    cpp: "cpp",
    "c++": "cpp"
  };
  return map[(lang || "").toLowerCase()] || "txt";
}
function findFenceRange(editor) {
  const cur = editor.getCursor().line;
  const n = editor.lineCount();
  let start = -1;
  let lang = "";
  for (let i = 0; i < n; i++) {
    const m = editor.getLine(i).match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (!m) continue;
    if (start === -1) {
      start = i;
      lang = (m[2] || "").trim().split(/\s+/)[0] || "";
    } else {
      if (cur >= start && cur <= i) return { start, end: i, lang };
      start = -1;
    }
  }
  return null;
}
function readFencedCode(editor) {
  const r = findFenceRange(editor);
  if (!r) return null;
  const lines = [];
  for (let i = r.start + 1; i < r.end; i++) lines.push(editor.getLine(i));
  return { lang: r.lang, code: lines.join("\n"), range: r };
}
function sanitizeCode(text, opts = {}) {
  let s = text.replace(/\u00a0/g, " ").replace(/[\u200b\u200c\u200d\u2060\ufeff]/g, "").replace(/\u3000/g, " ");
  if (opts.fixPunctuation) {
    s = s.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\uff1b/g, ";").replace(/\uff0c/g, ",").replace(/\uff1a/g, ":").replace(/\uff08/g, "(").replace(/\uff09/g, ")");
  }
  return s;
}

// plugins/code-assist/src/ai.js
async function callAI(requestUrl2, settings, prompt) {
  var _a, _b, _c;
  const provider = (settings.aiProvider || "ollama").toLowerCase();
  if (provider === "ollama") {
    const base2 = (settings.aiEndpoint || "http://127.0.0.1:11434").replace(/\/+$/, "");
    const res2 = await requestUrl2({
      url: `${base2}/api/generate`,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: settings.aiModel || "qwen2.5:7b",
        prompt,
        stream: false,
        options: { temperature: 0.2 }
      }),
      throw: false
    });
    if (res2.status >= 400) throw new Error(`Ollama ${res2.status}: ${slice(res2.text)}`);
    const data2 = res2.json || JSON.parse(res2.text);
    return (data2.response || "").trim();
  }
  const base = (settings.aiEndpoint || "https://api.openai.com/v1").replace(/\/+$/, "");
  const res = await requestUrl2({
    url: `${base}/chat/completions`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...settings.aiKey ? { Authorization: `Bearer ${settings.aiKey}` } : {}
    },
    body: JSON.stringify({
      model: settings.aiModel || "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: "\u4F60\u662F\u4E00\u540D\u4E25\u8C28\u7684\u5DE5\u7A0B\u5E08\uFF0C\u56DE\u7B54\u7528\u4E2D\u6587\uFF0C\u7B80\u6D01\u3001\u76F4\u63A5\u3001\u4E0D\u5E9F\u8BDD\u3002" },
        { role: "user", content: prompt }
      ]
    }),
    throw: false
  });
  if (res.status >= 400) throw new Error(`AI ${res.status}: ${slice(res.text)}`);
  const data = res.json || JSON.parse(res.text);
  return (((_c = (_b = (_a = data.choices) == null ? void 0 : _a[0]) == null ? void 0 : _b.message) == null ? void 0 : _c.content) || "").trim();
}
function slice(s) {
  return String(s || "").slice(0, 200);
}

// plugins/code-assist/src/main.js
var LANGS = [
  "js",
  "ts",
  "python",
  "java",
  "go",
  "rust",
  "c",
  "cpp",
  "csharp",
  "sql",
  "bash",
  "powershell",
  "json",
  "yaml",
  "html",
  "css",
  "php",
  "ruby",
  "swift",
  "kotlin",
  "lua",
  "r",
  "matlab",
  "plaintext"
];
var DEFAULT_SETTINGS = {
  enableBar: true,
  allowDownload: true,
  foldLines: 30,
  defaultLang: "js",
  codeNoteDir: "\u4EE3\u7801",
  aiEnabled: false,
  aiProvider: "ollama",
  aiEndpoint: "http://10.204.0.169:11434",
  aiModel: "qwen2.5:7b",
  aiKey: "",
  snippets: DEFAULT_SNIPPETS
};
var LangModal = class extends import_obsidian.Modal {
  constructor(app, preset, onSubmit) {
    super(app);
    this.value = preset || "js";
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u4EE3\u7801\u8BED\u8A00" });
    const wrap = contentEl.createDiv();
    wrap.style.cssText = "display:flex;gap:8px;align-items:center;";
    const select = wrap.createEl("select");
    select.style.cssText = "flex:1;padding:6px;border-radius:6px;";
    LANGS.forEach((l) => {
      const o = select.createEl("option", { text: l, value: l });
      if (l === this.value) o.selected = true;
    });
    const custom = wrap.createEl("input", { type: "text" });
    custom.placeholder = "\u6216\u624B\u52A8\u8F93\u5165";
    custom.style.cssText = "width:130px;padding:6px;border-radius:6px;";
    custom.addEventListener("input", () => {
      if (custom.value.trim()) this.value = custom.value.trim();
    });
    select.addEventListener("change", () => {
      if (!custom.value.trim()) this.value = select.value;
    });
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    const ok = row.createEl("button", { text: "\u786E\u5B9A", cls: "mod-cta" });
    ok.addEventListener("click", () => {
      this.value = (custom.value.trim() || select.value || "plaintext").replace(/[^\w+#.-]/g, "");
      this.close();
      this.onSubmit(this.value);
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var SnippetModal = class extends import_obsidian.SuggestModal {
  constructor(app, snippets, onSubmit) {
    super(app);
    this.snippets = snippets;
    this.onSubmit = onSubmit;
    this.setPlaceholder("\u641C\u7D22\u7247\u6BB5\u540D\u79F0 / \u8BED\u8A00 / \u8BF4\u660E");
  }
  getSuggestions(query) {
    const q = (query || "").toLowerCase().trim();
    if (!q) return this.snippets;
    return this.snippets.filter(
      (s) => `${s.name} ${s.lang} ${s.desc || ""}`.toLowerCase().includes(q)
    );
  }
  renderSuggestion(s, el) {
    el.createEl("div", { text: s.name });
    const meta = el.createEl("small", { text: `  ${s.lang} \xB7 ${s.desc || ""}` });
    meta.style.color = "var(--text-muted)";
  }
  onChooseSuggestion(s) {
    this.onSubmit(s);
  }
};
var SnippetSuggest = class extends import_obsidian.EditorSuggest {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }
  onTrigger(cursor, editor) {
    if (findFenceRange(editor)) return null;
    const before = editor.getLine(cursor.line).slice(0, cursor.ch);
    const m = before.match(/;;([^\s;`]*)$/);
    if (!m) return null;
    return {
      start: { line: cursor.line, ch: cursor.ch - m[0].length },
      end: cursor,
      query: m[1]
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
    const insert = buildSnippetBlock(s, editor, ctx.start);
    editor.replaceRange(insert, ctx.start, ctx.end);
  }
};
function buildSnippetBlock(s, editor, start) {
  const before = editor.getLine(start.line).slice(0, start.ch);
  const needLeadingNL = before.trim().length > 0;
  const body = "```" + s.lang + "\n" + s.code.replace(/\n+$/, "") + "\n```";
  return (needLeadingNL ? "\n" : "") + body + "\n";
}
var CodeAssistPlugin = class extends import_obsidian.Plugin {
  async onload() {
    await this.loadSettings();
    this.registerMarkdownPostProcessor((el) => {
      if (!this.settings.enableBar) return;
      try {
        decorateAll(el, {
          allowDownload: this.settings.allowDownload,
          foldLines: this.settings.foldLines
        });
      } catch (e) {
        console.warn("[\u4EE3\u7801\u8F85\u52A9] \u5DE5\u5177\u6761\u6E32\u67D3\u5931\u8D25", e);
      }
    });
    this.addCommand({
      id: "insert-snippet",
      name: "\u63D2\u5165\u4EE3\u7801\u7247\u6BB5",
      editorCallback: (editor) => new SnippetModal(this.app, this.settings.snippets, (s) => {
        const cur = editor.getCursor();
        editor.replaceRange(buildSnippetBlock(s, editor, cur), cur);
        new import_obsidian.Notice(`\u5DF2\u63D2\u5165\uFF1A${s.name}`);
      }).open()
    });
    this.addCommand({
      id: "wrap-selection",
      name: "\u628A\u9009\u533A / \u5F53\u524D\u884C\u5305\u6210\u4EE3\u7801\u5757",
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
              { line, ch: text.length }
            );
          }
          new import_obsidian.Notice(`\u5DF2\u5305\u6210 ${lang} \u4EE3\u7801\u5757`);
        }).open();
      }
    });
    this.addCommand({
      id: "copy-current-block",
      name: "\u590D\u5236\u5F53\u524D\u4EE3\u7801\u5757",
      editorCallback: async (editor) => {
        const block = readFencedCode(editor);
        if (!block) return new import_obsidian.Notice("\u5149\u6807\u4E0D\u5728\u4EE3\u7801\u5757\u5185");
        const ok = await copyText(block.code);
        new import_obsidian.Notice(ok ? `\u5DF2\u590D\u5236 ${block.code.split("\n").length} \u884C` : "\u590D\u5236\u5931\u8D25");
      }
    });
    this.addCommand({
      id: "clean-current-block",
      name: "\u6E05\u6D17\u5F53\u524D\u4EE3\u7801\u5757\uFF08\u96F6\u5BBD\u5B57\u7B26 / NBSP / \u5168\u89D2\u7A7A\u683C\uFF09",
      editorCallback: (editor) => {
        const r = findFenceRange(editor);
        if (!r) return new import_obsidian.Notice("\u5149\u6807\u4E0D\u5728\u4EE3\u7801\u5757\u5185");
        let changed = 0;
        for (let i = r.start + 1; i < r.end; i++) {
          const line = editor.getLine(i);
          const clean = sanitizeCode(line, { fixPunctuation: true });
          if (clean !== line) {
            editor.setLine(i, clean);
            changed++;
          }
        }
        new import_obsidian.Notice(changed ? `\u5DF2\u6E05\u6D17 ${changed} \u884C` : "\u8FD9\u4E2A\u4EE3\u7801\u5757\u5F88\u5E72\u51C0");
      }
    });
    this.addCommand({
      id: "set-block-lang",
      name: "\u4E3A\u5F53\u524D\u4EE3\u7801\u5757\u8BBE\u7F6E\u8BED\u8A00",
      editorCallback: (editor) => {
        const r = findFenceRange(editor);
        if (!r) return new import_obsidian.Notice("\u5149\u6807\u4E0D\u5728\u4EE3\u7801\u5757\u5185");
        new LangModal(this.app, r.lang || this.settings.defaultLang, (lang) => {
          const line = editor.getLine(r.start);
          editor.setLine(r.start, line.replace(/(`{3,}|~{3,})[^\s]*/, `$1${lang}`));
          new import_obsidian.Notice(`\u5DF2\u8BBE\u4E3A ${lang}`);
        }).open();
      }
    });
    this.addCommand({
      id: "new-code-note",
      name: "\u65B0\u5EFA\u4EE3\u7801\u7B14\u8BB0\uFF08\u5E26\u4EE3\u7801\u5757\uFF09",
      editorCallback: async (editor) => {
        const sel = editor.getSelection();
        this.promptCodeNote(sel);
      }
    });
    this.addCommand({
      id: "ai-explain",
      name: "AI \u89E3\u91CA\u8FD9\u6BB5\u4EE3\u7801",
      editorCallback: async (editor) => {
        if (!this.settings.aiEnabled) {
          new import_obsidian.Notice("\u5148\u5728\u8BBE\u7F6E\u91CC\u6253\u5F00\u300CAI \u8F85\u52A9\u300D\u5E76\u586B\u597D\u63A5\u53E3\u5730\u5740");
          return;
        }
        const block = readFencedCode(editor);
        const sel = editor.getSelection();
        const code = block ? block.code : sel;
        const lang = block ? block.lang || this.settings.defaultLang : this.settings.defaultLang;
        if (!code || !code.trim()) return new import_obsidian.Notice("\u5148\u628A\u5149\u6807\u653E\u8FDB\u4EE3\u7801\u5757\uFF0C\u6216\u9009\u4E2D\u4E00\u6BB5\u4EE3\u7801");
        if (code.length > 4e3) new import_obsidian.Notice("\u4EE3\u7801\u8F83\u957F\uFF0C\u53EA\u53D6\u524D 4000 \u5B57\u7B26");
        const notice = new import_obsidian.Notice("\u6B63\u5728\u8BF7\u6C42\u6A21\u578B\u2026", 0);
        try {
          const answer = await callAI(
            import_obsidian.requestUrl,
            this.settings,
            `\u8BF7\u89E3\u91CA\u4E0B\u9762\u8FD9\u6BB5 ${lang} \u4EE3\u7801\u3002\u8981\u6C42\uFF1A\u5148\u7528\u4E00\u53E5\u8BDD\u8BF4\u660E\u5B83\u505A\u4EC0\u4E48\uFF0C\u518D\u5217 3-5 \u6761\u5173\u952E\u70B9\uFF0C\u6700\u540E\u6307\u51FA\u6F5C\u5728\u95EE\u9898\u6216\u98CE\u9669\u3002\u4E0D\u8981\u590D\u8FF0\u4EE3\u7801\u3002

\`\`\`${lang}
${code.slice(0, 4e3)}
\`\`\``
          );
          notice.hide();
          if (!answer) return new import_obsidian.Notice("\u6A21\u578B\u8FD4\u56DE\u4E3A\u7A7A");
          const insertAt = block ? { line: block.range.end + 1, ch: 0 } : editor.getCursor();
          const quoted = answer.split("\n").map((l) => l.trim() ? `> ${l}` : ">").join("\n");
          editor.replaceRange(`
> **AI \u89E3\u8BFB**
${quoted}
`, insertAt);
          new import_obsidian.Notice("\u5DF2\u63D2\u5165\u89E3\u8BFB");
        } catch (e) {
          notice.hide();
          new import_obsidian.Notice(`AI \u8C03\u7528\u5931\u8D25\uFF1A${e.message || e}`, 5e3);
        }
      }
    });
    this.addCommand({
      id: "insert-code-from-file",
      name: "\u628A\u5E93\u91CC\u7684\u67D0\u4E2A\u6587\u4EF6\u63D2\u5165\u4E3A\u4EE3\u7801\u5757",
      callback: async () => {
        new FilePickModal(this.app, async (file) => {
          var _a, _b, _c;
          const content = await this.app.vault.adapter.read(file.path);
          const ext = file.extension || "txt";
          const lang = extToLang(ext);
          const editor = (_a = this.app.workspace.activeEditor) == null ? void 0 : _a.editor;
          const body = "```" + lang + "\n" + content.replace(/\n+$/, "") + "\n```\n";
          if (editor) {
            editor.replaceSelection(body);
          } else {
            await ((_c = (_b = this.app.workspace.getLeaf(false)).createFile) == null ? void 0 : _c.call(_b, `\u7247\u6BB5-${file.basename}.md`, body));
          }
          new import_obsidian.Notice(`\u5DF2\u63D2\u5165 ${file.name}\uFF08${content.split("\n").length} \u884C\uFF09`);
        }).open();
      }
    });
    this.registerEditorSuggest(new SnippetSuggest(this.app, this));
    this.addSettingTab(new CodeAssistSettingTab(this.app, this));
  }
  promptCodeNote(code) {
    const modal = new TitleOnlyModal(this.app, "\u65B0\u5EFA\u4EE3\u7801\u7B14\u8BB0", async (title) => {
      new LangModal(this.app, this.settings.defaultLang, async (lang) => {
        const now = /* @__PURE__ */ new Date();
        const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const folder = (0, import_obsidian.normalizePath)(this.settings.codeNoteDir || "");
        await ensureFolder(this.app, folder);
        const name = `${title || "\u4EE3\u7801\u7247\u6BB5"}-${date}`.replace(/[\\/:*?"<>|#^[\]]/g, "");
        let path = (0, import_obsidian.normalizePath)(folder ? `${folder}/${name}.md` : `${name}.md`);
        let i = 2;
        while (this.app.vault.getAbstractFileByPath(path)) {
          path = (0, import_obsidian.normalizePath)(folder ? `${folder}/${name} ${i}.md` : `${name} ${i}.md`);
          i++;
        }
        const body = `---
type: \u4EE3\u7801\u7B14\u8BB0
language: ${lang}
created: ${date}
tags:
  - \u4EE3\u7801
---

# ${title || "\u4EE3\u7801\u7247\u6BB5"}

## \u573A\u666F / \u8981\u89E3\u51B3\u4EC0\u4E48


## \u4EE3\u7801
\`\`\`${lang}
${(code || "").trim()}
\`\`\`

## \u8BF4\u660E


## \u5751\u4E0E\u5907\u6CE8

`;
        const file = await this.app.vault.create(path, body);
        await this.app.workspace.getLeaf(false).openFile(file);
        new import_obsidian.Notice(`\u5DF2\u521B\u5EFA ${path}`);
      }).open();
    });
    modal.open();
  }
  async loadSettings() {
    const data = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    if (!Array.isArray(this.settings.snippets) || !this.settings.snippets.length) {
      this.settings.snippets = DEFAULT_SNIPPETS.slice();
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
var TitleOnlyModal = class extends import_obsidian.Modal {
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
    input.placeholder = "\u6807\u9898\uFF0C\u4F8B\u5982\uFF1A\u89E3\u6790 zip \u91CC\u7684 manifest";
    input.style.cssText = "width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
    input.focus();
    const go = () => {
      this.value = input.value.trim();
      this.close();
      this.onSubmit(this.value);
    };
    input.addEventListener("keydown", (e) => e.key === "Enter" && go());
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    row.createEl("button", { text: "\u4E0B\u4E00\u6B65", cls: "mod-cta" }).addEventListener("click", go);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var FilePickModal = class extends import_obsidian.SuggestModal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
    this.setPlaceholder("\u8F93\u5165\u6587\u4EF6\u540D\u7B5B\u9009\uFF08\u53EA\u5217\u6587\u672C\u7C7B\u6587\u4EF6\uFF09");
  }
  getSuggestions(query) {
    const q = (query || "").toLowerCase();
    const files = this.app.vault.getFiles().filter((f) => /^(js|ts|py|json|md|txt|sh|sql|yml|yaml|css|html|java|go|rs|c|cpp|toml|ini|conf)$/.test(f.extension));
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
};
var CodeAssistSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;
    new import_obsidian.Setting(containerEl).setName("\u4EE3\u7801\u5757\u60AC\u6D6E\u5DE5\u5177\u6761").setDesc("\u5728\u9605\u8BFB\u89C6\u56FE / \u5B9E\u65F6\u9884\u89C8\u7684\u4EE3\u7801\u5757\u53F3\u4E0A\u89D2\u663E\u793A\u300C\u590D\u5236 / \u4E0B\u8F7D / \u5C55\u5F00\u300D\u3002").addToggle(
      (t) => t.setValue(s.enableBar).onChange(async (v) => {
        s.enableBar = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5141\u8BB8\u4E0B\u8F7D\u4EE3\u7801\u5757").addToggle(
      (t) => t.setValue(s.allowDownload).onChange(async (v) => {
        s.allowDownload = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8D85\u8FC7\u591A\u5C11\u884C\u6298\u53E0").setDesc("0 \u8868\u793A\u4E0D\u6298\u53E0").addText(
      (t) => t.setValue(String(s.foldLines)).onChange(async (v) => {
        s.foldLines = Math.max(0, parseInt(v, 10) || 0);
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u9ED8\u8BA4\u4EE3\u7801\u8BED\u8A00").addText(
      (t) => t.setValue(s.defaultLang).onChange(async (v) => {
        s.defaultLang = v.trim() || "js";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u4EE3\u7801\u7B14\u8BB0\u76EE\u5F55").addText(
      (t) => t.setValue(s.codeNoteDir).onChange(async (v) => {
        s.codeNoteDir = v.trim();
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "AI \u8F85\u52A9\uFF08\u53EF\u9009\uFF09" });
    new import_obsidian.Setting(containerEl).setName("\u542F\u7528 AI \u89E3\u91CA").setDesc("\u8C03\u7528\u672C\u673A\u6216\u5C40\u57DF\u7F51\u91CC\u7684 Ollama / OpenAI \u517C\u5BB9\u63A5\u53E3\uFF0C\u53EA\u5728\u4F60\u624B\u52A8\u6267\u884C\u547D\u4EE4\u65F6\u53D1\u9001\u4EE3\u7801\u3002").addToggle(
      (t) => t.setValue(s.aiEnabled).onChange(async (v) => {
        s.aiEnabled = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u63A5\u53E3\u7C7B\u578B").addDropdown(
      (d) => d.addOption("ollama", "Ollama").addOption("openai", "OpenAI \u517C\u5BB9").setValue(s.aiProvider).onChange(async (v) => {
        s.aiProvider = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u63A5\u53E3\u5730\u5740").setDesc("Ollama \u4F8B\uFF1Ahttp://10.204.0.169:11434\uFF1BOpenAI \u517C\u5BB9\u4F8B\uFF1Ahttps://api.xxx.com/v1").addText(
      (t) => t.setValue(s.aiEndpoint).onChange(async (v) => {
        s.aiEndpoint = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6A21\u578B\u540D").addText(
      (t) => t.setValue(s.aiModel).onChange(async (v) => {
        s.aiModel = v.trim();
        await this.plugin.saveSettings();
      })
    );
    if (s.aiProvider === "openai") {
      new import_obsidian.Setting(containerEl).setName("API Key").addText((t) => {
        t.inputEl.type = "password";
        t.setValue(s.aiKey).onChange(async (v) => {
          s.aiKey = v.trim();
          await this.plugin.saveSettings();
        });
      });
    }
    containerEl.createEl("h3", { text: `\u4EE3\u7801\u7247\u6BB5\uFF08${s.snippets.length}\uFF09` });
    containerEl.createEl("p", {
      text: "\u5728\u7F16\u8F91\u5668\u91CC\u8F93\u5165 ;; \u52A0\u7247\u6BB5\u540D\u5373\u53EF\u89E6\u53D1\u8865\u5168\uFF0C\u4E5F\u53EF\u4EE5\u7528\u547D\u4EE4\u300C\u63D2\u5165\u4EE3\u7801\u7247\u6BB5\u300D\u3002",
      cls: "setting-item-description"
    });
    s.snippets.forEach((snip, idx) => {
      const item = new import_obsidian.Setting(containerEl).setName(snip.name).setDesc(`${snip.lang} \xB7 ${snip.desc || "\u65E0\u8BF4\u660E"} \xB7 ${snip.code.split("\n").length} \u884C`);
      item.addButton(
        (b) => b.setButtonText("\u5220\u9664").setWarning().onClick(async () => {
          s.snippets.splice(idx, 1);
          await this.plugin.saveSettings();
          this.display();
        })
      );
    });
    new import_obsidian.Setting(containerEl).addButton(
      (b) => b.setButtonText("\u6DFB\u52A0\u7247\u6BB5").setCta().onClick(() => {
        new AddSnippetModal(this.app, async (snip) => {
          s.snippets.push(snip);
          await this.plugin.saveSettings();
          this.display();
        }).open();
      })
    );
  }
};
var AddSnippetModal = class extends import_obsidian.Modal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u6DFB\u52A0\u4EE3\u7801\u7247\u6BB5" });
    const mk = (placeholder, type = "text") => {
      const i = contentEl.createEl("input", { type });
      i.placeholder = placeholder;
      i.style.cssText = "width:100%;margin:6px 0;padding:7px 9px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
      return i;
    };
    const name = mk("\u540D\u79F0\uFF0C\u4F8B\u5982\uFF1A\u8BFB\u53D6 CSV");
    const lang = mk("\u8BED\u8A00\uFF0C\u4F8B\u5982\uFF1Apython");
    const desc = mk("\u4E00\u53E5\u8BDD\u8BF4\u660E\uFF08\u53EF\u7A7A\uFF09");
    const code = contentEl.createEl("textarea");
    code.placeholder = "\u4EE3\u7801\u6B63\u6587";
    code.style.cssText = "width:100%;height:160px;margin:6px 0;padding:7px 9px;font-family:var(--font-monospace);border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:8px;";
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    row.createEl("button", { text: "\u4FDD\u5B58", cls: "mod-cta" }).addEventListener("click", () => {
      if (!name.value.trim() || !code.value.trim()) return;
      this.close();
      this.onSubmit({
        name: name.value.trim(),
        lang: (lang.value.trim() || "plaintext").replace(/[^\w+#.-]/g, ""),
        desc: desc.value.trim(),
        code: code.value.replace(/\t/g, "  ")
      });
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
function extToLang(ext) {
  const map = {
    js: "js",
    mjs: "js",
    cjs: "js",
    ts: "ts",
    tsx: "tsx",
    jsx: "jsx",
    py: "python",
    json: "json",
    md: "md",
    txt: "text",
    sh: "bash",
    sql: "sql",
    yml: "yaml",
    yaml: "yaml",
    css: "css",
    html: "html",
    java: "java",
    go: "go",
    rs: "rust",
    c: "c",
    cpp: "cpp",
    toml: "toml",
    ini: "ini",
    conf: "conf"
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
      } catch (e) {
      }
    }
  }
}
module.exports = module.exports.default || module.exports;
