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
function findFenceRange(editor, atLine) {
  const cur = typeof atLine === "number" ? atLine : editor.getCursor().line;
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
function findMathRange(editor, atLine) {
  const cur = typeof atLine === "number" ? atLine : editor.getCursor().line;
  const n = editor.lineCount();
  const at = (i) => editor.getLine(i) || "";
  let open = -1;
  for (let i = 0; i < n; i++) {
    const s = at(i).trim();
    if (!s.startsWith("$$")) continue;
    const single = s.length > 4 && s.endsWith("$$");
    if (single) {
      if (i === cur) return { start: i, end: i, lang: "latex" };
      continue;
    }
    if (open === -1) open = i;
    else {
      if (cur >= open && cur <= i) return { start: open, end: i, lang: "latex" };
      open = -1;
    }
  }
  open = -1;
  for (let i = 0; i < n; i++) {
    const s = at(i).trim();
    if (s.startsWith("\\[")) {
      const single = s.length > 4 && s.endsWith("\\]");
      if (single) {
        if (i === cur) return { start: i, end: i, lang: "latex" };
        continue;
      }
      open = i;
      continue;
    }
    if (s.startsWith("\\]") && open !== -1) {
      if (cur >= open && cur <= i) return { start: open, end: i, lang: "latex" };
      open = -1;
    }
  }
  const stack = [];
  for (let i = 0; i < n; i++) {
    const line = at(i);
    const begins = line.match(/\\begin\{([\w*]+)\}/g) || [];
    const ends = line.match(/\\end\{([\w*]+)\}/g) || [];
    for (const b of begins) stack.push({ env: b.replace(/\\begin\{|\}/g, ""), line: i });
    for (const e of ends) {
      const env = e.replace(/\\end\{|\}/g, "");
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].env !== env) continue;
        const st = stack[k];
        stack.length = k;
        if (cur >= st.line && cur <= i) return { start: st.line, end: i, lang: "latex" };
        break;
      }
    }
  }
  return null;
}
function findCompletionRegion(editor, atLine) {
  const fence = findFenceRange(editor, atLine);
  if (fence) return { ...fence, kind: "fence" };
  const math = findMathRange(editor, atLine);
  if (math) return { ...math, kind: "math" };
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

// plugins/code-assist/src/templates-lang.js
var t = (label, detail, body) => ({ label, detail, body });
var JS = [
  t("for", "for \u5FAA\u73AF", "for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n	$0\n}"),
  t("forof", "for\u2026of \u904D\u5386", "for (const ${1:item} of ${2:items}) {\n	$0\n}"),
  t("foreach", "forEach \u904D\u5386", "${1:items}.forEach((${2:item}, ${3:i}) => {\n	$0\n});"),
  t("fun", "\u51FD\u6570\u58F0\u660E", "function ${1:name}(${2}) {\n	$0\n}"),
  t("arrow", "\u7BAD\u5934\u51FD\u6570", "const ${1:name} = (${2}) => {\n	$0\n};"),
  t("async", "async \u51FD\u6570", "async function ${1:name}(${2}) {\n	$0\n}"),
  t("await", "await", "await ${1:task}"),
  t("if", "if \u5224\u65AD", "if (${1:condition}) {\n	$0\n}"),
  t("ife", "if / else", "if (${1:condition}) {\n	$0\n} else {\n	\n}"),
  t("switch", "switch \u5206\u652F", "switch (${1:key}) {\n	case ${2:a}:\n		$0\n		break;\n	default:\n		break;\n}"),
  t("try", "try / catch", "try {\n	$0\n} catch (err) {\n	console.error(err);\n}"),
  t("tryf", "try / catch / finally", "try {\n	$0\n} catch (err) {\n	console.error(err);\n} finally {\n	\n}"),
  t("throw", "\u629B\u51FA\u9519\u8BEF", "throw new Error(`${1:message}`);"),
  t("promise", "Promise \u5305\u88C5", "new Promise((resolve, reject) => {\n	$0\n})"),
  t("all", "Promise.all \u5E76\u53D1", "const [${1:a}, ${2:b}] = await Promise.all([\n	${3:taskA}(),\n	${4:taskB}(),\n]);"),
  t("sleep", "\u5EF6\u65F6\u7B49\u5F85", "const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\nawait sleep(${1:1000});"),
  t("fetch", "fetch \u8BF7\u6C42 JSON", 'const res = await fetch("${1:url}");\nif (!res.ok) throw new Error(`HTTP \\${res.status}`);\nconst data = await res.json();'),
  t("post", "fetch POST JSON", 'const res = await fetch("${1:url}", {\n	method: "POST",\n	headers: { "Content-Type": "application/json" },\n	body: JSON.stringify(${2:payload}),\n});'),
  t("debounce", "\u9632\u6296", "function debounce(fn, wait = ${1:300}) {\n	let timer;\n	return (...args) => {\n		clearTimeout(timer);\n		timer = setTimeout(() => fn(...args), wait);\n	};\n}"),
  t("throttle", "\u8282\u6D41", "function throttle(fn, wait = ${1:300}) {\n	let last = 0;\n	return (...args) => {\n		const now = Date.now();\n		if (now - last < wait) return;\n		last = now;\n		fn(...args);\n	};\n}"),
  t("map", "\u6570\u7EC4 map", ".map((${1:item}) => ${2:item})"),
  t("filter", "\u6570\u7EC4 filter", ".filter((${1:item}) => ${2:item})"),
  t("reduce", "\u6570\u7EC4 reduce", ".reduce((acc, cur) => acc + cur, ${1:0})"),
  t("some", "some / every", "${1:items}.some((${2:x}) => ${3:cond})"),
  t("sort", "\u6392\u5E8F\uFF08\u4E0D\u6539\u539F\u6570\u7EC4\uFF09", "[...${1:items}].sort((a, b) => ${2:a} - ${3:b})"),
  t("unique", "\u6570\u7EC4\u53BB\u91CD", "[...new Set(${1:items})]"),
  t("entries", "Object.entries \u904D\u5386", "for (const [${1:key}, ${2:value}] of Object.entries(${3:obj})) {\n	$0\n}"),
  t("destructure", "\u89E3\u6784\u8D4B\u503C", "const { ${1:a}, ${2:b} = ${3:\u9ED8\u8BA4\u503C} } = ${4:obj};"),
  t("spread", "\u5C55\u5F00 / \u5408\u5E76\u5BF9\u8C61", "const merged = { ...${1:base}, ${2:key}: ${3:value} };"),
  t("optional", "\u53EF\u9009\u94FE + \u7A7A\u503C\u515C\u5E95", "${1:obj}?.${2:prop} ?? ${3:fallback}"),
  t("json", "JSON \u89E3\u6790", "const data = JSON.parse(${1:text});"),
  t("jsonstr", "JSON \u5E8F\u5217\u5316", "const text = JSON.stringify(${1:data}, null, 2);"),
  t("console", "console.log", "console.log(${1});"),
  t("table", "console.table", "console.table(${1:rows});"),
  t("class", "\u7C7B\u5B9A\u4E49", "class ${1:Name} {\n	constructor(${2}) {\n		$0\n	}\n}"),
  t("classfield", "\u7C7B\u5B57\u6BB5 + \u79C1\u6709\u65B9\u6CD5", "class ${1:Name} {\n	#${2:value} = ${3:0};\n\n	get ${2:value}() {\n		return this.#${2:value};\n	}\n}"),
  t("import", "import \u8BED\u53E5", 'import ${1:name} from "${2:module}";'),
  t("importdyn", "\u52A8\u6001 import", 'const mod = await import("${1:module}");'),
  t("export", "export default", "export default ${1};"),
  t("cjs", "CommonJS \u5BFC\u51FA", "module.exports = { ${1:name} };"),
  t("listener", "\u4E8B\u4EF6\u76D1\u542C", '${1:el}.addEventListener("${2:click}", (e) => {\n	$0\n});'),
  t("q", "querySelector", 'document.querySelector("${1:selector}")'),
  t("qall", "querySelectorAll \u904D\u5386", 'document.querySelectorAll("${1:selector}").forEach((el) => {\n	$0\n});'),
  t("domcreate", "\u521B\u5EFA DOM \u8282\u70B9", 'const el = document.createElement("${1:div}");\nel.className = "${2:cls}";\nel.textContent = ${3:"\u6587\u672C"};\n${4:parent}.append(el);'),
  t("local", "localStorage \u8BFB\u5199", 'localStorage.setItem("${1:key}", ${2:value});\nlocalStorage.getItem("${1:key}");'),
  t("timeout", "setTimeout", "setTimeout(() => {\n	$0\n}, ${1:1000});"),
  t("interval", "setInterval + \u6E05\u7406", "const timer = setInterval(() => {\n	$0\n}, ${1:1000});\n// clearInterval(timer);"),
  t("datefmt", "\u65E5\u671F\u683C\u5F0F\u5316", 'const pad = (n) => String(n).padStart(2, "0");\nconst now = new Date();\nconst stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;'),
  t("regex", "\u6B63\u5219\u5339\u914D", "const m = String(${1:text}).match(/${2:pattern}/g);"),
  t("tryparse", "\u5B89\u5168\u89E3\u6790\u6570\u5B57", 'const n = Number.parseFloat(${1:text});\nif (Number.isNaN(n)) throw new Error("\u4E0D\u662F\u6570\u5B57");'),
  t("nodehttp", "Node HTTP \u670D\u52A1", 'import http from "node:http";\n\nhttp.createServer((req, res) => {\n	res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });\n	res.end(JSON.stringify({ ok: true }));\n}).listen(${1:3000}, () => console.log("http://localhost:${1:3000}"));'),
  t("express", "Express \u8DEF\u7531", 'app.${1:get}("${2:/api/items}", async (req, res) => {\n	try {\n		const data = await ${3:load}();\n		res.json(data);\n	} catch (err) {\n		res.status(500).json({ error: String(err) });\n	}\n});'),
  t("nodefs", "\u8BFB\u6587\u4EF6\uFF08Node\uFF09", 'import { readFile } from "node:fs/promises";\n\nconst text = await readFile("${1:path}", "utf8");'),
  t("worker", "Web Worker \u9AA8\u67B6", 'const worker = new Worker(new URL("./${1:worker}.js", import.meta.url), { type: "module" });\nworker.onmessage = (e) => console.log(e.data);\nworker.postMessage(${2:payload});')
];
var TS = [
  t("interface", "interface \u5B9A\u4E49", "interface ${1:Name} {\n	${2:id}: ${3:string};\n	${4:count}?: number;\n}"),
  t("type", "type \u522B\u540D", "type ${1:Name} = {\n	${2:key}: ${3:string};\n};"),
  t("generic", "\u6CDB\u578B\u51FD\u6570", "function ${1:wrap}<T>(${2:value}: T): T {\n	$0\n	return ${2:value};\n}"),
  t("enum", "\u679A\u4E3E", 'enum ${1:Status} {\n	${2:Idle} = "idle",\n	${3:Done} = "done",\n}'),
  t("asconst", "as const \u5B57\u9762\u91CF", 'const ${1:roles} = [${2:"admin", "user"}] as const;\ntype ${3:Role} = (typeof ${1:roles})[number];'),
  t("utility", "\u5DE5\u5177\u7C7B\u578B", 'type ${1:Picked} = Pick<${2:Source}, "${3:a}" | "${4:b}">;'),
  t("satisfies", "satisfies \u6821\u9A8C", 'const ${1:config} = {\n	${2:mode}: "${3:dark}",\n} satisfies ${4:Config};'),
  t("reactfc", "React \u51FD\u6570\u7EC4\u4EF6", "type ${1:Props} = { ${2:title}: string };\n\nexport function ${3:Card}({ ${2:title} }: ${1:Props}) {\n	return <div>{${2:title}}</div>;\n}"),
  t("usestate", "useState", 'const [${1:value}, set${2:Value}] = useState<${3:string}>(${4:""});'),
  t("useeffect", "useEffect", "useEffect(() => {\n	$0\n	return () => {\n		// \u6E05\u7406\n	};\n}, [${1:deps}]);"),
  t("useref", "useRef", "const ${1:ref} = useRef<${2:HTMLDivElement}>(null);"),
  t("zod", "zod \u6821\u9A8C", "const ${1:Schema} = z.object({\n	${2:name}: z.string().min(1),\n	${3:age}: z.number().int().optional(),\n});\ntype ${1:Schema} = z.infer<typeof ${1:Schema}>;"),
  t("axios", "axios \u8BF7\u6C42", 'const { data } = await axios.${1:get}<${2:Item}[]>("${3:url}", { timeout: ${4:10000} });'),
  t("declare", "\u58F0\u660E\u6A21\u5757", 'declare module "${1:module}" {\n	export const ${2:name}: ${3:any};\n}')
];
var PY = [
  t("def", "\u51FD\u6570\u5B9A\u4E49", "def ${1:name}(${2}) -> ${3:None}:\n    $0"),
  t("async", "async \u51FD\u6570", "async def ${1:name}(${2}) -> ${3:None}:\n    $0"),
  t("class", "\u7C7B\u5B9A\u4E49", "class ${1:Name}:\n    def __init__(self, ${2}) -> None:\n        $0"),
  t("cls", "\u7EE7\u627F + super", "class ${1:Child}(${2:Base}):\n    def __init__(self, ${3:arg}) -> None:\n        super().__init__()\n        self.${3:arg} = ${3:arg}"),
  t("for", "for \u5FAA\u73AF", "for ${1:item} in ${2:items}:\n    $0"),
  t("forrange", "range \u5FAA\u73AF", "for ${1:i} in range(${2:0}, ${3:n}):\n    $0"),
  t("foreach", "enumerate \u904D\u5386", "for ${1:i}, ${2:item} in enumerate(${3:items}):\n    $0"),
  t("while", "while \u5FAA\u73AF", "while ${1:condition}:\n    $0"),
  t("if", "if \u5224\u65AD", "if ${1:condition}:\n    $0"),
  t("ife", "if / else", "if ${1:condition}:\n    $0\nelse:\n    "),
  t("elif", "if / elif / else", "if ${1:a}:\n    $0\nelif ${2:b}:\n    \nelse:\n    "),
  t("try", "try / except", "try:\n    $0\nexcept ${1:Exception} as e:\n    print(e)"),
  t("with", "with \u4E0A\u4E0B\u6587", "with ${1:open(path)} as ${2:f}:\n    $0"),
  t("main", "main \u5165\u53E3", 'if __name__ == "__main__":\n    $0'),
  t("print", "print", "print(${1})"),
  t("fstring", "f-string", 'print(f"${1:name}={${2:value}}")'),
  t("lambda", "lambda", "lambda ${1:x}: ${2:x}"),
  t("comp", "\u5217\u8868\u63A8\u5BFC\u5F0F", "[${1:x} for ${1:x} in ${2:items}]"),
  t("dictcomp", "\u5B57\u5178\u63A8\u5BFC\u5F0F", "{${1:k}: ${2:v} for ${1:k}, ${2:v} in ${3:items}}"),
  t("import", "import", "import ${1:module}"),
  t("from", "from\u2026import", "from ${1:module} import ${2:name}"),
  t("req", "requests \u8BF7\u6C42", 'resp = requests.get("${1:url}", timeout=${2:10})\nresp.raise_for_status()'),
  t("session", "\u5E26\u91CD\u8BD5\u7684 session", 'import requests\nfrom requests.adapters import HTTPAdapter\nfrom urllib3.util.retry import Retry\n\nsession = requests.Session()\nsession.mount("https://", HTTPAdapter(max_retries=Retry(total=3, backoff_factor=0.5)))\n'),
  t("argparse", "argparse \u9AA8\u67B6", 'parser = argparse.ArgumentParser()\nparser.add_argument("${1:--name}", default=${2:None})\nargs = parser.parse_args()'),
  t("dataclass", "dataclass", "@dataclass\nclass ${1:Item}:\n    ${2:name}: str\n    ${3:count}: int = 0"),
  t("pydantic", "pydantic \u6A21\u578B", "class ${1:Item}(BaseModel):\n    ${2:name}: str = Field(..., min_length=1)\n    ${3:count}: int = 0"),
  t("enum", "\u679A\u4E3E", 'class ${1:Status}(str, Enum):\n    ${2:IDLE} = "idle"\n    ${3:DONE} = "done"'),
  t("pathlib", "pathlib \u8DEF\u5F84", 'from pathlib import Path\n\npath = Path("${1:data}") / "${2:file.txt}"'),
  t("readtext", "\u8BFB\u6587\u672C", 'with open("${1:path}", encoding="utf-8") as f:\n    text = f.read()'),
  t("writejson", "\u5199 JSON", 'with open("${1:out.json}", "w", encoding="utf-8") as f:\n    json.dump(${2:data}, f, ensure_ascii=False, indent=2)'),
  t("csv", "\u8BFB CSV", 'import csv\n\nwith open("${1:data.csv}", encoding="utf-8") as f:\n    rows = list(csv.DictReader(f))'),
  t("pandas", "pandas \u8BFB\u8868", 'import pandas as pd\n\ndf = pd.read_csv("${1:data.csv}")\nprint(df.head())'),
  t("pandasx", "pandas \u5199\u51FA Excel", 'df.to_excel("${1:out.xlsx}", index=False)'),
  t("numpy", "numpy \u6570\u7EC4", "import numpy as np\n\narr = np.array(${1:[[1, 2], [3, 4]]}, dtype=float)"),
  t("matplotlib", "matplotlib \u753B\u56FE\uFF08\u542B\u4E2D\u6587\uFF09", 'import matplotlib.pyplot as plt\nplt.rcParams["font.sans-serif"] = ["Noto Sans CJK SC", "SimHei"]\nplt.rcParams["axes.unicode_minus"] = False\n\nplt.plot(${1:x}, ${2:y}, label="${3:\u66F2\u7EBF}")\nplt.xlabel("${4:x}")\nplt.ylabel("${5:y}")\nplt.legend()\nplt.tight_layout()\nplt.show()'),
  t("solveivp", "scipy \u89E3\u5FAE\u5206\u65B9\u7A0B", "from scipy.integrate import solve_ivp\n\ndef ode(t, y):\n    return [-${1:k} * y[0]]\n\nsol = solve_ivp(ode, [0, ${2:10}], [${3:1.0}], t_eval=np.linspace(0, ${2:10}, 200))"),
  t("logging", "logging \u914D\u7F6E", 'import logging\n\nlogging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")\nlog = logging.getLogger(__name__)'),
  t("pytest", "pytest \u7528\u4F8B", "def test_${1:case}():\n    assert ${2:actual} == ${3:expected}"),
  t("decorator", "\u88C5\u9970\u5668", "def ${1:deco}(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        $0\n        return fn(*args, **kwargs)\n    return wrapper"),
  t("generator", "\u751F\u6210\u5668", "def ${1:gen}(items):\n    for ${2:item} in items:\n        yield ${2:item}"),
  t("thread", "\u7EBF\u7A0B\u6C60", "from concurrent.futures import ThreadPoolExecutor\n\nwith ThreadPoolExecutor(max_workers=${1:4}) as pool:\n    results = list(pool.map(${2:func}, ${3:items}))"),
  t("ollama", "Ollama \u672C\u5730\u8C03\u7528", 'import requests\n\nresp = requests.post(\n    "${1:http://10.204.0.169:11434}/api/chat",\n    json={"model": "${2:qwen2.5:7b}", "messages": [{"role": "user", "content": "${3:\u4F60\u597D}"}], "stream": False},\n    timeout=120,\n)\nprint(resp.json()["message"]["content"])')
];
var BASH = [
  t("for", "for \u5FAA\u73AF", "for ${1:f} in ${2:*}; do\n  $0\ndone"),
  t("if", "if \u5224\u65AD", "if [ ${1:-f} ]; then\n  $0\nfi"),
  t("func", "\u51FD\u6570\u5B9A\u4E49", "${1:name}() {\n  $0\n}"),
  t("while", "while \u5FAA\u73AF", "while ${1:true}; do\n  $0\ndone"),
  t("case", "case \u5206\u652F", 'case ${1:"$1"} in\n  ${2:start})\n    $0\n    ;;\n  *)\n    ;;\nesac'),
  t("export", "export \u53D8\u91CF", 'export ${1:VAR}="${2:value}"'),
  t("set", "\u4E25\u683C\u6A21\u5F0F", "set -euo pipefail"),
  t("args", "\u53C2\u6570\u89E3\u6790", 'while [ $# -gt 0 ]; do\n  case "$1" in\n    ${1:--out}) shift; OUT="$1" ;;\n    *) echo "\u672A\u77E5\u53C2\u6570: $1"; exit 1 ;;\n  esac\n  shift\ndone'),
  t("trap", "\u6E05\u7406\u94A9\u5B50", 'cleanup() { ${1:rm -rf "$TMP"}; }\ntrap cleanup EXIT'),
  t("ifile", "\u6587\u4EF6\u5B58\u5728\u5224\u65AD", 'if [ -f "${1:path}" ]; then\n  $0\nfi'),
  t("read", "\u9010\u884C\u8BFB\u6587\u4EF6", 'while IFS= read -r line; do\n  $0\ndone < "${1:file}"'),
  t("curl", "curl \u8BF7\u6C42 JSON", "curl -sS -X ${1:GET} '${2:http://localhost:3000/api}' \\\\\n  -H 'Content-Type: application/json' \\\\\n  -d '${3:{}}'"),
  t("find", "find \u67E5\u627E", 'find ${1:.} -type f -name "${2:*.log}" -mtime -${3:7}'),
  t("sed", "sed \u66FF\u6362", "sed -i.bak 's/${1:old}/${2:new}/g' ${3:file}"),
  t("awk", "awk \u53D6\u5217", "awk -F'${1:,}' '{print \\$${2:1}}' ${3:file}"),
  t("grep", "grep \u9012\u5F52", 'grep -rn --include="${1:*.js}" "${2:keyword}" ${3:.}'),
  t("tar", "tar \u6253\u5305", "tar -czf ${1:backup}.tar.gz -C ${2:/path} ${3:dir}"),
  t("rsync", "rsync \u540C\u6B65", "rsync -avz --delete ${1:src/} ${2:user@host:/dst/}"),
  t("ssh", "ssh \u7AEF\u53E3\u8F6C\u53D1", "ssh -N -L ${1:8080}:localhost:${2:80} ${3:user@host}"),
  t("docker", "docker \u8FD0\u884C", "docker run -d --name ${1:app} -p ${2:8080}:${3:80} --restart unless-stopped ${4:image:tag}"),
  t("cron", "cron \u8868\u8FBE\u5F0F", 'crontab -l > /tmp/cron.bak\n(echo "${1:0 3 * * *} ${2:/path/to/task.sh}"; crontab -l) | crontab -'),
  t("port", "\u67E5\u7AEF\u53E3\u5360\u7528", "lsof -iTCP:${1:3000} -sTCP:LISTEN -n -P"),
  t("disk", "\u78C1\u76D8\u5360\u7528 Top", "du -sh * | sort -rh | head -n ${1:10}")
];
var PS1 = [
  t("param", "\u811A\u672C\u53C2\u6570", "param(\n  [Parameter(Mandatory = \\$true)][string]\\$${1:Path},\n  [int]\\$${2:Count} = 10\n)"),
  t("foreach", "foreach \u5FAA\u73AF", "foreach (\\$${1:item} in \\$${2:items}) {\n  $0\n}"),
  t("func", "\u51FD\u6570", "function ${1:Name} {\n  param(\\$${2:Arg})\n  $0\n}"),
  t("try", "try / catch", "try {\n  $0\n} catch {\n  Write-Error \\$_.Exception.Message\n}"),
  t("rest", "Invoke-RestMethod", 'Invoke-RestMethod -Uri "${1:https://api.example.com}" -Method ${2:Get} -Headers @{ Authorization = "Bearer \\$${3:token}" }'),
  t("gci", "\u904D\u5386\u76EE\u5F55", 'Get-ChildItem -Path "${1:.}" -Recurse -File | Where-Object { \\$_.Length -gt ${2:10MB} }'),
  t("service", "\u91CD\u542F\u670D\u52A1", 'Restart-Service -Name "${1:Spooler}" -Force'),
  t("csv", "\u5BFC\u51FA CSV", 'Import-Csv "${1:in.csv}" | Where-Object { \\$_.${2:Status} -eq "${3:OK}" } | Export-Csv -NoTypeInformation -Encoding UTF8 "${4:out.csv}"')
];
var GO = [
  t("func", "\u51FD\u6570", "func ${1:name}(${2}) ${3:error} {\n	$0\n}"),
  t("iferr", "\u9519\u8BEF\u5904\u7406", "if err != nil {\n	return ${1:err}\n}"),
  t("struct", "\u7ED3\u6784\u4F53", "type ${1:Name} struct {\n	${2:Field} ${3:string}\n}"),
  t("for", "for \u5FAA\u73AF", "for ${1:i} := 0; ${1:i} < ${2:n}; ${1:i}++ {\n	$0\n}"),
  t("range", "for range", "for ${1:k}, ${2:v} := range ${3:m} {\n	$0\n}"),
  t("method", "\u65B9\u6CD5", "func (${1:r} *${2:Type}) ${3:Name}(${4}) ${5:error} {\n	$0\n}"),
  t("goroutine", "goroutine + WaitGroup", "var wg sync.WaitGroup\nwg.Add(1)\ngo func() {\n	defer wg.Done()\n	$0\n}()\nwg.Wait()"),
  t("chan", "channel", "ch := make(chan ${1:string}, ${2:1})\ngo func() { ch <- ${3:value} }()\nv := <-ch"),
  t("defer", "defer + recover", 'defer func() {\n	if r := recover(); r != nil {\n		log.Printf("panic: %v", r)\n	}\n}()'),
  t("http", "HTTP \u670D\u52A1", 'http.HandleFunc("/${1:api}", func(w http.ResponseWriter, r *http.Request) {\n	w.Header().Set("Content-Type", "application/json; charset=utf-8")\n	json.NewEncoder(w).Encode(${2:data})\n})\nlog.Fatal(http.ListenAndServe(":${3:8080}", nil))'),
  t("json", "JSON \u5E8F\u5217\u5316", "b, err := json.Marshal(${1:data})\nif err != nil {\n	return err\n}"),
  t("context", "context \u8D85\u65F6", "ctx, cancel := context.WithTimeout(context.Background(), ${1:5}*time.Second)\ndefer cancel()"),
  t("test", "\u5355\u5143\u6D4B\u8BD5", 'func Test${1:Name}(t *testing.T) {\n	got := ${2:Call}()\n	if got != ${3:want} {\n		t.Fatalf("got %v, want %v", got, ${3:want})\n	}\n}'),
  t("interface", "\u63A5\u53E3", "type ${1:Reader} interface {\n	${2:Read}(p []byte) (int, error)\n}")
];
var RUST = [
  t("fn", "\u51FD\u6570", "fn ${1:name}(${2}) -> ${3:()} {\n	$0\n}"),
  t("match", "match", "match ${1:value} {\n	${2:pattern} => ${3:result},\n	_ => ${4:default},\n}"),
  t("let", "let \u7ED1\u5B9A", "let ${1:mut x} = ${2:value};"),
  t("struct", "\u7ED3\u6784\u4F53", "struct ${1:Name} {\n	${2:field}: ${3:String},\n}"),
  t("impl", "impl \u65B9\u6CD5", "impl ${1:Name} {\n	pub fn ${2:new}(${3}) -> Self {\n		Self { ${4:field}: ${5:default} }\n	}\n}"),
  t("result", "Result \u9519\u8BEF\u4F20\u64AD", 'fn ${1:load}() -> Result<${2:String}, Box<dyn std::error::Error>> {\n	let text = std::fs::read_to_string("${3:path}")?;\n	Ok(text)\n}'),
  t("option", "Option \u5904\u7406", "let ${1:value} = ${2:opt}.unwrap_or_else(|| ${3:\u9ED8\u8BA4\u503C});"),
  t("for", "for \u5FAA\u73AF", "for ${1:item} in ${2:items} {\n	$0\n}"),
  t("vec", "Vec \u6784\u9020", "let mut ${1:items}: Vec<${2:String}> = Vec::new();\n${1:items}.push(${3:value});"),
  t("print", "println \u683C\u5F0F\u5316", 'println!("${1:value} = {}", ${1:value});'),
  t("test", "\u5355\u5143\u6D4B\u8BD5", "#[cfg(test)]\nmod tests {\n	use super::*;\n\n	#[test]\n	fn ${1:works}() {\n		assert_eq!(${2:actual}, ${3:expected});\n	}\n}"),
  t("tokio", "tokio main", "#[tokio::main]\nasync fn main() -> anyhow::Result<()> {\n	$0\n	Ok(())\n}")
];
var JAVA = [
  t("main", "main \u65B9\u6CD5", "public static void main(String[] args) {\n	$0\n}"),
  t("class", "\u7C7B", "public class ${1:Name} {\n	public ${1:Name}() {\n		$0\n	}\n}"),
  t("for", "for \u5FAA\u73AF", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n	$0\n}"),
  t("foreach", "\u589E\u5F3A for", "for (${1:String} ${2:item} : ${3:items}) {\n	$0\n}"),
  t("try", "try / catch", "try {\n	$0\n} catch (Exception e) {\n	e.printStackTrace();\n}"),
  t("tryres", "try-with-resources", "try (var ${1:reader} = ${2:open}()) {\n	$0\n}"),
  t("list", "List \u521D\u59CB\u5316", "List<${1:String}> ${2:items} = new ArrayList<>();\n${2:items}.add(${3:value});"),
  t("map", "Map \u904D\u5386", "for (Map.Entry<${1:String}, ${2:Integer}> e : ${3:map}.entrySet()) {\n	$0\n}"),
  t("stream", "Stream \u5904\u7406", "${1:items}.stream()\n	.filter(${2:x} -> ${3:cond})\n	.map(${4:x} -> ${5:x})\n	.collect(Collectors.toList());"),
  t("interface", "\u63A5\u53E3", "public interface ${1:Service} {\n	${2:String} ${3:run}(${4});\n}"),
  t("enum", "\u679A\u4E3E", "public enum ${1:Status} {\n	${2:IDLE}, ${3:DONE}\n}"),
  t("lambda", "Lambda / \u51FD\u6570\u5F0F\u63A5\u53E3", "Function<${1:String}, ${2:Integer}> ${3:fn} = ${4:s} -> ${5:s.length()};"),
  t("spring", "Spring Controller", '@RestController\n@RequestMapping("/api/${1:items}")\npublic class ${2:ItemController} {\n	@GetMapping\n	public List<${3:Item}> list() {\n		return ${4:service}.findAll();\n	}\n}'),
  t("jdbc", "JDBC \u67E5\u8BE2", 'try (Connection conn = DriverManager.getConnection(url, user, pass);\n     PreparedStatement ps = conn.prepareStatement("SELECT * FROM ${1:table} WHERE id = ?")) {\n	ps.setLong(1, ${2:id});\n	try (ResultSet rs = ps.executeQuery()) {\n		$0\n	}\n}'),
  t("junit", "JUnit \u7528\u4F8B", "@Test\nvoid ${1:works}() {\n	assertEquals(${2:expected}, ${3:actual});\n}")
];
var CS = [
  t("class", "\u7C7B + \u5C5E\u6027", 'public class ${1:Name}\n{\n	public ${2:string} ${3:Title} { get; set; } = ${4:""};\n}'),
  t("async", "async \u65B9\u6CD5", "public async Task<${1:string}> ${2:Load}Async()\n{\n	$0\n}"),
  t("linq", "LINQ \u67E5\u8BE2", "var ${1:items} = ${2:source}\n	.Where(x => ${3:cond})\n	.Select(x => ${4:x})\n	.ToList();"),
  t("try", "try / catch", "try\n{\n	$0\n}\ncatch (Exception ex)\n{\n	Console.WriteLine(ex.Message);\n}"),
  t("unity", "Unity \u751F\u547D\u5468\u671F", "private void Start()\n{\n	$0\n}\n\nprivate void Update()\n{\n	\n}"),
  t("debug", "Debug.Log", 'Debug.Log(${1:"message"});'),
  t("event", "\u4E8B\u4EF6\u8BA2\u9605", "${1:button}.Click += On${2:Click};\n\nprivate void On${2:Click}(object sender, EventArgs e)\n{\n	$0\n}")
];
var KOTLIN = [
  t("fun", "\u51FD\u6570", "fun ${1:name}(${2}): ${3:Unit} {\n	$0\n}"),
  t("class", "\u7C7B", "class ${1:Name}(${2:val value: String}) {\n	$0\n}"),
  t("data", "data class", "data class ${1:Item}(\n	val ${2:id}: Long,\n	val ${3:name}: String,\n)"),
  t("when", "when \u5206\u652F", "when (${1:value}) {\n	${2:1} -> ${3:one}()\n	else -> ${4:other}()\n}"),
  t("for", "for \u5FAA\u73AF", "for (${1:item} in ${2:items}) {\n	$0\n}"),
  t("coroutine", "\u534F\u7A0B", "viewModelScope.launch {\n	val data = withContext(Dispatchers.IO) { ${1:repo.load()} }\n	$0\n}"),
  t("android", "Activity onCreate", "override fun onCreate(savedInstanceState: Bundle?) {\n	super.onCreate(savedInstanceState)\n	setContentView(R.layout.${1:activity_main})\n	$0\n}")
];
var SWIFT = [
  t("func", "\u51FD\u6570", "func ${1:name}(${2:_ value: String}) -> ${3:Void} {\n	$0\n}"),
  t("guard", "guard \u65E9\u9000\u51FA", "guard let ${1:value} = ${2:optional} else {\n	return\n}"),
  t("iflet", "if let \u89E3\u5305", "if let ${1:value} = ${2:optional} {\n	$0\n}"),
  t("struct", "\u7ED3\u6784\u4F53", "struct ${1:Name} {\n	let ${2:id}: Int\n	var ${3:title}: String\n}"),
  t("class", "\u7C7B", "final class ${1:Name} {\n	init(${2}) {\n		$0\n	}\n}"),
  t("swiftui", "SwiftUI \u89C6\u56FE", "struct ${1:ContentView}: View {\n	var body: some View {\n		VStack {\n			$0\n		}\n	}\n}"),
  t("urlsession", "URLSession \u8BF7\u6C42", 'let url = URL(string: "${1:https://api.example.com}")!\nlet (data, _) = try await URLSession.shared.data(from: url)'),
  t("do", "do / catch", "do {\n	$0\n} catch {\n	print(error)\n}")
];
var PHP = [
  t("func", "\u51FD\u6570", "function ${1:name}(${2}) {\n	$0\n}"),
  t("class", "\u7C7B", "class ${1:Name} {\n	public function __construct(private string \\$${2:value}) {}\n}"),
  t("foreach", "foreach", "foreach (\\$${1:items} as \\$${2:key} => \\$${3:value}) {\n	$0\n}"),
  t("pdo", "PDO \u67E5\u8BE2", '\\$stmt = \\$pdo->prepare("SELECT * FROM ${1:table} WHERE id = ?");\n\\$stmt->execute([\\$${2:id}]);\n\\$rows = \\$stmt->fetchAll(PDO::FETCH_ASSOC);'),
  t("json", "JSON \u8FD4\u56DE", 'header("Content-Type: application/json; charset=utf-8");\necho json_encode(${1:\\$data}, JSON_UNESCAPED_UNICODE);')
];
var RUBY = [
  t("def", "\u65B9\u6CD5", "def ${1:name}(${2})\n  $0\nend"),
  t("class", "\u7C7B", "class ${1:Name}\n  def initialize(${2})\n    @${3:value} = ${3:value}\n  end\nend"),
  t("each", "each \u904D\u5386", "${1:items}.each do |${2:item}|\n  $0\nend"),
  t("block", "yield \u5757", "def ${1:wrap}\n  yield(${2:value})\nend"),
  t("begin", "begin / rescue", "begin\n  $0\nrescue StandardError => e\n  warn e.message\nend")
];
var LUA = [
  t("func", "\u51FD\u6570", "local function ${1:name}(${2})\n	$0\nend"),
  t("for", "\u6570\u503C for", "for ${1:i} = 1, ${2:n} do\n	$0\nend"),
  t("foreach", "\u6CDB\u578B for", "for ${1:k}, ${2:v} in pairs(${3:tbl}) do\n	$0\nend"),
  t("table", "\u8868\u6784\u9020", "local ${1:tbl} = {\n	${2:key} = ${3:value},\n}"),
  t("if", "if \u5224\u65AD", "if ${1:cond} then\n	$0\nend")
];
var R = [
  t("vector", "\u5411\u91CF", "${1:x} <- c(${2:1, 2, 3})"),
  t("df", "\u6570\u636E\u6846", 'df <- data.frame(\n  ${1:name} = c(${2:"a", "b"}),\n  ${3:value} = c(${4:1, 2})\n)'),
  t("read", "\u8BFB CSV", 'df <- read.csv("${1:data.csv}", fileEncoding = "UTF-8")'),
  t("ggplot", "ggplot \u753B\u56FE", "library(ggplot2)\nggplot(df, aes(x = ${1:x}, y = ${2:y})) +\n  geom_${3:point}() +\n  theme_minimal()"),
  t("lm", "\u7EBF\u6027\u56DE\u5F52", "fit <- lm(${1:y} ~ ${2:x}, data = df)\nsummary(fit)"),
  t("for", "for \u5FAA\u73AF", "for (${1:i} in seq_along(${2:x})) {\n  $0\n}"),
  t("func", "\u51FD\u6570", "${1:name} <- function(${2}) {\n  $0\n}")
];
var JULIA = [
  t("function", "\u51FD\u6570", "function ${1:name}(${2})\n    $0\nend"),
  t("for", "for \u5FAA\u73AF", "for ${1:i} in ${2:1:n}\n    $0\nend"),
  t("array", "\u6570\u7EC4", "${1:a} = [${2:1.0, 2.0, 3.0}]"),
  t("plot", "Plots \u753B\u56FE", 'using Plots\nplot(${1:x}, ${2:y}, label = "${3:\u66F2\u7EBF}", xlabel = "${4:x}", ylabel = "${5:y}")'),
  t("ode", "DifferentialEquations", "using DifferentialEquations\n\nfunction f!(du, u, p, t)\n    du[1] = ${1:-p[1] * u[1]}\nend\nprob = ODEProblem(f!, [${2:1.0}], (0.0, ${3:10.0}), [${4:0.5}])\nsol = solve(prob)")
];
var DART = [
  t("widget", "StatelessWidget", "class ${1:Card} extends StatelessWidget {\n	const ${1:Card}({super.key});\n\n	@override\n	Widget build(BuildContext context) {\n		return ${2:Container}();\n	}\n}"),
  t("state", "StatefulWidget", "class ${1:Page} extends StatefulWidget {\n	const ${1:Page}({super.key});\n\n	@override\n	State<${1:Page}> createState() => _${1:Page}State();\n}\n\nclass _${1:Page}State extends State<${1:Page}> {\n	@override\n	Widget build(BuildContext context) {\n		return ${2:Scaffold}();\n	}\n}"),
  t("listview", "ListView.builder", 'ListView.builder(\n	itemCount: ${1:items.length},\n	itemBuilder: (context, i) => ${2:ListTile(title: Text("\\${${1:items}[i]}"))},\n)'),
  t("async", "async \u8BF7\u6C42", 'final res = await http.get(Uri.parse("${1:url}"));\nif (res.statusCode != 200) throw Exception("HTTP \\${res.statusCode}");')
];

// plugins/code-assist/src/templates-web.js
var t2 = (label, detail, body) => ({ label, detail, body });
var HTML = [
  t2("html5", "HTML5 \u9AA8\u67B6", '<!doctype html>\n<html lang="zh-CN">\n<head>\n	<meta charset="utf-8" />\n	<meta name="viewport" content="width=device-width, initial-scale=1" />\n	<title>${1:\u6807\u9898}</title>\n</head>\n<body>\n	$0\n</body>\n</html>'),
  t2("div", "div \u5BB9\u5668", '<div class="${1:wrap}">\n	$0\n</div>'),
  t2("a", "\u94FE\u63A5", '<a href="${1:url}" target="_blank" rel="noopener">${2:text}</a>'),
  t2("img", "\u56FE\u7247", '<img src="${1:url}" alt="${2:alt}" loading="lazy" />'),
  t2("video", "\u89C6\u9891\uFF08\u672C\u5730 / \u76F4\u94FE\uFF09", '<video src="${1:video.mp4}" controls preload="metadata" poster="${2:\u5C01\u9762.jpg}" style="width:100%;max-width:${3:960}px;border-radius:8px">\n	\u4F60\u7684\u6D4F\u89C8\u5668\u4E0D\u652F\u6301 video \u6807\u7B7E\u3002\n</video>'),
  t2("videosrc", "\u89C6\u9891 + \u591A\u683C\u5F0F source", '<video controls preload="metadata" style="width:100%">\n	<source src="${1:video.webm}" type="video/webm" />\n	<source src="${2:video.mp4}" type="video/mp4" />\n	<track kind="subtitles" src="${3:sub.vtt}" srclang="zh" label="\u4E2D\u6587" default />\n</video>'),
  t2("audio", "\u97F3\u9891", '<audio src="${1:audio.mp3}" controls preload="metadata"></audio>'),
  t2("picture", "\u54CD\u5E94\u5F0F\u56FE\u7247 picture", '<picture>\n	<source srcset="${1:image.avif}" type="image/avif" />\n	<source srcset="${2:image.webp}" type="image/webp" />\n	<img src="${3:image.jpg}" alt="${4:\u8BF4\u660E}" loading="lazy" />\n</picture>'),
  t2("figure", "\u56FE\u7247 + \u56FE\u6CE8", '<figure>\n	<img src="${1:url}" alt="${2:\u8BF4\u660E}" loading="lazy" />\n	<figcaption>${3:\u56FE\u6CE8}</figcaption>\n</figure>'),
  t2("details", "\u6298\u53E0\u5757 details", "<details>\n	<summary>${1:\u70B9\u5F00\u67E5\u770B}</summary>\n	$0\n</details>"),
  t2("dialog", "dialog \u5F39\u7A97", '<dialog id="${1:dlg}">\n	<form method="dialog">\n		<p>${2:\u5185\u5BB9}</p>\n		<button value="ok">\u786E\u5B9A</button>\n	</form>\n</dialog>\n<button onclick="document.getElementById(\'${1:dlg}\').showModal()">\u6253\u5F00</button>'),
  t2("table", "\u8868\u683C", "<table>\n	<thead>\n		<tr><th>${1:\u5217}</th></tr>\n	</thead>\n	<tbody>\n		<tr><td>$0</td></tr>\n	</tbody>\n</table>"),
  t2("form", "\u8868\u5355", '<form action="${1:/submit}" method="post">\n	<label>${2:\u540D\u79F0}<input type="text" name="${3:name}" required /></label>\n	<button type="submit">\u63D0\u4EA4</button>\n</form>'),
  t2("input", "\u8F93\u5165\u6846\u7EC4", '<input type="${1:text}" name="${2:name}" placeholder="${3:\u8BF7\u8F93\u5165}" />'),
  t2("select", "\u4E0B\u62C9\u9009\u62E9", '<select name="${1:name}">\n	<option value="${2:a}">${3:\u9009\u9879 A}</option>\n	<option value="${4:b}">${5:\u9009\u9879 B}</option>\n</select>'),
  t2("textarea", "\u591A\u884C\u6587\u672C", '<textarea name="${1:content}" rows="${2:6}" placeholder="${3:\u8BF7\u8F93\u5165}"></textarea>'),
  t2("ul", "\u5217\u8868", "<ul>\n	<li>${1:item}</li>\n</ul>"),
  t2("layout", "\u8BED\u4E49\u5E03\u5C40", "<header>${1:\u9875\u5934}</header>\n<nav>${2:\u5BFC\u822A}</nav>\n<main>\n	$0\n</main>\n<footer>${3:\u9875\u811A}</footer>"),
  t2("script", "script \u6807\u7B7E", '<script src="${1:app.js}" defer></script>'),
  t2("module", "ES module \u811A\u672C", '<script type="module">\n	import { ${1:init} } from "./${2:app.js}";\n	${1:init}();\n</script>'),
  t2("style", "\u5185\u8054 style", "<style>\n	${1:.wrap} {\n		$0\n	}\n</style>"),
  t2("svg", "\u5185\u8054 SVG", '<svg viewBox="0 0 ${1:100} ${2:100}" width="${1:100}" height="${2:100}" xmlns="http://www.w3.org/2000/svg">\n	$0\n</svg>'),
  t2("canvas", "canvas", '<canvas id="${1:cv}" width="${2:800}" height="${3:450}"></canvas>')
];
var CSS = [
  t2("flex", "flex \u5C45\u4E2D", "display: flex;\nalign-items: center;\njustify-content: center;"),
  t2("flexbetween", "\u4E24\u7AEF\u5BF9\u9F50", "display: flex;\nalign-items: center;\njustify-content: space-between;\ngap: ${1:12}px;"),
  t2("flexcol", "\u7EB5\u5411 flex", "display: flex;\nflex-direction: column;\ngap: ${1:12}px;"),
  t2("grid", "grid \u5E03\u5C40", "display: grid;\ngrid-template-columns: repeat(${1:3}, 1fr);\ngap: ${2:16px};"),
  t2("gridauto", "\u81EA\u9002\u5E94\u7F51\u683C", "display: grid;\ngrid-template-columns: repeat(auto-fit, minmax(${1:240px}, 1fr));\ngap: ${2:16px};"),
  t2("center", "\u7EDD\u5BF9\u5C45\u4E2D", "position: absolute;\ntop: 50%;\nleft: 50%;\ntransform: translate(-50%, -50%);"),
  t2("sticky", "\u5438\u9876", "position: sticky;\ntop: ${1:0};\nz-index: ${2:10};"),
  t2("var", "CSS \u53D8\u91CF", "var(--${1:color})"),
  t2("theme", "\u4E3B\u9898\u53D8\u91CF", ":root {\n	--${1:bg}: ${2:#ffffff};\n	--${3:text}: ${4:#1f2328};\n}\n\n@media (prefers-color-scheme: dark) {\n	:root {\n		--${1:bg}: ${5:#16181d};\n	}\n}"),
  t2("media", "\u5A92\u4F53\u67E5\u8BE2", "@media (max-width: ${1:768px}) {\n	$0\n}"),
  t2("container", "\u5BB9\u5668\u67E5\u8BE2", "@container (min-width: ${1:480px}) {\n	$0\n}"),
  t2("ellipsis", "\u5355\u884C\u7701\u7565", "overflow: hidden;\nwhite-space: nowrap;\ntext-overflow: ellipsis;"),
  t2("clamp", "\u591A\u884C\u7701\u7565", "display: -webkit-box;\n-webkit-line-clamp: ${1:2};\n-webkit-box-orient: vertical;\noverflow: hidden;"),
  t2("fluid", "\u6D41\u5F0F\u5B57\u53F7 clamp", "font-size: clamp(${1:14px}, ${2:1.2vw} + ${3:10px}, ${4:20px});"),
  t2("aspect", "\u56FA\u5B9A\u6BD4\u4F8B", "aspect-ratio: ${1:16} / ${2:9};"),
  t2("objectfit", "\u56FE\u7247\u88C1\u5207\u586B\u5145", "width: 100%;\nheight: ${1:200px};\nobject-fit: cover;\nobject-position: center;"),
  t2("anim", "\u5173\u952E\u5E27\u52A8\u753B", "@keyframes ${1:fade} {\n	from { opacity: 0; transform: translateY(${2:8px}); }\n	to { opacity: 1; transform: none; }\n}\n\n.${3:box} {\n	animation: ${1:fade} ${4:0.3}s ease-out both;\n}"),
  t2("transition", "\u8FC7\u6E21", "transition: ${1:all} ${2:0.2}s ${3:ease};"),
  t2("glass", "\u73BB\u7483\u62DF\u6001", "background: rgba(255, 255, 255, 0.08);\nbackdrop-filter: blur(${1:12}px);\nborder: 1px solid rgba(255, 255, 255, 0.16);\nborder-radius: ${2:12}px;"),
  t2("gradient", "\u6E10\u53D8\u80CC\u666F", "background: linear-gradient(${1:135}deg, ${2:#4f46e5} 0%, ${3:#06b6d4} 100%);"),
  t2("textgradient", "\u6587\u5B57\u6E10\u53D8", "background: linear-gradient(90deg, ${1:#4f46e5}, ${2:#06b6d4});\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent;"),
  t2("card", "\u5361\u7247\u9634\u5F71", "border-radius: ${1:12}px;\nbox-shadow: 0 ${2:8}px ${3:24}px rgba(0, 0, 0, 0.12);"),
  t2("scrollbar", "\u81EA\u5B9A\u4E49\u6EDA\u52A8\u6761", "::-webkit-scrollbar { width: ${1:8}px; }\n::-webkit-scrollbar-thumb { background: ${2:rgba(0,0,0,.25)}; border-radius: 999px; }\n::-webkit-scrollbar-track { background: transparent; }"),
  t2("hidescroll", "\u9690\u85CF\u6EDA\u52A8\u6761", "scrollbar-width: none;\n-ms-overflow-style: none;\n&::-webkit-scrollbar { display: none; }"),
  t2("snap", "\u6EDA\u52A8\u5438\u9644", "display: flex;\noverflow-x: auto;\nscroll-snap-type: x mandatory;\n> * { scroll-snap-align: start; flex: 0 0 ${1:80%}; }"),
  t2("print", "\u6253\u5370\u6837\u5F0F", "@media print {\n	.${1:no-print} { display: none !important; }\n	body { background: #fff; }\n}")
];
var MERMAID = [
  t2("flow", "\u6D41\u7A0B\u56FE", "flowchart ${1:LR}\n	${2:A}[${3:\u5F00\u59CB}] --> ${4:B}{${5:\u5224\u65AD?}}\n	${4:B} -->|\u662F| ${6:C}[${7:\u5904\u7406}]\n	${4:B} -->|\u5426| ${8:D}[${9:\u7ED3\u675F}]"),
  t2("seq", "\u65F6\u5E8F\u56FE", "sequenceDiagram\n	participant ${1:\u7528\u6237}\n	participant ${2:\u670D\u52A1}\n	${1:\u7528\u6237}->>${2:\u670D\u52A1}: ${3:\u8BF7\u6C42}\n	${2:\u670D\u52A1}-->>${1:\u7528\u6237}: ${4:\u54CD\u5E94}"),
  t2("class", "\u7C7B\u56FE", "classDiagram\n	class ${1:Name} {\n		+${2:String} ${3:field}\n		+${4:method}() ${5:void}\n	}\n	${1:Name} <|-- ${6:Child}"),
  t2("er", "ER \u56FE", "erDiagram\n	${1:USER} ||--o{ ${2:ORDER} : ${3:\u4E0B\u5355}\n	${1:USER} {\n		int id PK\n		string name\n	}"),
  t2("state", "\u72B6\u6001\u56FE", "stateDiagram-v2\n	[*] --> ${1:\u5F85\u5904\u7406}\n	${1:\u5F85\u5904\u7406} --> ${2:\u8FDB\u884C\u4E2D}: ${3:\u5F00\u59CB}\n	${2:\u8FDB\u884C\u4E2D} --> [*]: ${4:\u5B8C\u6210}"),
  t2("gantt", "\u7518\u7279\u56FE", "gantt\n	dateFormat YYYY-MM-DD\n	title ${1:\u9879\u76EE\u8BA1\u5212}\n	section ${2:\u9636\u6BB5\u4E00}\n	${3:\u9700\u6C42} :a1, ${4:2026-01-01}, ${5:5d}\n	${6:\u5F00\u53D1} :after a1, ${7:10d}"),
  t2("mind", "\u601D\u7EF4\u5BFC\u56FE", "mindmap\n	root((${1:\u4E3B\u9898}))\n		${2:\u5206\u652F\u4E00}\n			${3:\u5B50\u9879}\n		${4:\u5206\u652F\u4E8C}"),
  t2("timeline", "\u65F6\u95F4\u7EBF", "timeline\n	title ${1:\u9879\u76EE\u5386\u7A0B}\n	${2:2025} : ${3:\u7ACB\u9879}\n	${4:2026} : ${5:\u4E0A\u7EBF}")
];
var YAML = [
  t2("key", "\u952E\u503C\u5BF9", "${1:key}: ${2:value}"),
  t2("list", "\u5217\u8868", "${1:items}:\n	- ${2:first}\n	- ${3:second}"),
  t2("obj", "\u5D4C\u5957\u5BF9\u8C61", '${1:service}:\n	image: ${2:nginx:latest}\n	ports:\n		- "${3:8080:80}"'),
  t2("anchor", "\u951A\u70B9\u590D\u7528", "${1:defaults}: &${2:base}\n	${3:timeout}: 10\n\n${4:prod}:\n	<<: *${2:base}"),
  t2("multiline", "\u591A\u884C\u6587\u672C", "${1:script}: |\n	echo one\n	echo two")
];
var JSON2 = [
  t2("obj", "\u5BF9\u8C61", '{\n	"${1:key}": ${2:"value"}\n}'),
  t2("arr", "\u6570\u7EC4", '[\n	{\n		"${1:id}": ${2:1}\n	}\n]'),
  t2("nested", "\u5D4C\u5957\u5BF9\u8C61", '{\n	"${1:name}": "${2:demo}",\n	"${3:items}": [\n		{ "id": ${4:1} }\n	]\n}')
];
var TOML = [
  t2("table", "\u8868", '[${1:package}]\n${2:name} = "${3:demo}"'),
  t2("key", "\u952E\u503C", '${1:key} = ${2:"value"}'),
  t2("array", "\u6570\u7EC4\u8868", '[[${1:items}]]\n${2:name} = "${3:a}"')
];
var DOCKER = [
  t2("from", "\u57FA\u7840\u955C\u50CF", "FROM ${1:node:20-alpine}"),
  t2("workdir", "\u5DE5\u4F5C\u76EE\u5F55", "WORKDIR /${1:app}"),
  t2("copy", "\u590D\u5236\u6587\u4EF6", "COPY ${1:package*.json} ./"),
  t2("run", "\u5B89\u88C5\u4F9D\u8D56", "RUN ${1:npm ci --omit=dev}"),
  t2("expose", "\u66B4\u9732\u7AEF\u53E3", "EXPOSE ${1:8080}"),
  t2("cmd", "\u542F\u52A8\u547D\u4EE4", 'CMD ["${1:node}", "${2:server.js}"]'),
  t2("compose", "Compose \u670D\u52A1", 'services:\n	${1:app}:\n		build: .\n		ports:\n			- "${2:8080:8080}"\n		restart: unless-stopped'),
  t2("ignore", "\u591A\u9636\u6BB5\u6784\u5EFA", "FROM ${1:node:20} AS build\nWORKDIR /app\nCOPY . .\nRUN ${2:npm ci && npm run build}\n\nFROM ${3:nginx:alpine}\nCOPY --from=build /app/${4:dist} /usr/share/nginx/html")
];
var MAKE = [
  t2("target", "\u76EE\u6807", "${1:build}: ${2:deps}\n	${3:command}"),
  t2("var", "\u53D8\u91CF", "${1:CC} := ${2:gcc}\n${3:CFLAGS} := -O2 -Wall"),
  t2("phony", "\u4F2A\u76EE\u6807", ".PHONY: ${1:clean}\n${1:clean}:\n	${2:rm -rf build}"),
  t2("pattern", "\u6A21\u5F0F\u89C4\u5219", "%.${1:o}: %.${2:c}\n	$(${3:CC}) -c $< -o $@")
];
var GIT = [
  t2("commit", "\u63D0\u4EA4", 'git add -A && git commit -m "${1:feat}: ${2:\u8BF4\u660E}"'),
  t2("undo", "\u64A4\u9500\u4E0A\u6B21\u63D0\u4EA4\uFF08\u4FDD\u7559\u6539\u52A8\uFF09", "git reset --soft HEAD~1"),
  t2("amend", "\u8FFD\u52A0\u5230\u4E0A\u6B21\u63D0\u4EA4", "git commit --amend --no-edit"),
  t2("branch", "\u5EFA\u5E76\u5207\u5206\u652F", "git switch -c ${1:feature/xxx}"),
  t2("stash", "\u6682\u5B58 / \u6062\u590D", 'git stash push -m "${1:wip}"\ngit stash pop'),
  t2("log", "\u56FE\u5F62\u5316\u65E5\u5FD7", "git log --oneline --graph --decorate -n ${1:20}"),
  t2("tag", "\u6253\u6807\u7B7E\u5E76\u63A8\u9001", "git tag ${1:1.3.0}\ngit push origin ${1:1.3.0}"),
  t2("clean", "\u4E22\u5F03\u5DE5\u4F5C\u533A\u6539\u52A8", "git restore ${1:.}")
];

// plugins/code-assist/src/templates-domain.js
var t3 = (label, detail, body) => ({ label, detail, body });
var MATH = [
  t3("frac", "\u5206\u5F0F", "\\frac{${1:a}}{${2:b}}"),
  t3("dfrac", "\u5927\u5206\u5F0F", "\\dfrac{${1:numerator}}{${2:denominator}}"),
  t3("sqrt", "\u6839\u53F7", "\\sqrt{${1:x}}"),
  t3("sqrtn", "n \u6B21\u6839", "\\sqrt[${1:3}]{${2:x}}"),
  t3("pow", "\u4E0A\u6807 / \u5E42", "${1:x}^{${2:2}}"),
  t3("sub", "\u4E0B\u6807", "${1:x}_{${2:i}}"),
  t3("sum", "\u6C42\u548C", "\\sum_{${1:i}=1}^{${2:n}} ${3:a_i}"),
  t3("prod", "\u8FDE\u4E58", "\\prod_{${1:i}=1}^{${2:n}} ${3:a_i}"),
  t3("int", "\u4E0D\u5B9A\u79EF\u5206", "\\int ${1:f(x)}\\, dx"),
  t3("intdef", "\u5B9A\u79EF\u5206", "\\int_{${1:a}}^{${2:b}} ${3:f(x)}\\, dx"),
  t3("iint", "\u4E8C\u91CD\u79EF\u5206", "\\iint_{${1:D}} ${2:f(x,y)}\\, dx\\, dy"),
  t3("oint", "\u73AF\u8DEF\u79EF\u5206", "\\oint_{${1:C}} \\vec{${2:F}} \\cdot d\\vec{l}"),
  t3("lim", "\u6781\u9650", "\\lim_{${1:x} \\to ${2:0}} ${3:f(x)}"),
  t3("deriv", "\u5BFC\u6570", "\\frac{d${1:y}}{d${2:x}}"),
  t3("pderiv", "\u504F\u5BFC", "\\frac{\\partial ${1:u}}{\\partial ${2:t}}"),
  t3("grad", "\u68AF\u5EA6 / \u6563\u5EA6 / \u65CB\u5EA6", "\\nabla ${1:f}, \\quad \\nabla \\cdot \\vec{${2:A}}, \\quad \\nabla \\times \\vec{${3:A}}"),
  t3("vec", "\u5411\u91CF", "\\vec{${1:F}}"),
  t3("hat", "\u5355\u4F4D\u5411\u91CF", "\\hat{${1:r}}"),
  t3("abs", "\u7EDD\u5BF9\u503C / \u6A21", "\\left| ${1:x} \\right|"),
  t3("norm", "\u8303\u6570", "\\left\\| ${1:x} \\right\\|"),
  t3("matrix", "\u77E9\u9635\uFF08\u5706\u62EC\u53F7\uFF09", "\\begin{pmatrix}\n	${1:a} & ${2:b} \\\\\n	${3:c} & ${4:d}\n\\end{pmatrix}"),
  t3("bmatrix", "\u77E9\u9635\uFF08\u65B9\u62EC\u53F7\uFF09", "\\begin{bmatrix}\n	${1:a} & ${2:b} \\\\\n	${3:c} & ${4:d}\n\\end{bmatrix}"),
  t3("det", "\u884C\u5217\u5F0F", "\\begin{vmatrix}\n	${1:a} & ${2:b} \\\\\n	${3:c} & ${4:d}\n\\end{vmatrix}"),
  t3("cases", "\u5206\u6BB5\u51FD\u6570", "f(${1:x}) = \\begin{cases}\n	${2:a}, & ${3:x > 0} \\\\\n	${4:b}, & \\text{\u5176\u4ED6}\n\\end{cases}"),
  t3("align", "\u591A\u884C\u5BF9\u9F50", "\\begin{aligned}\n	${1:y} &= ${2:a + b} \\\\\n	&= ${3:c}\n\\end{aligned}"),
  t3("derivation", "\u63A8\u5BFC\uFF08\u5E26\u8BF4\u660E\uFF09", "\\begin{aligned}\n	${1:LHS} &= ${2:step1} && \\text{${3:\u56E0\u4E3A\u2026}} \\\\\n	&= ${4:step2} && \\text{${5:\u4EE3\u5165\u2026}} \\\\\n	&= ${6:result}\n\\end{aligned}"),
  t3("greek", "\u5E0C\u814A\u5B57\u6BCD\u8868", "\\alpha \\beta \\gamma \\delta \\epsilon \\varepsilon \\zeta \\eta \\theta \\lambda \\mu \\nu \\xi \\pi \\rho \\sigma \\tau \\varphi \\chi \\psi \\omega\n\\Gamma \\Delta \\Theta \\Lambda \\Xi \\Pi \\Sigma \\Phi \\Psi \\Omega"),
  t3("symbols", "\u5E38\u7528\u7B26\u53F7", "\\pm \\mp \\times \\div \\cdot \\le \\ge \\ne \\approx \\equiv \\propto \\infty \\partial \\nabla \\in \\notin \\subset \\cup \\cap \\forall \\exists \\Rightarrow \\Leftrightarrow"),
  t3("set", "\u96C6\u5408\u5B9A\u4E49", "\\{ ${1:x} \\mid ${2:x > 0} \\}"),
  t3("binom", "\u7EC4\u5408\u6570", "\\binom{${1:n}}{${2:k}}"),
  t3("log", "\u5BF9\u6570", "\\log_{${1:2}} ${2:x}"),
  t3("trig", "\u4E09\u89D2\u51FD\u6570", "\\sin ${1:\\theta}, \\quad \\cos ${1:\\theta}, \\quad \\tan ${1:\\theta}"),
  t3("text", "\u516C\u5F0F\u5185\u6587\u5B57", "\\text{${1:\u5176\u4E2D }}"),
  t3("unit", "\u7269\u7406\u91CF\u5E26\u5355\u4F4D", "${1:v} = ${2:9.8}\\ \\mathrm{${3:m/s^2}}"),
  t3("tag", "\u516C\u5F0F\u7F16\u53F7", "\\begin{equation}\n	${1:E = mc^2}\n	\\label{eq:${2:energy}}\n\\end{equation}")
];
var PHYSICS = [
  t3("newton2", "\u725B\u987F\u7B2C\u4E8C\u5B9A\u5F8B", "\\vec{F} = m\\vec{a} \\quad\\Longrightarrow\\quad \\vec{a} = \\frac{\\vec{F}}{${1:m}}"),
  t3("kinetic", "\u52A8\u80FD", "E_k = \\frac{1}{2} m v^2"),
  t3("potential", "\u91CD\u529B\u52BF\u80FD", "E_p = m g h"),
  t3("momentum", "\u52A8\u91CF\u5B9A\u7406", "\\vec{F}\\Delta t = \\Delta \\vec{p} = m\\vec{v}_2 - m\\vec{v}_1"),
  t3("gravity", "\u4E07\u6709\u5F15\u529B", "F = G\\frac{m_1 m_2}{r^2}"),
  t3("coulomb", "\u5E93\u4ED1\u5B9A\u5F8B", "F = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_1 q_2}{r^2}"),
  t3("efield", "\u70B9\u7535\u8377\u7535\u573A", "\\vec{E} = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q}{r^2}\\hat{r}"),
  t3("lorentz", "\u6D1B\u4F26\u5179\u529B", "\\vec{F} = q\\left(\\vec{E} + \\vec{v} \\times \\vec{B}\\right)"),
  t3("maxwell", "\u9EA6\u514B\u65AF\u97E6\u65B9\u7A0B\u7EC4", "\\begin{aligned}\n	\\nabla \\cdot \\vec{E} &= \\frac{\\rho}{\\varepsilon_0} \\\\\n	\\nabla \\cdot \\vec{B} &= 0 \\\\\n	\\nabla \\times \\vec{E} &= -\\frac{\\partial \\vec{B}}{\\partial t} \\\\\n	\\nabla \\times \\vec{B} &= \\mu_0\\vec{J} + \\mu_0\\varepsilon_0\\frac{\\partial \\vec{E}}{\\partial t}\n\\end{aligned}"),
  t3("wave", "\u6CE2\u52A8\u65B9\u7A0B", "\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\nabla^2 u"),
  t3("schrodinger", "\u859B\u5B9A\u8C14\u65B9\u7A0B", "i\\hbar\\frac{\\partial}{\\partial t}\\Psi(\\vec{r},t) = \\left[-\\frac{\\hbar^2}{2m}\\nabla^2 + V(\\vec{r})\\right]\\Psi(\\vec{r},t)"),
  t3("thermo1", "\u70ED\u529B\u5B66\u7B2C\u4E00\u5B9A\u5F8B", "\\Delta U = Q - W"),
  t3("idealgas", "\u7406\u60F3\u6C14\u4F53\u72B6\u6001\u65B9\u7A0B", "pV = nRT"),
  t3("entropy", "\u71B5\u53D8", "\\Delta S = \\int_{T_1}^{T_2}\\frac{C_p}{T}\\, dT"),
  t3("ohm", "\u6B27\u59C6\u5B9A\u5F8B", "U = I R"),
  t3("series", "\u7535\u963B\u4E32\u8054 / \u5E76\u8054", "R_{\\text{\u4E32}} = R_1 + R_2, \\qquad \\frac{1}{R_{\\text{\u5E76}}} = \\frac{1}{R_1} + \\frac{1}{R_2}"),
  t3("kvl", "\u57FA\u5C14\u970D\u592B\u7535\u538B\u5B9A\u5F8B", "\\sum_{k=1}^{n} V_k = 0"),
  t3("kcl", "\u57FA\u5C14\u970D\u592B\u7535\u6D41\u5B9A\u5F8B", "\\sum_{k=1}^{n} I_k = 0"),
  t3("impedance", "\u590D\u963B\u6297", "Z = R + j\\left(\\omega L - \\frac{1}{\\omega C}\\right)"),
  t3("rc", "RC \u5145\u7535", "u_C(t) = U_0\\left(1 - e^{-t/RC}\\right)"),
  t3("resonance", "RLC \u8C10\u632F\u9891\u7387", "f_0 = \\frac{1}{2\\pi\\sqrt{LC}}"),
  t3("fourier", "\u5085\u91CC\u53F6\u53D8\u6362", "F(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-j\\omega t}\\, dt"),
  t3("laplace", "\u62C9\u666E\u62C9\u65AF\u53D8\u6362", "F(s) = \\int_{0}^{\\infty} f(t)e^{-st}\\, dt"),
  t3("conv", "\u5377\u79EF", "(f * g)(t) = \\int_{-\\infty}^{\\infty} f(\\tau) g(t-\\tau)\\, d\\tau"),
  t3("taylor", "\u6CF0\u52D2\u5C55\u5F00", "f(x) = \\sum_{n=0}^{\\infty}\\frac{f^{(n)}(a)}{n!}(x-a)^n"),
  t3("euler", "\u6B27\u62C9\u516C\u5F0F", "e^{j\\theta} = \\cos\\theta + j\\sin\\theta"),
  t3("gaussint", "\u9AD8\u65AF\u79EF\u5206", "\\int_{-\\infty}^{\\infty} e^{-a x^2}\\, dx = \\sqrt{\\frac{\\pi}{a}}"),
  t3("normal", "\u6B63\u6001\u5206\u5E03\u5BC6\u5EA6", "f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\exp\\left[-\\frac{(x-\\mu)^2}{2\\sigma^2}\\right]"),
  t3("emc2", "\u8D28\u80FD\u65B9\u7A0B", "E = m c^2"),
  t3("debroglie", "\u5FB7\u5E03\u7F57\u610F\u6CE2\u957F", "\\lambda = \\frac{h}{p} = \\frac{h}{mv}"),
  t3("photon", "\u5149\u5B50\u80FD\u91CF", "E = h\\nu = \\frac{hc}{\\lambda}"),
  t3("relativity", "\u76F8\u5BF9\u8BBA\u80FD\u91CF", "E^2 = (pc)^2 + \\left(m_0 c^2\\right)^2"),
  t3("lorentztrans", "\u6D1B\u4F26\u5179\u53D8\u6362", "x\\prime = \\gamma(x - vt), \\quad \\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}"),
  t3("boltzmann", "\u73BB\u5C14\u5179\u66FC\u71B5", "S = k_B \\ln \\Omega"),
  t3("blackbody", "\u666E\u6717\u514B\u9ED1\u4F53\u8F90\u5C04", "B_\\lambda(T) = \\frac{2hc^2}{\\lambda^5}\\frac{1}{e^{hc/\\lambda k_B T} - 1}"),
  t3("doppler", "\u591A\u666E\u52D2\u6548\u5E94", "f\\prime = f\\frac{v \\pm v_o}{v \\mp v_s}"),
  t3("damped", "\u963B\u5C3C\u632F\u52A8", "x(t) = A e^{-\\zeta\\omega_0 t}\\cos\\left(\\sqrt{1-\\zeta^2}\\,\\omega_0 t + \\varphi\\right)"),
  t3("energycons", "\u673A\u68B0\u80FD\u5B88\u6052", "\\frac{1}{2}mv_1^2 + mgh_1 = \\frac{1}{2}mv_2^2 + mgh_2")
];
var MATLAB = [
  t3("for", "for \u5FAA\u73AF", "for ${1:i} = 1:${2:n}\n    $0\nend"),
  t3("if", "if \u5224\u65AD", "if ${1:cond}\n    $0\nend"),
  t3("func", "\u51FD\u6570\u6587\u4EF6", "function ${1:y} = ${2:name}(${3:x})\n% ${4:\u8BF4\u660E}\n$0\nend"),
  t3("plot", "\u753B\u56FE", "figure;\nplot(${1:x}, ${2:y}, 'LineWidth', 1.5);\ngrid on;\nxlabel('${3:x}');\nylabel('${4:y}');\ntitle('${5:\u6807\u9898}');"),
  t3("subplot", "\u591A\u5B50\u56FE", "figure;\nsubplot(${1:2}, ${2:1}, ${3:1});\nplot(${4:x}, ${5:y});\ntitle('${6:\u5B50\u56FE\u4E00}');"),
  t3("ode45", "ode45 \u89E3\u5FAE\u5206\u65B9\u7A0B", "tspan = [0 ${1:10}];\ny0 = [${2:1}];\n[t, y] = ode45(@(t, y) ${3:-0.5*y}, tspan, y0);\nplot(t, y);"),
  t3("tf", "\u4F20\u9012\u51FD\u6570 / \u9891\u54CD", "s = tf('s');\nG = ${1:1} / (${2:s^2} + ${3:2}*s + ${4:1});\nbode(G);\nmargin(G);"),
  t3("step", "\u9636\u8DC3\u54CD\u5E94", "step(${1:G});\nstepinfo(${1:G})"),
  t3("pid", "PID \u95ED\u73AF", "C = pid(${1:Kp}, ${2:Ki}, ${3:Kd});\nT = feedback(C * ${4:G}, 1);\nstep(T);"),
  t3("fft", "FFT \u9891\u8C31", "Fs = ${1:1000};\nN = length(${2:x});\nY = fft(${2:x});\nf = (0:N-1) * Fs / N;\nplot(f(1:N/2), abs(Y(1:N/2)) / N);"),
  t3("filter", "\u6570\u5B57\u6EE4\u6CE2", "fs = ${1:1000};\n[b, a] = butter(${2:4}, ${3:50}/(fs/2), 'low');\ny = filtfilt(b, a, ${4:x});"),
  t3("syms", "\u7B26\u53F7\u63A8\u5BFC", "syms ${1:x} ${2:t}\nf = ${3:sin(x)*exp(-t)};\ndf = diff(f, ${1:x});\npretty(simplify(df))"),
  t3("latex", "\u7B26\u53F7\u8F6C LaTeX", "latex(${1:expr})"),
  t3("matrix", "\u7EBF\u6027\u65B9\u7A0B\u7EC4\u6C42\u89E3", "A = [${1:2 1; 1 3}];\nb = [${2:3}; ${3:5}];\nx = A \\\\ b;"),
  t3("csv", "\u8BFB CSV / Excel", "T = readtable('${1:data.csv}');\nhead(T)"),
  t3("export", "\u5BFC\u51FA\u56FE\u7247", "exportgraphics(gcf, '${1:figure.png}', 'Resolution', ${2:300});"),
  t3("simulink", "Simulink \u53C2\u6570\u8BBE\u7F6E", "set_param('${1:model}', 'StopTime', '${2:10}');\nset_param('${1:model}', 'Solver', 'ode45');\nsim('${1:model}');")
];
var SPICE = [
  t3("title", "\u7F51\u8868\u9AA8\u67B6", "* ${1:\u7535\u8DEF\u540D\u79F0}\n* ${2:\u8BF4\u660E}\n\n${3:V1 in 0 DC 5}\n${4:R1 in out 1k}\n${5:C1 out 0 1u}\n\n.op\n.end"),
  t3("res", "\u7535\u963B", "R${1:1} ${2:n1} ${3:n2} ${4:1k}"),
  t3("cap", "\u7535\u5BB9", "C${1:1} ${2:n1} ${3:n2} ${4:1u}"),
  t3("ind", "\u7535\u611F", "L${1:1} ${2:n1} ${3:n2} ${4:1m}"),
  t3("vdc", "\u76F4\u6D41\u7535\u538B\u6E90", "V${1:1} ${2:in} ${3:0} DC ${4:5}"),
  t3("vac", "\u6B63\u5F26\u4EA4\u6D41\u6E90", "V${1:1} ${2:in} ${3:0} AC ${4:1} ${5:0}\n* \u77AC\u6001\u7528 SIN(offset amplitude freq delay damping phase)\n* SIN(${6:0} ${7:1} ${8:1k} 0 0 0)"),
  t3("vsin", "SIN \u77AC\u6001\u6E90", "V${1:1} ${2:in} ${3:0} SIN(${4:0} ${5:1} ${6:1k} 0 0 ${7:0})"),
  t3("vpulse", "PULSE \u65B9\u6CE2\u6E90", "V${1:1} ${2:in} ${3:0} PULSE(${4:0} ${5:5} ${6:1n} ${7:1n} ${8:1u} ${9:2u} ${10:5u})"),
  t3("vpwl", "PWL \u6298\u7EBF\u6E90", "V${1:1} ${2:in} ${3:0} PWL(0 ${4:0} ${5:1m} ${6:5} ${7:2m} ${8:0})"),
  t3("iop", "\u5DE5\u4F5C\u70B9\u5206\u6790", ".op\n.print op v(${1:out}) i(${2:V1})"),
  t3("tran", "\u77AC\u6001\u5206\u6790", ".tran ${1:1u} ${2:5m} ${3:0} ${4:1u}"),
  t3("ac", "\u4EA4\u6D41\u626B\u9891", ".ac dec ${1:100} ${2:1} ${3:1Meg}"),
  t3("dc", "\u76F4\u6D41\u626B\u63CF", ".dc ${1:V1} ${2:0} ${3:5} ${4:0.1}"),
  t3("meas", "\u6D4B\u91CF\uFF08.meas\uFF09", ".meas tran ${1:vmax} MAX v(${2:out}) FROM=${3:0} TO=${4:5m}\n.meas tran ${5:trise} TRIG v(${2:out}) VAL=${6:0.5} RISE=1 TARG v(${2:out}) VAL=${7:4.5} RISE=1"),
  t3("four", "\u5085\u91CC\u53F6\u5206\u6790", ".four ${1:1k} v(${2:out})"),
  t3("model_d", "\u4E8C\u6781\u7BA1\u6A21\u578B", ".model ${1:DMOD} D(Is=${2:1e-14} N=${3:1} Rs=${4:0.1} Cjo=${5:2p})"),
  t3("model_mos", "MOSFET \u6A21\u578B", ".model ${1:NMOS1} NMOS(Level=${2:1} Vto=${3:1.5} Kp=${4:120u} L=${5:1u} W=${6:10u})"),
  t3("diode", "\u4E8C\u6781\u7BA1\u6574\u6D41", "D${1:1} ${2:in} ${3:out} ${4:DMOD}"),
  t3("mos", "MOSFET \u5F00\u5173", "M${1:1} ${2:drain} ${3:gate} ${4:source} ${5:bulk} ${6:NMOS1} W=${7:10u} L=${8:1u}"),
  t3("bjt", "\u4E09\u6781\u7BA1", "Q${1:1} ${2:collector} ${3:base} ${4:emitter} ${5:2N2222}"),
  t3("opamp", "\u8FD0\u653E\u5B50\u7535\u8DEF\u8C03\u7528", "X${1:u1} ${2:inp} ${3:inn} ${4:vcc} ${5:vee} ${6:out} ${7:OPAMP}"),
  t3("subckt", "\u5B50\u7535\u8DEF\u5B9A\u4E49", ".subckt ${1:DIV} ${2:in} ${3:out} ${4:gnd} PARAMS: ${5:R1=1k} ${6:R2=1k}\nR1 ${2:in} ${3:out} {${5:R1}}\nR2 ${3:out} ${4:gnd} {${6:R2}}\n.ends ${1:DIV}"),
  t3("include", "\u5F15\u7528\u5E93 / \u5B50\u7535\u8DEF", ".include ${1:models.lib}\n.lib ${2:opamp.lib} ${3:OPAMP}"),
  t3("param", "\u53C2\u6570\u4E0E\u6B65\u8FDB", ".param ${1:Rload}=${2:1k}\n.step param ${1:Rload} ${3:100} ${4:10k} ${5:100}"),
  t3("temp", "\u6E29\u5EA6\u626B\u63CF", ".step temp ${1:-40} ${2:125} ${3:5}"),
  t3("save", "\u53EA\u4FDD\u5B58\u5173\u5FC3\u7684\u91CF", ".save v(${1:out}) i(${2:V1})"),
  t3("nodeset", "\u521D\u503C\u63D0\u793A\uFF08\u6536\u655B\uFF09", ".nodeset v(${1:out})=${2:0}\n.ic v(${3:c1})=${4:0}"),
  t3("ltspice", "LTspice \u5E38\u7528\u6307\u4EE4", ".backanno\n.option plotwinsize=0 numdgt=7\n.meas tran ${1:avg} AVG v(${2:out})"),
  t3("divider", "\u7535\u963B\u5206\u538B\uFF08\u542B\u8BA1\u7B97\uFF09", "* \u5206\u538B\uFF1AVout = Vin * R2/(R1+R2)\nV1 in 0 DC ${1:12}\nR1 in out ${2:10k}\nR2 out 0 ${3:4.7k}\n.op"),
  t3("rclowpass", "RC \u4F4E\u901A\uFF08.ac\uFF09", "* RC \u4F4E\u901A\uFF0Cfc = 1/(2*pi*R*C)\nV1 in 0 AC 1\nR1 in out ${1:1k}\nC1 out 0 ${2:159n}\n.ac dec 100 1 1Meg\n.plot ac vdb(out)"),
  t3("rectifier", "\u534A\u6CE2\u6574\u6D41 + \u6EE4\u6CE2", "* \u534A\u6CE2\u6574\u6D41\nV1 in 0 SIN(0 ${1:12} ${2:50})\nD1 in out ${3:DMOD}\nC1 out 0 ${4:1000u}\nR1 out 0 ${5:1k}\n.model ${3:DMOD} D(Is=1e-14 N=1)\n.tran 0 ${6:100m} 0 ${7:100u}")
];
var VERILOG = [
  t3("module", "\u6A21\u5757\u9AA8\u67B6", "module ${1:name} (\n	input  logic ${2:clk},\n	input  logic ${3:rst_n},\n	output logic ${4:q}\n);\n\n	$0\n\nendmodule"),
  t3("alwaysff", "\u65F6\u5E8F\u903B\u8F91", "always_ff @(posedge ${1:clk} or negedge ${2:rst_n}) begin\n	if (!${2:rst_n}) begin\n		${3:q} <= '0;\n	end else begin\n		$0\n	end\nend"),
  t3("alwayscomb", "\u7EC4\u5408\u903B\u8F91", "always_comb begin\n	$0\nend"),
  t3("assign", "\u8FDE\u7EED\u8D4B\u503C", "assign ${1:y} = ${2:a} & ${3:b};"),
  t3("case", "case \u5206\u652F", "case (${1:sel})\n	2'b00: ${2:y} = ${3:a};\n	2'b01: ${2:y} = ${4:b};\n	default: ${2:y} = '0;\nendcase"),
  t3("counter", "\u8BA1\u6570\u5668", "always_ff @(posedge clk or negedge rst_n) begin\n	if (!rst_n) ${1:cnt} <= '0;\n	else if (${2:en}) ${1:cnt} <= ${1:cnt} + 1'b1;\nend"),
  t3("fsm", "\u72B6\u6001\u673A\uFF08\u4E09\u6BB5\u5F0F\uFF09", "typedef enum logic [1:0] { ${1:IDLE}, ${2:RUN}, ${3:DONE} } state_t;\nstate_t state, next;\n\nalways_ff @(posedge clk or negedge rst_n)\n	if (!rst_n) state <= ${1:IDLE};\n	else state <= next;\n\nalways_comb begin\n	next = state;\n	case (state)\n		${1:IDLE}: if (${4:start}) next = ${2:RUN};\n		${2:RUN}:  if (${5:done})  next = ${3:DONE};\n		${3:DONE}: next = ${1:IDLE};\n	endcase\nend"),
  t3("clkgen", "\u65F6\u949F\u6FC0\u52B1", "initial begin\n	clk = 0;\n	forever #(${1:5}) clk = ~clk;\nend"),
  t3("tb", "\u6D4B\u8BD5\u5E73\u53F0", 'module ${1:tb};\n	logic clk = 0, rst_n = 0;\n	logic ${2:q};\n\n	${3:dut} u_dut (.clk(clk), .rst_n(rst_n), .q(${2:q}));\n\n	always #5 clk = ~clk;\n\n	initial begin\n		#20 rst_n = 1;\n		#100 \\$display("q=%b", ${2:q});\n		\\$finish;\n	end\nendmodule'),
  t3("mem", "\u5B58\u50A8\u5668", "logic [${1:7}:0] ${2:mem} [0:${3:255}];\n\nalways_ff @(posedge clk) begin\n	if (${4:we}) ${2:mem}[${5:addr}] <= ${6:wdata};\n	${7:rdata} <= ${2:mem}[${5:addr}];\nend"),
  t3("inst", "\u6A21\u5757\u4F8B\u5316", "${1:submod} u_${2:inst} (\n	.${3:clk}(clk),\n	.${4:din}(din),\n	.${5:dout}(dout)\n);"),
  t3("param", "\u53C2\u6570\u5316\u6A21\u5757", "module ${1:name} #(\n	parameter int ${2:WIDTH} = ${3:8}\n) (\n	input logic [${2:WIDTH}-1:0] ${4:din}\n);\n	$0\nendmodule"),
  t3("assert", "\u65AD\u8A00", 'assert property (@(posedge clk) ${1:req} |-> ##[1:3] ${2:ack})\n	else \\$error("${3:\u63E1\u624B\u8D85\u65F6}");')
];
var VHDL = [
  t3("entity", "\u5B9E\u4F53 + \u7ED3\u6784\u4F53", "entity ${1:name} is\n	port (\n		${2:clk} : in std_logic;\n		${3:q}   : out std_logic\n	);\nend entity;\n\narchitecture rtl of ${1:name} is\nbegin\n	$0\nend architecture;"),
  t3("process", "\u65F6\u5E8F\u8FDB\u7A0B", "process(${1:clk})\nbegin\n	if rising_edge(${1:clk}) then\n		$0\n	end if;\nend process;"),
  t3("assign", "\u5E76\u53D1\u8D4B\u503C", "${1:y} <= ${2:a} and ${3:b};"),
  t3("case", "case \u8BED\u53E5", "case ${1:sel} is\n	when \"00\" => ${2:y} <= ${3:a};\n	when others => ${2:y} <= '0';\nend case;"),
  t3("comp", "\u5143\u4EF6\u4F8B\u5316", "${1:u1} : entity work.${2:submod}\n	port map (\n		${3:clk} => clk,\n		${4:q}   => q\n	);")
];
var SQL = [
  t3("select", "SELECT \u57FA\u7840", "SELECT ${1:*}\nFROM ${2:table}\nWHERE ${3:condition};"),
  t3("selectjoin", "SELECT + \u591A\u8868\u8FDE\u63A5", "SELECT ${1:a.id}, ${2:b.name}\nFROM ${3:a}\nJOIN ${4:b} ON ${5:b.a_id} = ${3:a.id}\nWHERE ${6:a.status} = '${7:active}'\nORDER BY ${1:a.id} DESC\nLIMIT ${8:20};"),
  t3("insert", "INSERT", "INSERT INTO ${1:table} (${2:columns}) VALUES (${3:values});"),
  t3("batch", "\u6279\u91CF INSERT", "INSERT INTO ${1:table} (${2:a}, ${3:b}) VALUES\n	(${4:1}, ${5:'x'}),\n	(${6:2}, ${7:'y'});"),
  t3("upsert", "UPSERT\uFF08PostgreSQL / SQLite\uFF09", "INSERT INTO ${1:table} (${2:id}, ${3:name})\nVALUES (${4:1}, ${5:'a'})\nON CONFLICT (${2:id}) DO UPDATE\nSET ${3:name} = EXCLUDED.${3:name};"),
  t3("upsertmy", "UPSERT\uFF08MySQL\uFF09", "INSERT INTO ${1:table} (${2:id}, ${3:name})\nVALUES (${4:1}, ${5:'a'})\nON DUPLICATE KEY UPDATE ${3:name} = VALUES(${3:name});"),
  t3("update", "UPDATE", "UPDATE ${1:table} SET ${2:col} = ${3:value} WHERE ${4:condition};"),
  t3("updatejoin", "UPDATE + JOIN", "UPDATE ${1:a}\nSET ${2:a.status} = '${3:done}'\nFROM ${4:b}\nWHERE ${4:b}.${5:a_id} = ${1:a}.id;"),
  t3("delete", "DELETE", "DELETE FROM ${1:table} WHERE ${2:condition};"),
  t3("dedup", "\u5220\u9664\u91CD\u590D\u884C", "DELETE FROM ${1:table} a\nUSING ${1:table} b\nWHERE a.id > b.id\n	AND a.${2:key} = b.${2:key};"),
  t3("join", "JOIN", "JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
  t3("left", "LEFT JOIN", "LEFT JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
  t3("full", "FULL OUTER JOIN", "FULL OUTER JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
  t3("self", "\u81EA\u8FDE\u63A5", "SELECT c.name, p.name AS parent\nFROM ${1:category} c\nLEFT JOIN ${1:category} p ON c.parent_id = p.id;"),
  t3("group", "GROUP BY + HAVING", "SELECT ${1:user_id}, COUNT(*) AS cnt\nFROM ${2:orders}\nGROUP BY ${1:user_id}\nHAVING COUNT(*) > ${3:1}\nORDER BY cnt DESC;"),
  t3("window", "\u7A97\u53E3\u51FD\u6570 row_number", "SELECT *\nFROM (\n	SELECT ${1:id}, ${2:created_at},\n		ROW_NUMBER() OVER (PARTITION BY ${3:user_id} ORDER BY ${2:created_at} DESC) AS rn\n	FROM ${4:orders}\n) t\nWHERE rn = 1;"),
  t3("rank", "\u7A97\u53E3\u6392\u540D", "SELECT ${1:name}, ${2:score},\n	RANK() OVER (ORDER BY ${2:score} DESC) AS rk,\n	SUM(${2:score}) OVER (ORDER BY ${2:score} DESC) AS running\nFROM ${3:users};"),
  t3("lag", "\u540C\u6BD4 / \u73AF\u6BD4\uFF08LAG\uFF09", "SELECT ${1:month}, ${2:amount},\n	${2:amount} - LAG(${2:amount}) OVER (ORDER BY ${1:month}) AS diff\nFROM ${3:sales};"),
  t3("cte", "WITH \u5B50\u67E5\u8BE2", "WITH ${1:cte} AS (\n	$0\n)\nSELECT * FROM ${1:cte};"),
  t3("recursive", "\u9012\u5F52 CTE", "WITH RECURSIVE ${1:tree} AS (\n	SELECT id, parent_id, 1 AS depth FROM ${2:category} WHERE parent_id IS NULL\n	UNION ALL\n	SELECT c.id, c.parent_id, t.depth + 1\n	FROM ${2:category} c JOIN ${1:tree} t ON c.parent_id = t.id\n)\nSELECT * FROM ${1:tree} ORDER BY depth;"),
  t3("create", "\u5EFA\u8868\uFF08\u542B\u7EA6\u675F\uFF09", "CREATE TABLE IF NOT EXISTS ${1:table} (\n	id BIGSERIAL PRIMARY KEY,\n	${2:name} VARCHAR(64) NOT NULL,\n	${3:status} SMALLINT NOT NULL DEFAULT 0,\n	${4:created_at} TIMESTAMPTZ NOT NULL DEFAULT now(),\n	CONSTRAINT uk_${1:table}_${2:name} UNIQUE (${2:name})\n);"),
  t3("fk", "\u5916\u952E\u7EA6\u675F", "ALTER TABLE ${1:child}\n	ADD CONSTRAINT fk_${1:child}_${2:parent}\n	FOREIGN KEY (${3:parent_id}) REFERENCES ${2:parent}(id)\n	ON DELETE CASCADE;"),
  t3("alter", "\u6539\u8868\u7ED3\u6784", "ALTER TABLE ${1:table} ADD COLUMN ${2:col} ${3:TEXT};"),
  t3("index", "\u5EFA\u7D22\u5F15", "CREATE INDEX IF NOT EXISTS idx_${1:table}_${2:col} ON ${1:table} (${2:col});"),
  t3("indexpartial", "\u90E8\u5206\u7D22\u5F15 / \u8868\u8FBE\u5F0F\u7D22\u5F15", "CREATE INDEX idx_${1:table}_${2:active}\nON ${1:table} (${3:created_at})\nWHERE ${4:status} = '${5:active}';"),
  t3("explain", "\u6267\u884C\u8BA1\u5212", "EXPLAIN (ANALYZE, BUFFERS)\nSELECT ${1:*}\nFROM ${2:table}\nWHERE ${3:condition};"),
  t3("tx", "\u4E8B\u52A1 + \u884C\u9501", "BEGIN;\nUPDATE ${1:account} SET ${2:balance} = ${2:balance} - ${3:100}\nWHERE id = ${4:1};\nUPDATE ${1:account} SET ${2:balance} = ${2:balance} + ${3:100}\nWHERE id = ${5:2};\nCOMMIT;"),
  t3("isolation", "\u9694\u79BB\u7EA7\u522B", "SET TRANSACTION ISOLATION LEVEL ${1:REPEATABLE READ};\nBEGIN;\n$0\nCOMMIT;"),
  t3("view", "\u89C6\u56FE", "CREATE OR REPLACE VIEW ${1:v_active} AS\nSELECT id, ${2:name}\nFROM ${3:users}\nWHERE ${4:deleted_at} IS NULL;"),
  t3("keyset", "\u952E\u96C6\u5206\u9875\uFF08\u66FF\u4EE3 OFFSET\uFF09", "SELECT id, ${1:created_at}\nFROM ${2:articles}\nWHERE (${1:created_at}, id) < (${3:last_created_at}, ${4:last_id})\nORDER BY ${1:created_at} DESC, id DESC\nLIMIT ${5:20};"),
  t3("jsonb", "JSONB \u67E5\u8BE2\uFF08PostgreSQL\uFF09", "SELECT ${1:payload} ->> '${2:name}' AS name\nFROM ${3:events}\nWHERE ${1:payload} @> '{\"${4:type}\": \"${5:click}\"}'::jsonb;"),
  t3("fulltext", "\u5168\u6587\u68C0\u7D22", "SELECT ${1:title}\nFROM ${2:articles}\nWHERE to_tsvector('simple', ${1:title} || ' ' || ${3:body}) @@ plainto_tsquery('simple', '${4:\u5173\u952E\u8BCD}');"),
  t3("date", "\u6309\u5929 / \u6309\u6708\u7EDF\u8BA1", "SELECT date_trunc('${1:month}', ${2:created_at}) AS bucket,\n	COUNT(*) AS cnt\nFROM ${3:orders}\nWHERE ${2:created_at} >= now() - interval '${4:90 days}'\nGROUP BY 1\nORDER BY 1;"),
  t3("migrate", "\u8FC1\u79FB\u811A\u672C\u9AA8\u67B6", "-- ${1:2026_12_15_add_${2:column}}\nBEGIN;\nALTER TABLE ${3:table} ADD COLUMN IF NOT EXISTS ${2:column} ${4:TEXT};\nCOMMIT;"),
  t3("backup", "\u5907\u4EFD / \u6062\u590D\uFF08PostgreSQL\uFF09", "pg_dump -Fc -h ${1:localhost} -U ${2:postgres} ${3:dbname} > ${3:dbname}-$(date +%F).dump\npg_restore -d ${4:dbname_new} ${3:dbname}-$(date +%F).dump"),
  t3("slow", "\u6162\u67E5\u8BE2 / \u9501\u6392\u67E5", "SELECT pid, state, wait_event_type, now() - query_start AS dur, query\nFROM pg_stat_activity\nWHERE state <> 'idle' AND now() - query_start > interval '${1:5 seconds}';"),
  t3("grant", "\u6743\u9650", "GRANT ${1:SELECT, INSERT} ON ${2:TABLE} ${3:table} TO ${4:app_user};"),
  t3("sqlite", "SQLite \u5E38\u7528", "PRAGMA journal_mode = WAL;\nPRAGMA foreign_keys = ON;\nVACUUM;")
];
var MONGO = [
  t3("find", "find \u67E5\u8BE2", 'db.${1:users}.find({ ${2:status}: "${3:active}" }).sort({ ${4:created_at}: -1 }).limit(${5:20})'),
  t3("insert", "insertMany", 'db.${1:users}.insertMany([{ ${2:name}: "${3:a}" }, { ${2:name}: "${4:b}" }])'),
  t3("update", "updateOne + $set", 'db.${1:users}.updateOne({ _id: ${2:id} }, { $set: { ${3:status}: "${4:done}" } })'),
  t3("agg", "\u805A\u5408\u7BA1\u9053", 'db.${1:orders}.aggregate([\n	{ $match: { ${2:status}: "${3:paid}" } },\n	{ $group: { _id: "$${4:user_id}", total: { $sum: "$${5:amount}" } } },\n	{ $sort: { total: -1 } },\n	{ $limit: ${6:10} }\n])'),
  t3("lookup", "\u805A\u5408 join\uFF08$lookup\uFF09", 'db.${1:orders}.aggregate([\n	{ $lookup: { from: "${2:users}", localField: "${3:user_id}", foreignField: "_id", as: "user" } },\n	{ $unwind: "$user" }\n])'),
  t3("unwind", "\u5C55\u5F00\u6570\u7EC4", 'db.${1:orders}.aggregate([\n	{ $unwind: "$${2:items}" },\n	{ $group: { _id: "$${2:items}.sku", qty: { $sum: "$${2:items}.qty" } } }\n])'),
  t3("index", "\u5EFA\u7D22\u5F15", "db.${1:users}.createIndex({ ${2:email}: 1 }, { unique: true })"),
  t3("explain", "\u6267\u884C\u8BA1\u5212", 'db.${1:users}.find({ ${2:email}: "${3:a@b.c}" }).explain("executionStats")')
];
var REDIS = [
  t3("string", "\u5B57\u7B26\u4E32\u7F13\u5B58", "SET ${1:key} ${2:value} EX ${3:3600}\nGET ${1:key}"),
  t3("hash", "Hash \u5B58\u5BF9\u8C61", "HSET ${1:user:1} ${2:name} ${3:\u5F20\u4E09} ${4:age} ${5:20}\nHGETALL ${1:user:1}"),
  t3("list", "List \u961F\u5217", "LPUSH ${1:queue} ${2:task}\nBRPOP ${1:queue} ${3:5}"),
  t3("zset", "ZSet \u6392\u884C\u699C", "ZADD ${1:rank} ${2:100} ${3:user:1}\nZREVRANGE ${1:rank} 0 ${4:9} WITHSCORES"),
  t3("expire", "\u8FC7\u671F\u65F6\u95F4", "EXPIRE ${1:key} ${2:3600}"),
  t3("lock", "\u5206\u5E03\u5F0F\u9501", "SET ${1:lock:order} ${2:token} NX PX ${3:10000}"),
  t3("pipe", "\u6279\u91CF pipeline", "redis-cli --pipe < ${1:commands.txt}"),
  t3("info", "\u6162\u65E5\u5FD7 / \u5185\u5B58", "SLOWLOG GET ${1:10}\nMEMORY USAGE ${2:key}")
];

// plugins/code-assist/src/templates-obsidian.js
var t4 = (label, detail, body) => ({ label, detail, body });
var OBSIDIAN = [
  // 双链
  t4("wikilink", "\u53CC\u94FE [[\u7B14\u8BB0]]", "[[${1:\u7B14\u8BB0\u540D}]]"),
  t4("wikilinkalias", "\u53CC\u94FE\u5E26\u522B\u540D", "[[${1:\u7B14\u8BB0\u540D}|${2:\u663E\u793A\u6587\u5B57}]]"),
  t4("linkheading", "\u94FE\u63A5\u5230\u6307\u5B9A\u6807\u9898", "[[${1:\u7B14\u8BB0\u540D}#${2:\u6807\u9898}]]"),
  t4("linkblock", "\u94FE\u63A5\u5230\u6BB5\u843D\u5757", "[[${1:\u7B14\u8BB0\u540D}#^${2:blockid}]]"),
  t4("linksame", "\u94FE\u63A5\u5230\u672C\u6587\u6807\u9898", "[[#${1:\u6807\u9898}]]"),
  // 嵌入
  t4("embed", "\u5D4C\u5165\u7B14\u8BB0 ![[ ]]", "![[${1:\u7B14\u8BB0\u540D}]]"),
  t4("embedhead", "\u5D4C\u5165\u7B14\u8BB0\u6307\u5B9A\u6807\u9898", "![[${1:\u7B14\u8BB0\u540D}#${2:\u6807\u9898}]]"),
  t4("embedblock", "\u5D4C\u5165\u6BB5\u843D\u5757", "![[${1:\u7B14\u8BB0\u540D}#^${2:blockid}]]"),
  t4("embedimg", "\u5D4C\u5165\u5E93\u5185\u56FE\u7247", "![[${1:\u9644\u4EF6/\u56FE\u7247.png}]]"),
  t4("embedimgsize", "\u5D4C\u5165\u56FE\u7247\u5E76\u6307\u5B9A\u5BBD\u5EA6", "![[${1:\u9644\u4EF6/\u56FE\u7247.png}|${2:300}]]"),
  t4("embedpdf", "\u5D4C\u5165 PDF \u6307\u5B9A\u9875", "![[${1:\u6587\u6863.pdf}#page=${2:1}]]"),
  t4("embedaudio", "\u5D4C\u5165\u97F3\u9891", "![[${1:\u9644\u4EF6/\u97F3\u9891.mp3}]]"),
  t4("embedvideo", "\u5D4C\u5165\u89C6\u9891", "![[${1:\u9644\u4EF6/\u89C6\u9891.mp4}]]"),
  t4("embedcanvas", "\u5D4C\u5165\u767D\u677F Canvas", "![[${1:\u767D\u677F.canvas}]]"),
  t4("embedbase", "\u5D4C\u5165 Bases \u8868\u683C", "![[${1:\u8868\u683C.base}]]"),
  t4("extimg", "\u5916\u94FE\u56FE\u7247", "![${1:\u8BF4\u660E}](${2:https://example.com/a.png})"),
  t4("extimgsize", "\u5916\u94FE\u56FE\u7247\u6307\u5B9A\u5BBD\u5EA6", "![${1:\u8BF4\u660E}|${2:300}](${3:https://example.com/a.png})"),
  t4("blockid", "\u6BB5\u843D\u5757 ID\uFF08\u7C98\u5728\u6BB5\u5C3E\uFF09", " ^${1:blockid}"),
  // 网页嵌入：Obsidian 内置语法（官方帮助：Embed web pages）
  t4("iframe", "\u5D4C\u5165\u7F51\u9875\uFF08\u5185\u7F6E iframe\uFF09", '<iframe src="${1:https://example.com}"></iframe>'),
  t4("iframesize", "\u5D4C\u5165\u7F51\u9875\u5E76\u6307\u5B9A\u5BBD\u9AD8", '<iframe src="${1:https://example.com}" width="${2:100%}" height="${3:600}"></iframe>'),
  t4("youtube", "\u5D4C\u5165 YouTube\uFF08\u5185\u7F6E\u8BED\u6CD5\uFF09", "![](${1:https://www.youtube.com/watch?v=VIDEO_ID})"),
  t4("tweet", "\u5D4C\u5165\u63A8\u6587 / X\uFF08\u5185\u7F6E\u8BED\u6CD5\uFF09", "![](${1:https://x.com/user/status/STATUS_ID})"),
  t4("bilibili", "\u5D4C\u5165 B \u7AD9\uFF08iframe \u64AD\u653E\u5668\uFF09", '<iframe src="https://player.bilibili.com/player.html?bvid=${1:BV1xx411c7mD}&page=${2:1}" width="100%" height="${3:480}"></iframe>'),
  // 文本格式
  t4("h1", "\u4E00\u7EA7\u6807\u9898", "# ${1:\u6807\u9898}"),
  t4("h2", "\u4E8C\u7EA7\u6807\u9898", "## ${1:\u6807\u9898}"),
  t4("h3", "\u4E09\u7EA7\u6807\u9898", "### ${1:\u6807\u9898}"),
  t4("bold", "\u52A0\u7C97", "**${1:\u6587\u5B57}**"),
  t4("italic", "\u659C\u4F53", "*${1:\u6587\u5B57}*"),
  t4("strike", "\u5220\u9664\u7EBF", "~~${1:\u6587\u5B57}~~"),
  t4("highlight", "\u9AD8\u4EAE ==", "==${1:\u91CD\u70B9}=="),
  t4("inlinecode", "\u884C\u5185\u4EE3\u7801", "`${1:code}`"),
  t4("tag", "\u6807\u7B7E", "#${1:\u6807\u7B7E}"),
  t4("nesttag", "\u5D4C\u5957\u6807\u7B7E", "#${1:\u7236\u6807\u7B7E}/${2:\u5B50\u6807\u7B7E}"),
  t4("comment", "\u884C\u5185\u6CE8\u91CA %% %%", "%%${1:\u6CE8\u91CA\u5185\u5BB9}%%"),
  t4("commentblock", "\u591A\u884C\u6CE8\u91CA\u5757", "%%\n${1:\u6CE8\u91CA\u5185\u5BB9}\n%%"),
  t4("quote", "\u5F15\u7528\u5757", "> ${1:\u5F15\u7528\u5185\u5BB9}"),
  t4("hr", "\u5206\u9694\u7EBF", "---"),
  t4("list", "\u65E0\u5E8F\u5217\u8868", "- ${1:\u6761\u76EE}"),
  t4("listnum", "\u6709\u5E8F\u5217\u8868", "1. ${1:\u6761\u76EE}"),
  t4("nestedlist", "\u5D4C\u5957\u5217\u8868", "- ${1:\u7236\u9879}\n	- ${2:\u5B50\u9879}"),
  t4("task", "\u4EFB\u52A1\u6E05\u5355", "- [ ] ${1:\u5F85\u529E}\n- [x] ${2:\u5DF2\u5B8C\u6210}"),
  t4("taskcustom", "\u81EA\u5B9A\u4E49\u4EFB\u52A1\u72B6\u6001", "- [ ] ${1:\u5F85\u529E}\n- [/] ${2:\u8FDB\u884C\u4E2D}\n- [-] ${3:\u5DF2\u53D6\u6D88}"),
  t4("table", "\u8868\u683C", "| ${1:\u5217 A} | ${2:\u5217 B} |\n| --- | --- |\n| $0 |  |"),
  t4("footnote", "\u811A\u6CE8\u5F15\u7528", "\u6B63\u6587\u5185\u5BB9[^${1:1}]\n\n[^${1:1}]: ${2:\u811A\u6CE8\u8BF4\u660E}"),
  t4("mathinline", "\u884C\u5185\u516C\u5F0F $\u2026$", "$(${1:E=mc^2})$"),
  t4("mathblock", "\u884C\u95F4\u516C\u5F0F\u5757", "$$\n${1:E = mc^2}\n$$"),
  t4("mathalign", "\u591A\u884C\u5BF9\u9F50\u516C\u5F0F", "$$\n\\begin{aligned}\n	${1:a} &= ${2:b} \\\\\n	${3:c} &= ${4:d}\n\\end{aligned}\n$$"),
  t4("mermaid", "mermaid \u56FE\u5757", "```mermaid\n${1:flowchart LR}\n	A --> B\n```"),
  // Callout
  t4("callout", "Callout \u63D0\u793A\u5757", "> [!${1:note}] ${2:\u6807\u9898}\n> $0"),
  t4("calloutfold", "Callout \u53EF\u6298\u53E0\uFF08\u9ED8\u8BA4\u6536\u8D77\uFF09", "> [!${1:note}]- ${2:\u6807\u9898}\n> $0"),
  t4("calloutopen", "Callout \u53EF\u6298\u53E0\uFF08\u9ED8\u8BA4\u5C55\u5F00\uFF09", "> [!${1:note}]+ ${2:\u6807\u9898}\n> $0"),
  t4("calloutnested", "\u5D4C\u5957 Callout", "> [!${1:note}] ${2:\u5916\u5C42}\n> > [!${3:tip}] ${4:\u5185\u5C42}\n> > ${5:\u5185\u5BB9}"),
  t4("callouttypes", "Callout \u7C7B\u578B\u901F\u67E5", "> [!note] \u666E\u901A\n> [!tip] \u63D0\u793A\n> [!info] \u4FE1\u606F\n> [!todo] \u5F85\u529E\n> [!success] \u6210\u529F\n> [!question] \u7591\u95EE\n> [!warning] \u8B66\u544A\n> [!failure] \u5931\u8D25\n> [!danger] \u5371\u9669\n> [!bug] \u7F3A\u9677\n> [!example] \u793A\u4F8B\n> [!quote] \u5F15\u7528"),
  // 属性 / frontmatter
  t4("frontmatter", "\u5C5E\u6027 frontmatter \u9AA8\u67B6", "---\ntitle: ${1:\u6807\u9898}\ndate: ${2:2026-01-01}\ntags:\n  - ${3:\u6807\u7B7E}\naliases:\n  - ${4:\u522B\u540D}\n---\n"),
  t4("fm-tags", "\u5C5E\u6027\uFF1A\u6807\u7B7E", "tags:\n  - ${1:\u6807\u7B7E}"),
  t4("fm-alias", "\u5C5E\u6027\uFF1A\u522B\u540D", "aliases:\n  - ${1:\u522B\u540D}"),
  t4("fm-css", "\u5C5E\u6027\uFF1A\u81EA\u5B9A\u4E49\u6837\u5F0F\u7C7B", "cssclasses:\n  - ${1:\u81EA\u5B9A\u4E49\u7C7B}"),
  t4("fm-date", "\u5C5E\u6027\uFF1A\u65E5\u671F", "${1:date}: ${2:2026-01-01}"),
  t4("fm-check", "\u5C5E\u6027\uFF1A\u52FE\u9009\u6846", "${1:done}: false"),
  // 核心「模板」插件变量
  t4("tplvar", "\u6838\u5FC3\u6A21\u677F\u53D8\u91CF", "{{title}}\n{{date}} {{time}}\n{{date:YYYY-MM-DD}}"),
  // 常用 HTML
  t4("details", "\u6298\u53E0\u5757 details", "<details>\n<summary>${1:\u70B9\u5F00\u67E5\u770B}</summary>\n\n${2:\u5185\u5BB9}\n\n</details>"),
  t4("center", "\u5C45\u4E2D\u6587\u5B57", '<div align="center">${1:\u5C45\u4E2D\u5185\u5BB9}</div>')
];
var CALLOUT_TYPES = [
  { name: "note", zh: "\u666E\u901A\u7B14\u8BB0\uFF08\u84DD\u8272\uFF09" },
  { name: "abstract", zh: "\u6458\u8981 / summary / tldr" },
  { name: "info", zh: "\u4FE1\u606F" },
  { name: "todo", zh: "\u5F85\u529E" },
  { name: "tip", zh: "\u63D0\u793A / hint / important" },
  { name: "success", zh: "\u6210\u529F / check / done" },
  { name: "question", zh: "\u7591\u95EE / help / faq" },
  { name: "warning", zh: "\u8B66\u544A / caution / attention" },
  { name: "failure", zh: "\u5931\u8D25 / fail / missing" },
  { name: "danger", zh: "\u5371\u9669 / error" },
  { name: "bug", zh: "\u7F3A\u9677" },
  { name: "example", zh: "\u793A\u4F8B" },
  { name: "quote", zh: "\u5F15\u7528 / cite" }
];
var DATAVIEW = [
  t4("table", "TABLE \u8868\u683C\u67E5\u8BE2", 'TABLE ${1:file.mtime} AS "\u4FEE\u6539\u65F6\u95F4", ${2:file.tags} AS "\u6807\u7B7E"\nFROM "${3:\u6587\u4EF6\u5939}"\nWHERE ${4:!completed}\nSORT ${1:file.mtime} DESC\nLIMIT ${5:20}'),
  t4("table-no-id", "TABLE WITHOUT ID", 'TABLE WITHOUT ID file.link AS "\u7B14\u8BB0", ${1:file.mtime} AS "\u4FEE\u6539\u65F6\u95F4"\nFROM "${2:\u6587\u4EF6\u5939}"\nSORT ${1:file.mtime} DESC'),
  t4("list", "LIST \u5217\u8868\u67E5\u8BE2", 'LIST FROM "${1:\u6587\u4EF6\u5939}"\nWHERE ${2:file.mtime >= date(today) - dur(7 days)}\nSORT file.mtime DESC'),
  t4("task", "TASK \u4EFB\u52A1\u67E5\u8BE2", 'TASK\nFROM "${1:\u6587\u4EF6\u5939}"\nWHERE !completed\nGROUP BY ${2:file.link}'),
  t4("calendar", "CALENDAR \u65E5\u5386\u67E5\u8BE2", 'CALENDAR ${1:file.mtime}\nFROM "${2:\u6587\u4EF6\u5939}"'),
  t4("from", "FROM \u6765\u6E90", 'FROM "${1:\u6587\u4EF6\u5939}"'),
  t4("from-tag", "FROM \u6807\u7B7E\u6765\u6E90", "FROM #${1:\u6807\u7B7E}"),
  t4("from-and", "FROM \u591A\u6765\u6E90 AND / -\u6392\u9664", 'FROM "${1:\u6587\u4EF6\u5939}" AND -"${2:\u5F52\u6863}" AND #${3:\u9879\u76EE}'),
  t4("where", "WHERE \u6761\u4EF6", "WHERE ${1:!completed} AND ${2:file.name != this.file.name}"),
  t4("where-date", "WHERE \u6700\u8FD1 7 \u5929", "WHERE file.mtime >= date(today) - dur(7 days)"),
  t4("where-contains", "WHERE contains \u5305\u542B", 'WHERE contains(${1:string(file.tags)}, "${2:\u6807\u7B7E}")'),
  t4("sort", "SORT \u6392\u5E8F", "SORT ${1:file.mtime} DESC, ${2:file.name} ASC"),
  t4("groupby", "GROUP BY \u5206\u7EC4", "GROUP BY ${1:file.folder}"),
  t4("flatten", "FLATTEN \u5C55\u5F00", "FLATTEN ${1:file.tasks} AS task"),
  t4("limit", "LIMIT \u9650\u5236", "LIMIT ${1:20}"),
  t4("date-helper", "\u65E5\u671F\u51FD\u6570 date() / dur()", "date(today) - dur(${1:7} days)"),
  t4("link-helper", "link() / choice()", '${1:choice}(${2:done}, "\u2705", "\u2B1C")'),
  t4("inline", "\u884C\u5185\u67E5\u8BE2 `= \u2026`", "`= ${1:this.file.name}`"),
  t4("inline-date", "\u884C\u5185\u65E5\u671F `= date(today)`", "`= date(today)`"),
  t4("dataviewjs", "dataviewjs \u811A\u672C\u5757", '```dataviewjs\ndv.table(\n  ["\u7B14\u8BB0", "\u4FEE\u6539\u65F6\u95F4"],\n  dv.pages(\'"${1:\u6587\u4EF6\u5939}"\').map((p) => [p.file.link, p.file.mtime])\n)\n```'),
  t4("dv-pages", "dv.pages \u904D\u5386", 'dv.pages(\'"${1:\u6587\u4EF6\u5939}"\').where((p) => ${2:p.completed}).sort((p) => p.file.mtime, "desc")'),
  t4("dv-list", "dv.list \u5217\u8868", "dv.list(dv.pages('\"${1:\u6587\u4EF6\u5939}\"').limit(${2:10}).file.link)")
];
var TEMPLATER = [
  t4("tp.date.now", "\u5F53\u524D\u65E5\u671F tp.date.now()", '<% tp.date.now("YYYY-MM-DD") %>'),
  t4("tp.date.time", "\u5F53\u524D\u65F6\u95F4 tp.date.now(\u65F6\u95F4)", '<% tp.date.now("HH:mm") %>'),
  t4("tp.date.offset", "\u504F\u79FB\u65E5\u671F\uFF08\u660E\u5929 / \u6628\u5929\uFF09", '<% tp.date.now("YYYY-MM-DD", ${1:1}) %>'),
  t4("tp.date.tomorrow", "\u660E\u5929 tp.date.tomorrow()", '<% tp.date.tomorrow("YYYY-MM-DD") %>'),
  t4("tp.date.yesterday", "\u6628\u5929 tp.date.yesterday()", '<% tp.date.yesterday("YYYY-MM-DD") %>'),
  t4("tp.file.title", "\u7B14\u8BB0\u6807\u9898 tp.file.title", "<% tp.file.title %>"),
  t4("tp.file.path", "\u7B14\u8BB0\u8DEF\u5F84 tp.file.path()", "<% tp.file.path(true) %>"),
  t4("tp.file.folder", "\u6240\u5728\u6587\u4EF6\u5939 tp.file.folder()", "<% tp.file.folder(true) %>"),
  t4("tp.file.creation", "\u521B\u5EFA\u65F6\u95F4 tp.file.creation_date()", '<% tp.file.creation_date("YYYY-MM-DD HH:mm") %>'),
  t4("tp.file.modified", "\u4FEE\u6539\u65F6\u95F4 tp.file.last_modified_date()", '<% tp.file.last_modified_date("YYYY-MM-DD HH:mm") %>'),
  t4("tp.file.cursor", "\u5149\u6807\u4F4D\u7F6E tp.file.cursor()", "<% tp.file.cursor(${1:1}) %>"),
  t4("tp.file.include", "\u5D4C\u5165\u53E6\u4E00\u7BC7\u7B14\u8BB0 tp.file.include()", '<% tp.file.include("[[${1:\u6A21\u677F\u540D}]]") %>'),
  t4("tp.file.create_new", "\u6309\u6A21\u677F\u65B0\u5EFA\u7B14\u8BB0 tp.file.create_new()", '<% await tp.file.create_new(tp.file.find_tfile("${1:\u6A21\u677F\u540D}"), "${2:\u6807\u9898}", true, "${3:\u6587\u4EF6\u5939}") %>'),
  t4("tp.file.move", "\u79FB\u52A8\u5F53\u524D\u7B14\u8BB0 tp.file.move()", '<% await tp.file.move("${1:\u6587\u4EF6\u5939}/${2:\u65B0\u540D\u79F0}") %>'),
  t4("tp.system.prompt", "\u5F39\u7A97\u8F93\u5165 tp.system.prompt()", '<% await tp.system.prompt("${1:\u8BF7\u8F93\u5165}", "${2:\u9ED8\u8BA4\u503C}") %>'),
  t4("tp.system.suggester", "\u5F39\u7A97\u5355\u9009 tp.system.suggester()", '<% await tp.system.suggester(["${1:\u9009\u9879 A}", "${2:\u9009\u9879 B}"], ["${3:a}", "${4:b}"]) %>'),
  t4("tp.system.clipboard", "\u8BFB\u526A\u8D34\u677F tp.system.clipboard()", "<% await tp.system.clipboard() %>"),
  t4("tp.web.daily_quote", "\u6BCF\u65E5\u4E00\u53E5 tp.web.daily_quote()", "<% await tp.web.daily_quote() %>"),
  t4("tp.web.random_picture", "\u968F\u673A\u56FE\u7247 tp.web.random_picture()", '<% await tp.web.random_picture("${1:800x400}", "${2:cat}") %>'),
  t4("tp.frontmatter", "\u8BFB\u53D6\u5C5E\u6027 tp.frontmatter", "<% tp.frontmatter.${1:tags} %>"),
  t4("tp.javascript", "JS \u6267\u884C\u5757 <%* %>", "<%*\n	const ${1:name} = ${2:tp.file.title};\n	tR += ${1:name};\n%>"),
  t4("tp.if", "\u6761\u4EF6\u5224\u65AD", '<%* if (${1:tp.file.title.includes("\u8349\u7A3F")}) { %>\n${2:\u8349\u7A3F\u5904\u7406}\n<%* } %>'),
  t4("tp.comment", "Templater \u6CE8\u91CA", "<%# ${1:\u6CE8\u91CA\u5185\u5BB9} %>")
];
var TASKS = [
  t4("due", "\u4EFB\u52A1 + \u622A\u6B62\u65E5\u671F \u{1F4C5}", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u{1F4C5} ${2:2026-01-01}"),
  t4("scheduled", "\u4EFB\u52A1 + \u8BA1\u5212\u65E5\u671F \u23F3", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u23F3 ${2:2026-01-01}"),
  t4("start", "\u4EFB\u52A1 + \u5F00\u59CB\u65E5\u671F \u{1F6EB}", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u{1F6EB} ${2:2026-01-01}"),
  t4("created", "\u4EFB\u52A1 + \u521B\u5EFA\u65E5\u671F \u2795", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u2795 ${2:2026-01-01}"),
  t4("done-date", "\u5DF2\u5B8C\u6210\u4EFB\u52A1 + \u5B8C\u6210\u65E5\u671F \u2705", "- [x] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u2705 ${2:2026-01-02}"),
  t4("cancelled", "\u5DF2\u53D6\u6D88\u4EFB\u52A1 \u274C", "- [-] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u274C ${2:2026-01-02}"),
  t4("recur", "\u5FAA\u73AF\u4EFB\u52A1 \u{1F501}", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u{1F501} every ${2:week} \u{1F4C5} ${3:2026-01-01}"),
  t4("recur-done", "\u5B8C\u6210\u540E\u91CD\u7F6E\u5FAA\u73AF", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u{1F501} every ${2:week} when done \u{1F4C5} ${3:2026-01-01}"),
  t4("priority", "\u4F18\u5148\u7EA7\uFF08\u9AD8 / \u4E2D / \u4F4E\uFF09", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u23EB\n- [ ] ${2:\u4EFB\u52A1\u63CF\u8FF0} \u{1F53C}\n- [ ] ${3:\u4EFB\u52A1\u63CF\u8FF0} \u{1F53D}"),
  t4("highest", "\u6700\u9AD8 / \u6700\u4F4E\u4F18\u5148\u7EA7", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u{1F53A}\n- [ ] ${2:\u4EFB\u52A1\u63CF\u8FF0} \u23EC"),
  t4("id", "\u4EFB\u52A1 ID \u4E0E\u4F9D\u8D56", "- [ ] ${1:\u524D\u7F6E\u4EFB\u52A1} \u{1F194} ${2:abc123}\n- [ ] ${3:\u540E\u7EED\u4EFB\u52A1} \u26D4 ${2:abc123}"),
  t4("full", "\u5B8C\u6574\u4EFB\u52A1\u5B57\u6BB5\u793A\u4F8B", "- [ ] ${1:\u4EFB\u52A1\u63CF\u8FF0} \u23EB \u{1F501} every week \u2795 ${2:2026-01-01} \u{1F6EB} ${2:2026-01-01} \u23F3 ${3:2026-01-05} \u{1F4C5} ${4:2026-01-07} \u{1F194} ${5:task1}"),
  t4("query", "Tasks \u67E5\u8BE2\u5757", "```tasks\nnot done\npath does not include ${1:\u6A21\u677F}\ndue before ${2:next week}\nsort by due\ngroup by priority\nlimit ${3:20}\n```"),
  t4("query-done", "Tasks \u67E5\u8BE2\u5DF2\u5B8C\u6210", "```tasks\ndone\nhappens in the last ${1:7} days\nsort by done reverse\n```"),
  t4("query-filter", "Tasks \u5E38\u7528\u7B5B\u9009", "```tasks\nnot done\nis recurring\npriority is high\npath includes ${1:\u9879\u76EE}\n```")
];
var KANBAN = [
  t4("board", "\u770B\u677F\u9AA8\u67B6\uFF08frontmatter + \u4E09\u5217\uFF09", "---\nkanban-plugin: board\n---\n\n## ${1:\u5F85\u529E}\n\n- [ ] ${2:\u5361\u7247\u4E00}\n- [ ] ${3:\u5361\u7247\u4E8C}\n\n## ${4:\u8FDB\u884C\u4E2D}\n\n- [ ] ${5:\u5361\u7247\u4E09}\n\n## ${6:\u5DF2\u5B8C\u6210}\n\n- [x] ${7:\u5361\u7247\u56DB}\n"),
  t4("frontmatter", "\u770B\u677F frontmatter", "---\nkanban-plugin: board\n---"),
  t4("column", "\u770B\u677F\u5217", "## ${1:\u5217\u540D}\n"),
  t4("card", "\u770B\u677F\u5361\u7247", "- [ ] ${1:\u5361\u7247\u5185\u5BB9}"),
  t4("card-done", "\u770B\u677F\u5DF2\u5B8C\u6210\u5361\u7247", "- [x] ${1:\u5361\u7247\u5185\u5BB9}"),
  t4("archive", "\u770B\u677F\u5F52\u6863\u533A", "***\n\n## Archive\n\n- [ ] ${1:\u5F52\u6863\u5361\u7247}"),
  t4("date", "\u65E5\u671F\u5B57\u6BB5\uFF08\u65E5\u671F\u63D2\u4EF6\uFF09", "\u{1F4C5} ${1:2026-01-01}")
];
var ADMONITION = [
  t4("note", "Admonition \u63D0\u793A\u6846", "```ad-${1:note}\ntitle: ${2:\u6807\u9898}\n${3:\u5185\u5BB9}\n```"),
  t4("collapse", "Admonition \u53EF\u6298\u53E0", "```ad-${1:note}\ncollapse: ${2:open}\ntitle: ${3:\u6807\u9898}\n${4:\u5185\u5BB9}\n```"),
  t4("forbid", "Admonition \u7981\u6B62\u6298\u53E0", "```ad-${1:warning}\ncollapse: none\ntitle: ${2:\u6807\u9898}\n${3:\u5185\u5BB9}\n```"),
  t4("notitle", "Admonition \u4E0D\u8981\u6807\u9898", "```ad-${1:note}\nno-title\n${2:\u5185\u5BB9}\n```"),
  t4("icon", "Admonition \u81EA\u5B9A\u4E49\u56FE\u6807\u4E0E\u989C\u8272", "```ad-${1:tip}\ntitle: ${2:\u6807\u9898}\nicon: ${3:pencil}\ncolor: ${4:200, 30, 30}\n${5:\u5185\u5BB9}\n```"),
  t4("adjacent", "Admonition \u76F8\u90BB\u5D4C\u5957", "```ad-note\ntitle: \u5916\u6846\n\n```ad-tip\ntitle: \u5185\u6846\n\u5185\u5BB9\n```\n```"),
  t4("types", "Admonition \u7C7B\u578B\u901F\u67E5", "```ad-note\nnote / abstract / info / todo / tip / success\nquestion / warning / failure / danger / bug / example / quote\n```"),
  t4("callout", "Callout \u4E0E Admonition \u8F6C\u6362", "> [!${1:note}] ${2:\u6807\u9898}\n> ${3:\u5185\u5BB9}")
];
var EXCALIDRAW = [
  t4("embed", "\u5D4C\u5165 Excalidraw \u7ED8\u56FE", "![[${1:\u7ED8\u56FE.excalidraw}]]"),
  t4("embed-size", "\u5D4C\u5165\u5E76\u6307\u5B9A\u5C3A\u5BF8", "![[${1:\u7ED8\u56FE.excalidraw}|${2:600}]]"),
  t4("embed-group", "\u5D4C\u5165\u5206\u7EC4", "![[${1:\u7ED8\u56FE.excalidraw}#^group=${2:groupid}]]"),
  t4("link", "\u94FE\u63A5\u5230\u7ED8\u56FE", "[[${1:\u7ED8\u56FE.excalidraw}]]"),
  t4("new", "\u65B0\u5EFA\u7ED8\u56FE\u94FE\u63A5", "[[${1:\u65B0\u7ED8\u56FE}.excalidraw]]"),
  t4("embed-svg", "\u5D4C\u5165\u5BFC\u51FA\u7684 SVG", "![[${1:\u7ED8\u56FE.excalidraw}.svg]]")
];
var METABIND = [
  t4("input-text", "\u6587\u672C\u8F93\u5165 INPUT[text]", "`INPUT[text:${1:\u5C5E\u6027\u540D}]`"),
  t4("input-text-ph", "\u5E26\u5360\u4F4D\u63D0\u793A\u7684\u6587\u672C\u8F93\u5165", "`INPUT[text(placeholder(${2:\u8BF7\u8F93\u5165})):${1:\u5C5E\u6027\u540D}]`"),
  t4("input-number", "\u6570\u5B57\u8F93\u5165 INPUT[number]", "`INPUT[number:${1:\u6570\u91CF}]`"),
  t4("input-slider", "\u6ED1\u5757 INPUT[slider]", "`INPUT[slider(minValue(${2:0}), maxValue(${3:100})):${1:\u8FDB\u5EA6}]`"),
  t4("input-select", "\u4E0B\u62C9\u9009\u62E9 INPUT[select]", "`INPUT[select(option(${2:\u9009\u9879 A}), option(${3:\u9009\u9879 B})):${1:\u72B6\u6001}]`"),
  t4("input-toggle", "\u5F00\u5173 INPUT[toggle]", "`INPUT[toggle:${1:\u5DF2\u5B8C\u6210}]`"),
  t4("input-date", "\u65E5\u671F\u9009\u62E9 INPUT[datePicker]", "`INPUT[datePicker:${1:\u622A\u6B62\u65E5\u671F}]`"),
  t4("view", "\u53EA\u8BFB\u5C55\u793A VIEW", "`VIEW[{${1:\u5C5E\u6027\u540D}}]`"),
  t4("view-calc", "VIEW \u8868\u8FBE\u5F0F", "`VIEW[{${1:\u6570\u91CF}} * ${2:2}]`"),
  t4("button", "\u6309\u94AE\u5F15\u7528 BUTTON", "`BUTTON[${1:button-id}]`"),
  t4("button-block", "meta-bind-button \u4EE3\u7801\u5757", "```meta-bind-button\nlabel: ${1:\u6309\u94AE\u6587\u5B57}\nicon: ${2:pencil}\nstyle: primary\nactions:\n  - type: command\n    command: ${3:\u547D\u4EE4 id}\n```"),
  t4("button-update", "\u6309\u94AE\uFF1A\u66F4\u65B0\u5C5E\u6027", '```meta-bind-button\nlabel: ${1:\u6807\u8BB0\u5B8C\u6210}\nstyle: primary\nactions:\n  - type: updateMetadata\n    bindTarget: ${2:done}\n    evaluate: false\n    value: "true"\n```'),
  t4("button-link", "\u6309\u94AE\uFF1A\u6253\u5F00\u94FE\u63A5", "```meta-bind-button\nlabel: ${1:\u6253\u5F00}\nstyle: default\nactions:\n  - type: openLink\n    link: ${2:https://example.com}\n```"),
  t4("embed", "meta-bind-embed \u5185\u5D4C\u8868\u5355", "```meta-bind-embed\n[[${1:\u8868\u5355\u7B14\u8BB0}]]\n```")
];
var BUTTONS = [
  t4("template", "\u6309\u94AE\uFF1A\u6309\u6A21\u677F\u65B0\u5EFA", "```button\nname ${1:\u65B0\u5EFA\u65E5\u8BB0}\ntype note\naction ${2:\u6A21\u677F\u540D}\n```"),
  t4("append", "\u6309\u94AE\uFF1A\u8FFD\u52A0\u6A21\u677F", "```button\nname ${1:\u8FFD\u52A0\u5185\u5BB9}\ntype append template\naction ${2:\u6A21\u677F\u540D}\n```"),
  t4("prepend", "\u6309\u94AE\uFF1A\u524D\u7F6E\u6A21\u677F", "```button\nname ${1:\u524D\u7F6E\u5185\u5BB9}\ntype prepend template\naction ${2:\u6A21\u677F\u540D}\n```"),
  t4("command", "\u6309\u94AE\uFF1A\u6267\u884C\u547D\u4EE4", "```button\nname ${1:\u6267\u884C\u547D\u4EE4}\ntype command\naction ${2:\u547D\u4EE4 id}\n```"),
  t4("link", "\u6309\u94AE\uFF1A\u6253\u5F00\u94FE\u63A5", "```button\nname ${1:\u6253\u5F00\u94FE\u63A5}\ntype link\naction ${2:https://example.com}\n```"),
  t4("line", "\u6309\u94AE\uFF1A\u63D2\u5165\u4E00\u884C", "```button\nname ${1:\u63D2\u5165\u4E00\u884C}\ntype line\naction ${2:\u6587\u672C\u5185\u5BB9}\n```")
];
var CHARTS = [
  t4("line", "\u6298\u7EBF\u56FE line", "```chart\ntype: line\nlabels: [${1:\u4E00\u6708}, ${2:\u4E8C\u6708}, ${3:\u4E09\u6708}]\nseries:\n  - title: ${4:\u7CFB\u5217 1}\n    data: [${5:10}, ${6:20}, ${7:30}]\nbeginAtZero: true\n```"),
  t4("bar", "\u67F1\u72B6\u56FE bar", "```chart\ntype: bar\nlabels: [${1:A}, ${2:B}, ${3:C}]\nseries:\n  - title: ${4:\u9500\u552E\u989D}\n    data: [${5:12}, ${6:19}, ${7:8}]\nbeginAtZero: true\n```"),
  t4("pie", "\u997C\u56FE pie", "```chart\ntype: pie\nlabels: [${1:\u5206\u7C7B A}, ${2:\u5206\u7C7B B}, ${3:\u5206\u7C7B C}]\nseries:\n  - title: ${4:\u5360\u6BD4}\n    data: [${5:30}, ${6:50}, ${7:20}]\n```"),
  t4("doughnut", "\u73AF\u5F62\u56FE doughnut", "```chart\ntype: doughnut\nlabels: [${1:\u5B8C\u6210}, ${2:\u672A\u5B8C\u6210}]\nseries:\n  - title: ${3:\u8FDB\u5EA6}\n    data: [${4:70}, ${5:30}]\n```"),
  t4("radar", "\u96F7\u8FBE\u56FE radar", "```chart\ntype: radar\nlabels: [${1:\u7EF4\u5EA6 A}, ${2:\u7EF4\u5EA6 B}, ${3:\u7EF4\u5EA6 C}]\nseries:\n  - title: ${4:\u80FD\u529B}\n    data: [${5:3}, ${6:4}, ${7:2}]\n```"),
  t4("multi", "\u591A\u7CFB\u5217\u56FE\u8868", "```chart\ntype: line\nlabels: [${1:Q1}, ${2:Q2}, ${3:Q3}, ${4:Q4}]\nseries:\n  - title: ${5:\u6536\u5165}\n    data: [${6:10}, ${7:15}, ${8:20}, ${9:25}]\n  - title: ${10:\u6210\u672C}\n    data: [${11:8}, ${12:10}, ${13:14}, ${14:16}]\ntension: 0.3\nlegend: true\n```"),
  t4("options", "\u56FE\u8868\u5E38\u7528\u9009\u9879", "width: ${1:80%}\nheight: ${2:300px}\nbeginAtZero: true\nlegend: ${3:true}\ntension: ${4:0.3}")
];
var CANVAS = [
  t4("canvas", "Canvas \u6587\u4EF6\u9AA8\u67B6", '{\n  "nodes": [\n    { "id": "${1:node1}", "type": "text", "text": "${2:\u5185\u5BB9}", "x": 0, "y": 0, "width": 250, "height": 60 }\n  ],\n  "edges": []\n}'),
  t4("text", "\u6587\u672C\u8282\u70B9", '{ "id": "${1:id}", "type": "text", "text": "${2:\u5185\u5BB9}", "x": ${3:0}, "y": ${4:0}, "width": ${5:250}, "height": ${6:60} }'),
  t4("file", "\u6587\u4EF6\u8282\u70B9", '{ "id": "${1:id}", "type": "file", "file": "${2:\u7B14\u8BB0.md}", "x": ${3:0}, "y": ${4:0}, "width": ${5:250}, "height": ${6:60} }'),
  t4("link", "\u7F51\u9875\u8282\u70B9", '{ "id": "${1:id}", "type": "link", "url": "${2:https://example.com}", "x": ${3:0}, "y": ${4:0}, "width": ${5:250}, "height": ${6:60} }'),
  t4("group", "\u5206\u7EC4\u8282\u70B9", '{ "id": "${1:id}", "type": "group", "label": "${2:\u5206\u7EC4\u540D}", "x": ${3:-20}, "y": ${4:-20}, "width": ${5:600}, "height": ${6:300} }'),
  t4("edge", "\u8FDE\u7EBF", '{ "id": "${1:e1}", "fromNode": "${2:node1}", "fromSide": "right", "toNode": "${3:node2}", "toSide": "left", "label": "${4:\u8FDE\u7EBF}" }')
];
var DATAVIEW_CODE = [
  t4("table", "TABLE \u8868\u683C\u67E5\u8BE2", 'TABLE ${1:file.mtime} AS "\u4FEE\u6539\u65F6\u95F4", ${2:file.tags} AS "\u6807\u7B7E"\nFROM "${3:\u6587\u4EF6\u5939}"\nWHERE ${4:!completed}\nSORT ${1:file.mtime} DESC\nLIMIT ${5:20}'),
  t4("list", "LIST \u5217\u8868\u67E5\u8BE2", 'LIST FROM "${1:\u6587\u4EF6\u5939}"\nWHERE ${2:file.mtime >= date(today) - dur(7 days)}\nSORT file.mtime DESC'),
  t4("task", "TASK \u4EFB\u52A1\u67E5\u8BE2", 'TASK\nFROM "${1:\u6587\u4EF6\u5939}"\nWHERE !completed\nGROUP BY ${2:file.link}'),
  t4("calendar", "CALENDAR \u65E5\u5386\u67E5\u8BE2", 'CALENDAR ${1:file.mtime}\nFROM "${2:\u6587\u4EF6\u5939}"'),
  t4("from", "FROM \u6765\u6E90", 'FROM "${1:\u6587\u4EF6\u5939}"'),
  t4("where", "WHERE \u6761\u4EF6", "WHERE ${1:!completed} AND ${2:file.name != this.file.name}"),
  t4("sort", "SORT \u6392\u5E8F", "SORT ${1:file.mtime} DESC, ${2:file.name} ASC")
];
var DATAVIEWJS_CODE = [
  t4("table", "dv.table \u8868\u683C", 'dv.table(\n  ["\u7B14\u8BB0", "\u4FEE\u6539\u65F6\u95F4"],\n  dv.pages(\'"${1:\u6587\u4EF6\u5939}"\')\n    .sort((p) => p.file.mtime, "desc")\n    .limit(${2:20})\n    .map((p) => [p.file.link, p.file.mtime])\n)'),
  t4("list", "dv.list \u5217\u8868", "dv.list(dv.pages('\"${1:\u6587\u4EF6\u5939}\"').limit(${2:10}).file.link)"),
  t4("task", "dv.taskList \u4EFB\u52A1", `dv.taskList(dv.pages('"\${1:\u6587\u4EF6\u5939}"').file.tasks.where((x) => !x.completed))`),
  t4("paragraph", "dv.paragraph \u6587\u672C", 'dv.paragraph("\u5F53\u524D\u6587\u4EF6\u5939\uFF1A" + dv.current().file.folder)')
];
var TASKS_CODE = [
  t4("not-done", "\u672A\u5B8C\u6210\u4EFB\u52A1", "not done\nsort by due\ngroup by priority\nlimit ${1:20}"),
  t4("done", "\u5DF2\u5B8C\u6210\u4EFB\u52A1", "done\nhappens in the last ${1:7} days\nsort by done reverse"),
  t4("recurring", "\u5FAA\u73AF\u4EFB\u52A1", "not done\nis recurring\nsort by due"),
  t4("high", "\u9AD8\u4F18\u5148\u7EA7\u4EFB\u52A1", "not done\npriority is high\npath includes ${1:\u9879\u76EE}"),
  t4("filter", "\u5E38\u7528\u7B5B\u9009", "not done\npath does not include ${1:\u6A21\u677F}\ndue before ${2:next week}")
];
var ADMONITION_CODE = [
  t4("note", "note \u63D0\u793A\u6846", "title: ${1:\u6807\u9898}\n${2:\u5185\u5BB9}"),
  t4("tip", "tip \u63D0\u793A\u6846", "title: ${1:\u6807\u9898}\nicon: ${2:pencil}\n${3:\u5185\u5BB9}"),
  t4("warning", "warning \u8B66\u544A\u6846", "title: ${1:\u6807\u9898}\ncolor: ${2:200, 30, 30}\n${3:\u5185\u5BB9}"),
  t4("collapse", "\u53EF\u6298\u53E0\u63D0\u793A\u6846", "collapse: ${1:open}\ntitle: ${2:\u6807\u9898}\n${3:\u5185\u5BB9}"),
  t4("notitle", "\u65E0\u6807\u9898\u63D0\u793A\u6846", "no-title\n${1:\u5185\u5BB9}")
];
var CHARTS_CODE = [
  t4("bar", "\u67F1\u72B6\u56FE\u914D\u7F6E", "type: bar\nlabels: [${1:A}, ${2:B}, ${3:C}]\nseries:\n  - title: ${4:\u9500\u552E\u989D}\n    data: [${5:12}, ${6:19}, ${7:8}]\nbeginAtZero: true"),
  t4("line", "\u6298\u7EBF\u56FE\u914D\u7F6E", "type: line\nlabels: [${1:\u4E00\u6708}, ${2:\u4E8C\u6708}, ${3:\u4E09\u6708}]\nseries:\n  - title: ${4:\u7CFB\u5217 1}\n    data: [${5:10}, ${6:20}, ${7:30}]\nbeginAtZero: true"),
  t4("pie", "\u997C\u56FE\u914D\u7F6E", "type: pie\nlabels: [${1:\u5206\u7C7B A}, ${2:\u5206\u7C7B B}, ${3:\u5206\u7C7B C}]\nseries:\n  - title: ${4:\u5360\u6BD4}\n    data: [${5:30}, ${6:50}, ${7:20}]"),
  t4("doughnut", "\u73AF\u5F62\u56FE\u914D\u7F6E", "type: doughnut\nlabels: [${1:\u5B8C\u6210}, ${2:\u672A\u5B8C\u6210}]\nseries:\n  - title: ${3:\u8FDB\u5EA6}\n    data: [${4:70}, ${5:30}]"),
  t4("radar", "\u96F7\u8FBE\u56FE\u914D\u7F6E", "type: radar\nlabels: [${1:\u7EF4\u5EA6 A}, ${2:\u7EF4\u5EA6 B}, ${3:\u7EF4\u5EA6 C}]\nseries:\n  - title: ${4:\u80FD\u529B}\n    data: [${5:3}, ${6:4}, ${7:2}]"),
  t4("multi", "\u591A\u7CFB\u5217\u56FE\u8868", "type: line\nlabels: [${1:Q1}, ${2:Q2}, ${3:Q3}, ${4:Q4}]\nseries:\n  - title: ${5:\u6536\u5165}\n    data: [${6:10}, ${7:15}, ${8:20}, ${9:25}]\n  - title: ${10:\u6210\u672C}\n    data: [${11:8}, ${12:10}, ${13:14}, ${14:16}]\ntension: 0.3\nlegend: true"),
  t4("options", "\u56FE\u8868\u5E38\u7528\u9009\u9879", "width: ${1:80%}\nheight: ${2:300px}\nbeginAtZero: true\nlegend: ${3:true}\ntension: ${4:0.3}")
];

// plugins/code-assist/src/templates.js
var BUILTIN_FENCES = {
  js: "js",
  ts: "ts",
  python: "python",
  bash: "bash",
  powershell: "powershell",
  go: "go",
  rust: "rust",
  java: "java",
  csharp: "csharp",
  c: "c",
  cpp: "cpp",
  kotlin: "kotlin",
  swift: "swift",
  php: "php",
  ruby: "ruby",
  lua: "lua",
  r: "r",
  julia: "julia",
  dart: "dart",
  html: "html",
  css: "css",
  mermaid: "mermaid",
  sql: "sql",
  mongo: "mongodb",
  redis: "redis",
  latex: "latex",
  physics: "latex",
  matlab: "matlab",
  spice: "spice",
  verilog: "verilog",
  vhdl: "vhdl",
  yaml: "yaml",
  json: "json",
  toml: "toml",
  docker: "dockerfile",
  make: "makefile",
  git: "bash"
};
var GROUPS = [
  /* ---- Obsidian 原生语法与常用插件 ---- */
  { id: "obsidian", name: "Obsidian \u8BED\u6CD5", category: "Obsidian", aliases: ["obsidian", "md", "markdown", "note", "wiki", "embed", "iframe", "video", "web"], items: OBSIDIAN },
  { id: "dataview", name: "Dataview", category: "Obsidian \u63D2\u4EF6", aliases: ["dataview", "dataviewjs", "dql", "dv"], items: DATAVIEW },
  { id: "dataview-code", name: "Dataview \u4EE3\u7801\u5757", category: "Obsidian \u63D2\u4EF6", aliases: ["dataview-code", "dataview-codeblock", "dql-code"], fence: "dataview", type: "codeblock", items: DATAVIEW_CODE },
  { id: "dataviewjs-code", name: "DataviewJS \u4EE3\u7801\u5757", category: "Obsidian \u63D2\u4EF6", aliases: ["dataviewjs-code", "dataviewjs-block", "dvjs"], fence: "dataviewjs", type: "codeblock", items: DATAVIEWJS_CODE },
  { id: "templater", name: "Templater", category: "Obsidian \u63D2\u4EF6", aliases: ["templater", "tp", "ejs"], items: TEMPLATER },
  { id: "tasks", name: "Tasks \u4EFB\u52A1", category: "Obsidian \u63D2\u4EF6", aliases: ["tasks", "task"], items: TASKS },
  { id: "tasks-code", name: "Tasks \u67E5\u8BE2\u4EE3\u7801\u5757", category: "Obsidian \u63D2\u4EF6", aliases: ["tasks-code", "tasks-query", "task-query"], fence: "tasks", type: "codeblock", items: TASKS_CODE },
  { id: "kanban", name: "Kanban \u770B\u677F", category: "Obsidian \u63D2\u4EF6", aliases: ["kanban"], items: KANBAN },
  { id: "admonition", name: "Admonition \u63D0\u793A\u6846", category: "Obsidian \u63D2\u4EF6", aliases: ["admonition", "admonitions", "ad-note"], items: ADMONITION },
  { id: "admonition-code", name: "Admonition \u4EE3\u7801\u5757", category: "Obsidian \u63D2\u4EF6", aliases: ["admonition-code", "ad-note-code"], fence: "ad-note", type: "codeblock", items: ADMONITION_CODE },
  { id: "excalidraw", name: "Excalidraw \u624B\u7ED8", category: "Obsidian \u63D2\u4EF6", aliases: ["excalidraw"], items: EXCALIDRAW },
  { id: "metabind", name: "Meta Bind \u8868\u5355", category: "Obsidian \u63D2\u4EF6", aliases: ["meta-bind", "metabind", "mb", "meta-bind-button"], items: METABIND },
  { id: "buttons", name: "Buttons \u6309\u94AE", category: "Obsidian \u63D2\u4EF6", aliases: ["button", "buttons"], items: BUTTONS },
  { id: "charts", name: "Obsidian Charts", category: "Obsidian \u63D2\u4EF6", aliases: ["chart", "charts"], items: CHARTS },
  { id: "charts-code", name: "Charts \u56FE\u8868\u4EE3\u7801\u5757", category: "Obsidian \u63D2\u4EF6", aliases: ["charts-code", "chart-code"], fence: "chart", type: "codeblock", items: CHARTS_CODE },
  { id: "canvas", name: "Canvas \u767D\u677F JSON", category: "Obsidian \u63D2\u4EF6", aliases: ["jsoncanvas", "json-canvas", "canvas"], items: CANVAS },
  /* ---- 编程语言 ---- */
  { id: "js", name: "JavaScript", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["js", "javascript", "jsx", "mjs", "cjs", "node", "react", "ecmascript"], items: JS },
  { id: "ts", name: "TypeScript", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["ts", "typescript", "tsx", "mts", "cts"], extends: "js", items: TS },
  { id: "python", name: "Python", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["python", "py", "python3", "py3"], items: PY },
  { id: "bash", name: "Shell", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["bash", "sh", "shell", "zsh", "console", "terminal", "ksh"], items: BASH },
  { id: "powershell", name: "PowerShell", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["powershell", "ps1", "pwsh"], items: PS1 },
  { id: "go", name: "Go", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["go", "golang"], items: GO },
  { id: "rust", name: "Rust", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["rust", "rs"], items: RUST },
  { id: "java", name: "Java", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["java"], items: JAVA },
  { id: "csharp", name: "C# / Unity", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["csharp", "cs", "c#", "unity"], items: CS },
  { id: "c", name: "C", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["c", "h"], items: [] },
  { id: "cpp", name: "C++ / Arduino", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["cpp", "c++", "cxx", "cc", "hpp", "arduino", "ino"], items: [] },
  { id: "kotlin", name: "Kotlin / Android", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["kotlin", "kt", "android"], items: KOTLIN },
  { id: "swift", name: "Swift / iOS", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["swift", "ios"], items: SWIFT },
  { id: "php", name: "PHP", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["php"], items: PHP },
  { id: "ruby", name: "Ruby", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["ruby", "rb"], items: RUBY },
  { id: "lua", name: "Lua", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["lua"], items: LUA },
  { id: "r", name: "R", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["r", "rscript"], items: R },
  { id: "julia", name: "Julia", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["julia", "jl"], items: JULIA },
  { id: "dart", name: "Dart / Flutter", category: "\u7F16\u7A0B\u8BED\u8A00", aliases: ["dart", "flutter"], items: DART },
  /* ---- Web / 可视化 ---- */
  { id: "html", name: "HTML", category: "Web / \u53EF\u89C6\u5316", aliases: ["html", "htm", "xml", "vue", "svg"], items: HTML },
  { id: "css", name: "CSS", category: "Web / \u53EF\u89C6\u5316", aliases: ["css", "scss", "sass", "less", "styl", "stylus"], items: CSS },
  { id: "mermaid", name: "Mermaid", category: "Web / \u53EF\u89C6\u5316", aliases: ["mermaid", "mmd"], items: MERMAID },
  /* ---- 数据 / 数据库 ---- */
  { id: "sql", name: "SQL / \u6570\u636E\u5E93", category: "\u6570\u636E / \u6570\u636E\u5E93", aliases: ["sql", "mysql", "mariadb", "postgres", "postgresql", "psql", "sqlite", "sqlite3", "oracle", "tsql", "plsql"], items: SQL },
  { id: "mongo", name: "MongoDB", category: "\u6570\u636E / \u6570\u636E\u5E93", aliases: ["mongodb", "mongo", "bson"], items: MONGO },
  { id: "redis", name: "Redis", category: "\u6570\u636E / \u6570\u636E\u5E93", aliases: ["redis"], items: REDIS },
  /* ---- 理科 / 工程 ---- */
  { id: "latex", name: "\u6570\u5B66\u516C\u5F0F\uFF08LaTeX\uFF09", category: "\u7406\u79D1 / \u5DE5\u7A0B", aliases: ["latex", "tex", "math", "formula", "katex", "mathjax", "\u516C\u5F0F"], items: MATH },
  { id: "physics", name: "\u7269\u7406\u516C\u5F0F", category: "\u7406\u79D1 / \u5DE5\u7A0B", aliases: ["latex", "tex", "math", "formula", "katex", "physics", "\u7269\u7406"], items: PHYSICS },
  { id: "matlab", name: "MATLAB / \u4EFF\u771F", category: "\u7406\u79D1 / \u5DE5\u7A0B", aliases: ["matlab", "octave", "simulink", "m", "mscript", "simscape"], items: MATLAB },
  { id: "spice", name: "\u7535\u8DEF\u4EFF\u771F\uFF08SPICE\uFF09", category: "\u7406\u79D1 / \u5DE5\u7A0B", aliases: ["spice", "sp", "cir", "net", "ltspice", "ngspice", "pspice", "hspice", "spectre"], items: SPICE },
  { id: "verilog", name: "Verilog / SystemVerilog", category: "\u7406\u79D1 / \u5DE5\u7A0B", aliases: ["verilog", "v", "sv", "systemverilog", "vh"], items: VERILOG },
  { id: "vhdl", name: "VHDL", category: "\u7406\u79D1 / \u5DE5\u7A0B", aliases: ["vhdl"], items: VHDL },
  /* ---- 配置 / 工具 ---- */
  { id: "yaml", name: "YAML", category: "\u914D\u7F6E / \u5DE5\u5177", aliases: ["yaml", "yml"], items: YAML },
  { id: "json", name: "JSON", category: "\u914D\u7F6E / \u5DE5\u5177", aliases: ["json", "jsonc"], items: JSON2 },
  { id: "toml", name: "TOML / INI", category: "\u914D\u7F6E / \u5DE5\u5177", aliases: ["toml", "ini", "conf"], items: TOML },
  { id: "docker", name: "Docker", category: "\u914D\u7F6E / \u5DE5\u5177", aliases: ["docker", "dockerfile", "compose"], items: DOCKER },
  { id: "make", name: "Makefile", category: "\u914D\u7F6E / \u5DE5\u5177", aliases: ["make", "makefile", "mk"], items: MAKE },
  { id: "git", name: "Git", category: "\u914D\u7F6E / \u5DE5\u5177", aliases: ["git"], items: GIT }
];
var BUILTIN_GROUP_IDS = new Set(GROUPS.map((g) => g.id));
var C_CORE = [
  { label: "main", detail: "main \u51FD\u6570", body: "int main(int argc, char** argv) {\n	$0\n	return 0;\n}" },
  { label: "for", detail: "for \u5FAA\u73AF", body: "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n	$0\n}" },
  { label: "while", detail: "while \u5FAA\u73AF", body: "while (${1:cond}) {\n	$0\n}" },
  { label: "if", detail: "if \u5224\u65AD", body: "if (${1:cond}) {\n	$0\n}" },
  { label: "printf", detail: "printf", body: 'printf("${1:%s}\\n", ${2:value});' },
  { label: "scanf", detail: "scanf", body: 'scanf("${1:%d}", &${2:value});' },
  { label: "struct", detail: "\u7ED3\u6784\u4F53", body: "struct ${1:Name} {\n	${2:int} ${3:field};\n};" },
  { label: "typedef", detail: "typedef", body: "typedef struct ${1:Name} {\n	${2:int} ${3:value};\n} ${1:Name};" },
  { label: "malloc", detail: "malloc / free", body: "${1:int}* ${2:buf} = malloc(sizeof(${1:int}) * ${3:n});\nif (!${2:buf}) return -1;\n$0\nfree(${2:buf});" },
  { label: "ptr", detail: "\u6307\u9488\u904D\u5386", body: "for (${1:int}* p = ${2:arr}; p < ${2:arr} + ${3:n}; p++) {\n	$0\n}" },
  { label: "swap", detail: "\u4EA4\u6362\u4E24\u6570", body: "void swap(${1:int}* a, ${1:int}* b) {\n	${1:int} t = *a;\n	*a = *b;\n	*b = t;\n}" },
  { label: "#include", detail: "\u5934\u6587\u4EF6", body: "#include <${1:stdio.h}>\n#include <${2:stdlib.h}>" },
  { label: "#define", detail: "\u5B8F\u5B9A\u4E49", body: "#define ${1:MAX(a, b)} ((a) > (b) ? (a) : (b))" },
  { label: "#ifdef", detail: "\u6761\u4EF6\u7F16\u8BD1", body: "#ifndef ${1:HEADER_H}\n#define ${1:HEADER_H}\n\n$0\n\n#endif" },
  { label: "file", detail: "\u8BFB\u6587\u4EF6", body: 'FILE* fp = fopen("${1:path}", "rb");\nif (!fp) { perror("fopen"); return -1; }\nchar buf[${2:1024}];\nwhile (fgets(buf, sizeof buf, fp)) {\n	$0\n}\nfclose(fp);' },
  { label: "bit", detail: "\u4F4D\u64CD\u4F5C", body: "${1:x} |= (1u << ${2:n});   // \u7F6E\u4F4D\n${1:x} &= ~(1u << ${2:n});  // \u6E05\u4F4D\nbool on = ${1:x} & (1u << ${2:n});" },
  { label: "debug", detail: "\u8C03\u8BD5\u6253\u5370\u5B8F", body: '#define LOG(fmt, ...) fprintf(stderr, "[%s:%d] " fmt "\\n", __FILE__, __LINE__, ##__VA_ARGS__)' },
  { label: "class", detail: "C++ \u7C7B", body: "class ${1:Name} {\npublic:\n	explicit ${1:Name}(${2:int v}) : ${3:value_}(v) {}\n\n	int ${3:value_}() const { return ${3:value_}; }\n\nprivate:\n	int ${3:value_};\n};" },
  { label: "vector", detail: "vector", body: "std::vector<${1:int}> ${2:items};\n${2:items}.push_back(${3:value});" },
  { label: "range", detail: "\u8303\u56F4 for", body: "for (const auto& ${1:item} : ${2:items}) {\n	$0\n}" },
  { label: "map", detail: "map / unordered_map", body: "std::unordered_map<${1:std::string}, ${2:int}> ${3:counts};\n${3:counts}[${4:key}] += 1;" },
  { label: "unique", detail: "unique_ptr", body: "auto ${1:ptr} = std::make_unique<${2:Widget}>(${3});" },
  { label: "lambda", detail: "lambda", body: "auto ${1:fn} = [${2:&}](${3:int x}) { return ${4:x * 2}; };" },
  { label: "iostream", detail: "\u8F93\u5165\u8F93\u51FA", body: 'std::cout << "${1:value: }" << ${2:value} << std::endl;' },
  { label: "arduino", detail: "Arduino setup / loop", body: "void setup() {\n	Serial.begin(${1:115200});\n	pinMode(${2:13}, OUTPUT);\n}\n\nvoid loop() {\n	$0\n	delay(${3:1000});\n}" },
  { label: "gpio", detail: "Arduino \u8BFB\u5199\u5F15\u811A", body: "digitalWrite(${1:13}, ${2:HIGH});\nint v = analogRead(${3:A0});\nSerial.println(v);" },
  { label: "i2c", detail: "Arduino I2C \u8BFB\u5BC4\u5B58\u5668", body: "Wire.beginTransmission(${1:0x3C});\nWire.write(${2:0x00});\nWire.endTransmission();\nWire.requestFrom(${1:0x3C}, ${3:1});\nint v = Wire.read();" }
];
var built = {};
var KEYWORDS = {};
var TEMPLATE_GROUPS = [];
var ALL_TEMPLATES = [];
var OBSIDIAN_TEMPLATES = [];
var CATEGORY_ORDER = ["Obsidian", "Obsidian \u63D2\u4EF6", "\u7F16\u7A0B\u8BED\u8A00", "Web / \u53EF\u89C6\u5316", "\u6570\u636E / \u6570\u636E\u5E93", "\u7406\u79D1 / \u5DE5\u7A0B", "\u914D\u7F6E / \u5DE5\u5177"];
function wrapCodeblock(fence, body) {
  return "```" + fence + "\n" + body + "\n```\n";
}
for (const g of GROUPS) {
  let items = g.items;
  if (g.id === "c" || g.id === "cpp") items = C_CORE;
  if (g.id === "cpp") {
    items = C_CORE.concat([
      { label: "template", detail: "\u6A21\u677F\u51FD\u6570", body: "template <typename T>\nT ${1:max}(const T& a, const T& b) {\n	return a > b ? a : b;\n}" },
      { label: "raii", detail: "RAII \u5305\u88C5", body: 'class ${1:File} {\npublic:\n	explicit ${1:File}(const char* path) : fp_(fopen(path, "rb")) {}\n	~${1:File}() { if (fp_) fclose(fp_); }\nprivate:\n	FILE* fp_;\n};' }
    ]);
  }
  if (g.extends && built[g.extends]) {
    items = built[g.extends].concat(items);
  }
  const category = g.category || "\u5176\u4ED6";
  const fence = g.fence || BUILTIN_FENCES[g.id] || "";
  const isCodeblock = g.type === "codeblock";
  const aliases = Array.from(/* @__PURE__ */ new Set([...g.aliases || [], ...fence ? [fence] : [], g.id])).map((x) => String(x).toLowerCase()).filter(Boolean);
  const group = {
    id: g.id,
    name: g.name,
    category,
    aliases,
    fence,
    syntaxType: g.type || "",
    items: items.map((it) => {
      const item = {
        ...it,
        group: g.name,
        groupId: g.id,
        category,
        aliases
      };
      if (isCodeblock) {
        item.syntaxType = "codeblock";
        item.fence = fence;
        item.noteBody = wrapCodeblock(fence, it.body);
      }
      return item;
    })
  };
  built[g.id] = group.items;
  TEMPLATE_GROUPS.push(group);
  ALL_TEMPLATES.push(...group.items);
  if (category === "Obsidian" || category === "Obsidian \u63D2\u4EF6") {
    OBSIDIAN_TEMPLATES.push(...group.items);
  }
  for (const a of aliases) {
    KEYWORDS[a] = (KEYWORDS[a] || []).concat(group.items);
  }
}
var SUPPORTED_LANGS = TEMPLATE_GROUPS.map((g) => g.name);
var TEMPLATE_COUNT = ALL_TEMPLATES.length;
function refreshMeta() {
  SUPPORTED_LANGS = TEMPLATE_GROUPS.map((g) => g.name);
  TEMPLATE_COUNT = ALL_TEMPLATES.length;
}
var PACK_SCHEMA = "ob-code-assist-pack@1";
var PACK_LIMITS = { maxGroups: 50, maxItems: 200, maxBodyLength: 2e4 };
var PACK_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
var GROUP_ID_RE = /^[a-z0-9][a-z0-9_-]*$/;
var FENCE_RE = /^[a-z0-9][a-z0-9_+#.-]*$/i;
var CUSTOM_PACK_IDS = /* @__PURE__ */ new Set();
function validateTemplatePack(pack) {
  const errors = [];
  if (!pack || typeof pack !== "object" || Array.isArray(pack)) {
    return { ok: false, errors: ["\u6A21\u677F\u5305\u5FC5\u987B\u662F JSON \u5BF9\u8C61"] };
  }
  const id = typeof pack.id === "string" ? pack.id.trim() : "";
  if (!PACK_ID_RE.test(id)) errors.push("pack.id \u53EA\u80FD\u5305\u542B\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u548C\u77ED\u6A2A\u7EBF\uFF08\u4F8B\u5982 my-plugin\uFF09");
  const name = typeof pack.name === "string" ? pack.name.trim() : "";
  if (!name) errors.push("\u7F3A\u5C11 pack.name");
  if (pack.schema !== PACK_SCHEMA) errors.push(`pack.schema \u5FC5\u987B\u662F "${PACK_SCHEMA}"`);
  const version = typeof pack.version === "string" && pack.version.trim() ? pack.version.trim() : "1.0.0";
  if (!Array.isArray(pack.groups) || pack.groups.length === 0) {
    errors.push("pack.groups \u5FC5\u987B\u662F\u975E\u7A7A\u6570\u7EC4");
    return { ok: false, errors };
  }
  if (pack.groups.length > PACK_LIMITS.maxGroups) {
    errors.push(`\u6A21\u677F\u5305\u6700\u591A ${PACK_LIMITS.maxGroups} \u4E2A\u5206\u7EC4\uFF08\u5F53\u524D ${pack.groups.length} \u4E2A\uFF09`);
  }
  const normalizedGroups = [];
  const seenGroupIds = /* @__PURE__ */ new Set();
  let totalItems = 0;
  pack.groups.forEach((g, gi) => {
    const prefix = `groups[${gi}]`;
    if (!g || typeof g !== "object" || Array.isArray(g)) {
      errors.push(`${prefix} \u5FC5\u987B\u662F\u5BF9\u8C61`);
      return;
    }
    const gid = typeof g.id === "string" ? g.id.trim() : "";
    if (!GROUP_ID_RE.test(gid)) {
      errors.push(`${prefix}.id \u53EA\u80FD\u5305\u542B\u5C0F\u5199\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u548C\u77ED\u6A2A\u7EBF`);
    } else if (seenGroupIds.has(gid)) {
      errors.push(`${prefix}.id \u91CD\u590D\uFF1A${gid}`);
    }
    if (gid) seenGroupIds.add(gid);
    const gname = typeof g.name === "string" ? g.name.trim() : "";
    if (!gname) errors.push(`${prefix}.name \u4E0D\u80FD\u4E3A\u7A7A`);
    const category = g.category === void 0 ? "Obsidian \u63D2\u4EF6" : String(g.category).trim();
    if (!CATEGORY_ORDER.includes(category)) {
      errors.push(`${prefix}.category \u5FC5\u987B\u662F\u4EE5\u4E0B\u4E4B\u4E00\uFF1A${CATEGORY_ORDER.join(" / ")}`);
    }
    const type = g.type === void 0 ? "markdown" : String(g.type).trim();
    if (type !== "codeblock" && type !== "markdown") {
      errors.push(`${prefix}.type \u53EA\u80FD\u662F "codeblock" \u6216 "markdown"`);
    }
    let fence = "";
    if (type === "codeblock") {
      fence = typeof g.fence === "string" ? g.fence.trim() : "";
      if (!fence) errors.push(`${prefix}.fence \u662F\u5FC5\u586B\u9879\uFF08type=codeblock \u65F6\uFF09`);
      else if (!FENCE_RE.test(fence)) errors.push(`${prefix}.fence \u53EA\u80FD\u5305\u542B\u5B57\u6BCD\u3001\u6570\u5B57\u548C _+#.-`);
    }
    const aliases = [];
    if (g.aliases !== void 0) {
      if (!Array.isArray(g.aliases)) {
        errors.push(`${prefix}.aliases \u5FC5\u987B\u662F\u5B57\u7B26\u4E32\u6570\u7EC4`);
      } else {
        g.aliases.forEach((a, ai) => {
          if (typeof a !== "string" || !a.trim()) {
            errors.push(`${prefix}.aliases[${ai}] \u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32`);
            return;
          }
          const v = a.trim().toLowerCase();
          if (v.length > 32) errors.push(`${prefix}.aliases[${ai}] \u8D85\u8FC7 32 \u4E2A\u5B57\u7B26`);
          else aliases.push(v);
        });
      }
    }
    if (!Array.isArray(g.items) || g.items.length === 0) {
      errors.push(`${prefix}.items \u5FC5\u987B\u662F\u975E\u7A7A\u6570\u7EC4`);
      return;
    }
    totalItems += g.items.length;
    if (totalItems > PACK_LIMITS.maxItems) {
      errors.push(`\u6A21\u677F\u5305\u6700\u591A ${PACK_LIMITS.maxItems} \u4E2A\u6A21\u677F\uFF08\u5F53\u524D\u5DF2\u8D85\u8FC7\uFF09`);
    }
    const items = [];
    g.items.forEach((it, ii) => {
      const p = `${prefix}.items[${ii}]`;
      if (!it || typeof it !== "object" || Array.isArray(it)) {
        errors.push(`${p} \u5FC5\u987B\u662F\u5BF9\u8C61`);
        return;
      }
      const label = typeof it.label === "string" ? it.label.trim() : "";
      if (!label) errors.push(`${p}.label \u4E0D\u80FD\u4E3A\u7A7A`);
      const body = typeof it.body === "string" ? it.body : "";
      if (!body.trim()) errors.push(`${p}.body \u4E0D\u80FD\u4E3A\u7A7A`);
      else if (body.length > PACK_LIMITS.maxBodyLength) {
        errors.push(`${p}.body \u8D85\u8FC7 ${PACK_LIMITS.maxBodyLength} \u5B57\u7B26`);
      }
      const detail = it.detail === void 0 ? "" : String(it.detail);
      if (label && body.trim()) items.push({ label, detail, body });
    });
    if (items.length && gid && gname) {
      normalizedGroups.push({ id: gid, name: gname, category, type, fence, aliases: Array.from(new Set(aliases)), items });
    }
  });
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    errors: [],
    pack: {
      schema: PACK_SCHEMA,
      id,
      name,
      version,
      minAppVersion: typeof pack.minAppVersion === "string" ? pack.minAppVersion : "1.4.0",
      groups: normalizedGroups
    }
  };
}
function registerTemplatePack(pack) {
  const checked = validateTemplatePack(pack);
  if (!checked.ok) return { ok: false, errors: checked.errors };
  const normalized = checked.pack;
  if (CUSTOM_PACK_IDS.has(normalized.id)) {
    return { ok: false, errors: [`\u6A21\u677F\u5305 id \u5DF2\u5B58\u5728\uFF1A${normalized.id}`] };
  }
  const existingGroupIds = new Set(TEMPLATE_GROUPS.map((g) => g.id));
  const conflicts = normalized.groups.filter((g) => existingGroupIds.has(g.id)).map((g) => g.id);
  if (conflicts.length) {
    return { ok: false, errors: [`\u5206\u7EC4 id \u4E0E\u73B0\u6709\u6A21\u677F\u51B2\u7A81\uFF1A${conflicts.join("\u3001")}`] };
  }
  let itemCount = 0;
  for (const g of normalized.groups) {
    const aliases = Array.from(/* @__PURE__ */ new Set([...g.aliases || [], g.id, ...g.type === "codeblock" ? [g.fence] : []])).map((x) => String(x).toLowerCase()).filter(Boolean);
    const items = g.items.map((it) => {
      const item = {
        label: it.label,
        detail: it.detail || "",
        body: it.body,
        group: g.name,
        groupId: g.id,
        category: g.category,
        aliases,
        packId: normalized.id,
        packName: normalized.name,
        syntaxType: g.type
      };
      if (g.type === "codeblock") {
        item.fence = g.fence;
        item.noteBody = wrapCodeblock(g.fence, it.body);
      }
      return item;
    });
    const group = {
      id: g.id,
      name: g.name,
      category: g.category,
      aliases,
      fence: g.type === "codeblock" ? g.fence : "",
      syntaxType: g.type,
      packId: normalized.id,
      packName: normalized.name,
      items
    };
    TEMPLATE_GROUPS.push(group);
    ALL_TEMPLATES.push(...items);
    if (g.category === "Obsidian" || g.category === "Obsidian \u63D2\u4EF6") {
      OBSIDIAN_TEMPLATES.push(...items);
    }
    for (const a of aliases) {
      KEYWORDS[a] = (KEYWORDS[a] || []).concat(items);
    }
    itemCount += items.length;
  }
  CUSTOM_PACK_IDS.add(normalized.id);
  refreshMeta();
  return { ok: true, errors: [], groupCount: normalized.groups.length, itemCount };
}
function clearCustomGroups() {
  for (let i = TEMPLATE_GROUPS.length - 1; i >= 0; i--) {
    if (TEMPLATE_GROUPS[i].packId) TEMPLATE_GROUPS.splice(i, 1);
  }
  for (const arr of [ALL_TEMPLATES, OBSIDIAN_TEMPLATES]) {
    const kept = arr.filter((it) => !it.packId);
    arr.splice(0, arr.length, ...kept);
  }
  for (const key of Object.keys(KEYWORDS)) {
    const kept = KEYWORDS[key].filter((it) => !it.packId);
    if (kept.length) KEYWORDS[key] = kept;
    else delete KEYWORDS[key];
  }
  CUSTOM_PACK_IDS.clear();
  refreshMeta();
}
function registerTemplatePacks(packs) {
  clearCustomGroups();
  const errors = [];
  let registered = 0;
  const list = Array.isArray(packs) ? packs : [];
  for (const p of list) {
    const res = registerTemplatePack(p);
    if (res.ok) registered++;
    else errors.push(`${p && p.name || "\u6A21\u677F\u5305"}: ${res.errors.join("\uFF1B")}`);
  }
  return { ok: errors.length === 0, registered, errors };
}
function normalizeLang(raw) {
  let s = String(raw != null ? raw : "").trim().toLowerCase();
  s = s.replace(/^language-/, "").replace(/^\{?\.?/, "").replace(/\}$/, "");
  s = (s.split(/[\s,;]/)[0] || "").trim();
  if (!s) return "";
  if (KEYWORDS[s]) return s;
  if (s.startsWith("ad-")) return "admonition";
  if (s.startsWith("meta-bind")) return "metabind";
  const trimmed = s.replace(/\d+$/, "");
  if (KEYWORDS[trimmed]) return trimmed;
  const tail = s.split("/").pop();
  if (tail && KEYWORDS[tail]) return tail;
  return s;
}
function keywordsFor(lang) {
  return KEYWORDS[normalizeLang(lang)] || [];
}

// plugins/code-assist/src/completion.js
function findNoteTrigger(before) {
  let m = before.match(/^(\s*>\s*\[!)([\w-]*)$/);
  if (m) return { startCh: m[1].length, query: m[2], mode: "callout" };
  const open = before.lastIndexOf("<%");
  if (open >= 0 && before.lastIndexOf("%>") < open) {
    return { startCh: open, query: before.slice(open + 2).trim(), mode: "template", lang: "templater" };
  }
  m = before.match(/@@([^\s@]*)$/);
  if (m) return { startCh: before.length - m[0].length, query: m[1], mode: "obsidian" };
  return null;
}
function getCalloutCandidates(query) {
  const q = String(query || "").toLowerCase();
  const out = [];
  for (const c of CALLOUT_TYPES) {
    const name = c.name.toLowerCase();
    let score = 0;
    if (!q) score = 50;
    else if (name === q) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (name.includes(q)) score = 60;
    if (!score) continue;
    out.push({
      label: c.name,
      detail: c.zh,
      kind: "Callout",
      body: c.name,
      score
    });
  }
  return out.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
}
function findSlashTrigger(before) {
  const m = String(before || "").match(/(^|\s)\/([^\n/]*)$/);
  if (!m) return null;
  return { startCh: before.length - m[2].length - 1, query: m[2].trim() };
}
var SLASH_EXTRA_GROUPS = [
  { id: "text", name: "\u7EAF\u6587\u672C", aliases: ["text", "plaintext", "plain", "txt", "\u7EAF\u6587\u672C"], fence: "text", items: [] }
];
function getSlashCandidates(query = "", { maxItems = 40 } = {}) {
  const q = String(query || "").trim().toLowerCase();
  const groups = [];
  for (const g of TEMPLATE_GROUPS) {
    const fence = g.fence;
    if (fence) groups.push({ id: g.id, name: g.name, aliases: g.aliases || [], fence, items: g.items });
  }
  for (const g of SLASH_EXTRA_GROUPS) groups.push(g);
  const out = [];
  let seq = 0;
  for (const g of groups) {
    const names = [g.name, g.id, g.fence, ...g.aliases || []].map((x) => String(x).toLowerCase());
    if (!q) {
      out.push({
        label: `\u7A7A\u4EE3\u7801\u5757 \xB7 ${g.fence}`,
        detail: `${g.name} \xB7 \u63D2\u5165\u7A7A\u767D\u56F4\u680F`,
        kind: "\u4EE3\u7801\u5757",
        body: "```" + g.fence + "\n$0\n```\n",
        score: 100,
        idx: seq++
      });
      continue;
    }
    let groupScore = 0;
    for (const n of names) {
      if (n === q) groupScore = Math.max(groupScore, 130);
      else if (n.startsWith(q)) groupScore = Math.max(groupScore, 120);
      else if (n.includes(q)) groupScore = Math.max(groupScore, 110);
    }
    if (groupScore) {
      out.push({
        label: `\u7A7A\u4EE3\u7801\u5757 \xB7 ${g.fence}`,
        detail: `${g.name} \xB7 \u63D2\u5165\u7A7A\u767D\u56F4\u680F`,
        kind: "\u4EE3\u7801\u5757",
        body: "```" + g.fence + "\n$0\n```\n",
        score: groupScore,
        idx: seq++
      });
    }
    for (const it of g.items) {
      const label = String(it.label || "").toLowerCase();
      const detail = String(it.detail || "").toLowerCase();
      let score = 0;
      if (label === q) score = 128;
      else if (label.startsWith(q)) score = 112;
      else if (label.includes(q)) score = 96;
      else if (detail.includes(q)) score = 82;
      else if (groupScore) score = 70;
      if (!score) continue;
      out.push({
        label: it.label,
        detail: `${g.name} \xB7 ${it.detail || ""}`.replace(/ · $/, ""),
        kind: "\u4EE3\u7801\u5757",
        body: "```" + g.fence + "\n" + it.body + "\n```\n",
        score,
        idx: seq++
      });
    }
  }
  const limit = q ? Math.max(1, maxItems) : Math.max(60, maxItems);
  return out.sort((a, b) => b.score - a.score || a.idx - b.idx).slice(0, limit).map(({ score, idx, ...rest }) => rest);
}
function templateMatchesQuery(it, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  const aliases = Array.isArray(it.aliases) ? it.aliases.join(" ") : "";
  const hay = [
    it.label,
    it.detail,
    it.group,
    it.groupId,
    it.category,
    it.fence,
    it.syntaxType,
    it.packId,
    it.packName,
    aliases
  ].filter(Boolean).join(" ").toLowerCase();
  return hay.includes(q);
}
function getObsidianCandidates({ query = "", maxItems = 40 } = {}) {
  const q = String(query || "").trim().toLowerCase();
  const out = [];
  for (const it of OBSIDIAN_TEMPLATES) {
    const label = String(it.label || "").toLowerCase();
    const detail = String(it.detail || "").toLowerCase();
    const group = String(it.group || "").toLowerCase();
    const category = String(it.category || "").toLowerCase();
    const aliases = Array.isArray(it.aliases) ? it.aliases.join(" ").toLowerCase() : "";
    const hay = `${label} ${detail} ${group} ${category} ${it.groupId || ""} ${it.packName || ""} ${aliases}`;
    let score = 10;
    if (q) {
      if (label === q) score = 120;
      else if (label.startsWith(q)) score = 100;
      else if (label.includes(q)) score = 85;
      else if (hay.includes(q)) score = 65;
      else continue;
    }
    if (it.category === "Obsidian") score += 10;
    out.push({
      label: it.label,
      detail: `${it.group} \xB7 ${it.detail || ""}`.replace(/ · $/, ""),
      kind: it.category === "Obsidian" ? "Obsidian" : "\u63D2\u4EF6",
      // codeblock 分组的正文在笔记里要带围栏，noteBody 是包好围栏的版本；
      // 代码围栏内补全走 getCandidates()，仍然使用不带围栏的 body。
      body: it.noteBody || it.body,
      score
    });
  }
  return out.map((it, idx) => ({ it, idx })).sort((a, b) => b.it.score - a.it.score || a.idx - b.idx).slice(0, Math.max(1, maxItems)).map((x) => x.it);
}
function getManualCandidates({ editor, cursor, lang, snippets = [], settings = {} }) {
  if (lang === "__note__") {
    return getObsidianCandidates({ query: "", maxItems: settings.completionMaxItems || 30 });
  }
  return getCandidates({
    editor,
    cursor,
    lang,
    snippets,
    settings: Object.assign({}, settings, { completionMinPrefix: 0, completionFromDocument: false })
  });
}
function fillTemplate(body) {
  const src = String(body != null ? body : "");
  let cursor = -1;
  let out = "";
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\" && src[i + 1] === "$") {
      out += "$";
      i += 2;
      continue;
    }
    if (ch === "$" && src[i + 1] === "{") {
      const close = src.indexOf("}", i + 2);
      if (close > -1) {
        const inner = src.slice(i + 2, close);
        const m = inner.match(/^\d+:([\s\S]*)$/);
        const text = m ? m[1] : "";
        if (cursor < 0) cursor = out.length;
        out += text;
        i = close + 1;
        continue;
      }
    }
    if (ch === "$" && /\d/.test(src[i + 1] || "")) {
      let j = i + 1;
      while (j < src.length && /\d/.test(src[j])) j++;
      if (cursor < 0) cursor = out.length;
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return { text: out, offset: cursor < 0 ? out.length : cursor };
}
function wordAtCursor(editor, cursor) {
  const line = editor.getLine(cursor.line) || "";
  const before = line.slice(0, cursor.ch);
  const m = before.match(/([\w$@#.-]*[\w$@-])$/);
  if (!m) return null;
  const prefix = m[1];
  if (!prefix) return null;
  return { prefix, start: { line: cursor.line, ch: cursor.ch - prefix.length } };
}
function documentWords(editor, { limit = 200, ignore = "" } = {}) {
  const counts = /* @__PURE__ */ new Map();
  const n = Math.min(editor.lineCount(), 4e3);
  for (let i = 0; i < n; i++) {
    const line = editor.getLine(i) || "";
    const words = line.match(/[A-Za-z_$][\w$]{2,}/g);
    if (!words) continue;
    for (const w of words) {
      if (w === ignore) continue;
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([word, count]) => ({ word, count }));
}
function matchScore(candidate, prefix) {
  const c = String(candidate || "").toLowerCase();
  const p = String(prefix || "").toLowerCase();
  if (!p) return 1;
  if (c === p) return 100;
  if (c.startsWith(p)) return 80 - Math.min(20, c.length - p.length);
  if (p.length >= 3) {
    let i = 0;
    for (const ch of c) {
      if (ch === p[i]) i++;
      if (i === p.length) return 40;
    }
  }
  return 0;
}
function getCandidates({ editor, cursor, lang, snippets = [], settings = {} }) {
  var _a, _b;
  const w = wordAtCursor(editor, cursor);
  const prefix = w ? w.prefix : "";
  const minPrefix = Math.max(1, (_a = settings.completionMinPrefix) != null ? _a : 2);
  const maxItems = Math.max(5, (_b = settings.completionMaxItems) != null ? _b : 30);
  if (prefix && prefix.length < minPrefix) return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const norm = normalizeLang(lang);
  if (settings.completionKeywords !== false) {
    for (const kw of keywordsFor(norm)) {
      const score = matchScore(kw.label, prefix);
      if (!score) continue;
      const key = "kw:" + kw.label;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        label: kw.label,
        detail: kw.detail,
        kind: "\u6A21\u677F",
        body: kw.body,
        score: score + 30
      });
    }
  }
  if (settings.completionSnippets !== false) {
    for (const s of snippets) {
      const score = Math.max(matchScore(s.name, prefix), matchScore(";;" + s.name, prefix));
      if (!score) continue;
      const key = "sn:" + s.name;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        label: s.name,
        detail: `${s.lang}${s.desc ? " \xB7 " + s.desc : ""}`,
        kind: "\u7247\u6BB5",
        body: s.code,
        score: score + 10
      });
    }
  }
  if (settings.completionFromDocument !== false && prefix.length >= minPrefix) {
    for (const { word, count } of documentWords(editor, { ignore: prefix })) {
      const score = matchScore(word, prefix);
      if (!score || word.length === prefix.length) continue;
      const key = "w:" + word;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        label: word,
        detail: `\u672C\u6587\u6863 \xB7 ${count} \u6B21`,
        kind: "\u8BCD",
        body: word,
        score: score - 5
      });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, maxItems);
}
function planInsert(editor, start, cand) {
  const filled = fillTemplate(cand.body);
  const baseLine = editor.getLine(start.line) || "";
  const beforeStart = baseLine.slice(0, start.ch);
  let text = filled.text;
  let offset = filled.offset;
  const indent = (beforeStart.match(/^[\t ]*/) || [""])[0];
  if (text.includes("\n") && indent) {
    text = text.replace(/\n(?!\n)/g, "\n" + indent);
  }
  const parts = (beforeStart + text).split("\n");
  const line = start.line + parts.length - 1;
  const ch = parts[parts.length - 1].length;
  const head = beforeStart + text.slice(0, offset);
  const headLines = head.split("\n");
  return {
    text,
    cursor: { line: start.line + headLines.length - 1, ch: headLines[headLines.length - 1].length },
    endCursor: { line, ch }
  };
}

// plugins/code-assist/src/webembed.js
function extractUrl(text) {
  const s = String(text != null ? text : "").trim();
  if (!s) return "";
  let url = s;
  const m = s.match(/https?:\/\/[^\s<>"']+/i);
  if (m) {
    url = m[0];
  } else {
    if (!/^[\w-]+(\.[\w-]+)+([\/?#].*)?$/.test(s)) return "";
    url = "https://" + s;
  }
  url = url.replace(/[),.;!?，。；：、）】]+$/g, "");
  return url;
}
function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function youtubeId(u) {
  if (/youtu\.be$/i.test(u.hostname)) {
    const id = u.pathname.split("/").filter(Boolean)[0] || "";
    return /^[\w-]{6,}$/.test(id) ? id : "";
  }
  if (/(^|\.)youtube\.com$/i.test(u.hostname) || /(^|\.)youtube-nocookie\.com$/i.test(u.hostname)) {
    const v = u.searchParams.get("v");
    if (v && /^[\w-]{6,}$/.test(v)) return v;
    const m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/);
    if (m) return m[1];
  }
  return "";
}
function buildWebEmbed(rawUrl) {
  const url = extractUrl(rawUrl);
  if (!url) return null;
  let u;
  try {
    u = new URL(url);
  } catch (e) {
    return null;
  }
  const yt = youtubeId(u);
  if (yt) {
    return { kind: "youtube", syntax: `![](https://www.youtube.com/watch?v=${yt})`, url };
  }
  if (/(^|\.)(twitter\.com|x\.com)$/i.test(u.hostname) && /\/status\//.test(u.pathname)) {
    return { kind: "tweet", syntax: `![](${url})`, url };
  }
  if (/(^|\.)bilibili\.com$/i.test(u.hostname)) {
    const m = u.pathname.match(/\/video\/(BV[\w]+)/i);
    const bv = u.searchParams.get("bvid") || (m ? m[1] : "");
    if (bv && /^BV[\w]+$/i.test(bv)) {
      const page = u.searchParams.get("p") || "1";
      return {
        kind: "bilibili",
        syntax: `<iframe src="https://player.bilibili.com/player.html?bvid=${bv}&page=${page}" width="100%" height="480"></iframe>`,
        url
      };
    }
  }
  return { kind: "webpage", syntax: `<iframe src="${escapeAttr(url)}"></iframe>`, url };
}
function embedKindLabel(kind) {
  const map = {
    youtube: "YouTube \u89C6\u9891",
    tweet: "\u63A8\u6587 / X",
    bilibili: "B \u7AD9\u89C6\u9891",
    webpage: "\u7F51\u9875 iframe"
  };
  return map[kind] || "\u7F51\u9875";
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
  "mongodb",
  "redis",
  "bash",
  "powershell",
  "json",
  "yaml",
  "toml",
  "html",
  "css",
  "php",
  "ruby",
  "swift",
  "kotlin",
  "lua",
  "r",
  "julia",
  "dart",
  "matlab",
  "latex",
  "spice",
  "verilog",
  "vhdl",
  "mermaid",
  "md",
  "docker",
  "make",
  "git",
  "plaintext"
];
var DEFAULT_SETTINGS = {
  enableBar: true,
  allowDownload: true,
  foldLines: 30,
  defaultLang: "js",
  codeNoteDir: "\u4EE3\u7801",
  webEmbedDir: "\u7F51\u9875\u5D4C\u5165",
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
  templatePacks: []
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
    this.pendingInCode = false;
  }
  onTrigger(cursor, editor) {
    const before = editor.getLine(cursor.line).slice(0, cursor.ch);
    const m = before.match(/;;([^\s;`]*)$/);
    if (!m) return null;
    if (/^\s*(`{3,}|~{3,})/.test(editor.getLine(cursor.line))) return null;
    const fence = findFenceRange(editor, cursor.line);
    this.pendingInCode = !!fence;
    return {
      start: { line: cursor.line, ch: cursor.ch - m[0].length },
      end: cursor,
      query: m[1],
      inCode: this.pendingInCode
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
    const inCode = ctx.inCode !== void 0 ? ctx.inCode : this.pendingInCode;
    const insert = inCode ? s.code.replace(/\n+$/, "") : buildSnippetBlock(s, editor, ctx.start);
    editor.replaceRange(insert, ctx.start, ctx.end);
  }
};
var CodeCompletionSuggest = class extends import_obsidian.EditorSuggest {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.pendingMeta = null;
  }
  onTrigger(cursor, editor) {
    var _a;
    this.pendingMeta = null;
    const s = this.plugin.settings;
    if (!s.enableCompletion) return null;
    const line = editor.getLine(cursor.line) || "";
    const before = line.slice(0, cursor.ch);
    if (/;;[^\s;`]*$/.test(before)) return null;
    const region = findCompletionRegion(editor, cursor.line);
    if (region) {
      if (region.kind === "math" && !s.completionMath) return null;
      const singleLine = region.start === region.end;
      if (!singleLine && (cursor.line === region.start || cursor.line === region.end)) return null;
      const m = before.match(/([\w$@#.-]*[\w$@-])$/);
      if (!m) return null;
      if (m[1].length < Math.max(1, (_a = s.completionMinPrefix) != null ? _a : 2)) return null;
      this.pendingMeta = { mode: "region", lang: region.lang || s.defaultLang };
      return {
        start: { line: cursor.line, ch: cursor.ch - m[1].length },
        end: cursor,
        query: m[1],
        lang: this.pendingMeta.lang,
        mode: "region"
      };
    }
    if (s.completionObsidian === false) return null;
    const trig = findNoteTrigger(before);
    if (trig) {
      this.pendingMeta = { mode: trig.mode, lang: trig.lang || "" };
      return {
        start: { line: cursor.line, ch: trig.startCh },
        end: cursor,
        query: trig.query,
        mode: this.pendingMeta.mode,
        lang: this.pendingMeta.lang
      };
    }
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
      mode: this.pendingMeta.mode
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
        maxItems: Math.max(10, s.completionMaxItems || 40)
      });
    }
    if (mode === "obsidian") {
      return getObsidianCandidates({
        query: context.query,
        maxItems: Math.max(10, s.completionMaxItems || 40)
      });
    }
    const settings = mode === "template" ? Object.assign({}, s, { completionMinPrefix: 0, completionFromDocument: false }) : s;
    return getCandidates({
      editor: context.editor,
      cursor: context.end,
      lang,
      snippets: s.snippets,
      settings
    });
  }
  renderSuggestion(c, el) {
    const row = el.createDiv();
    row.style.cssText = "display:flex;align-items:center;gap:8px;";
    const main = row.createEl("span", { text: c.label });
    main.style.cssText = "font-family:var(--font-monospace);font-size:13px;";
    const badge = row.createEl("span", { text: c.kind });
    badge.style.cssText = "font-size:10px;padding:0 5px;border-radius:4px;color:var(--text-muted);border:1px solid var(--background-modifier-border);";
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
};
var ManualCompletionModal = class extends import_obsidian.SuggestModal {
  constructor(app, plugin, onSubmit) {
    super(app);
    this.plugin = plugin;
    this.onSubmit = onSubmit;
    this.setPlaceholder("\u8F93\u5165\u524D\u7F00\u7B5B\u9009\uFF0C\u56DE\u8F66\u63D2\u5165");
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
      settings: this.plugin.settings
    });
    if (!this.items.length) {
      const where = lang === "__note__" ? "\u6B63\u6587" : `\u8BED\u8A00 ${lang}`;
      new import_obsidian.Notice(`\u6CA1\u6709\u53EF\u8865\u5168\u7684\u5185\u5BB9\uFF08${where}\uFF09`);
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
    el.createEl("div", { text: `${c.label}   \u3014${c.kind}\u3015` });
    if (c.detail) {
      const d = el.createEl("small", { text: c.detail });
      d.style.color = "var(--text-muted)";
    }
  }
  onChooseSuggestion(c) {
    this.onSubmit(c);
  }
};
var TemplateBrowserModal = class extends import_obsidian.SuggestModal {
  constructor(app) {
    var _a;
    super(app);
    this.setPlaceholder("\u641C\u6A21\u677F\uFF1A\u5D4C\u5165 / callout / dataview / for / \u5206\u538B / \u9EA6\u514B\u65AF\u97E6\u2026");
    this.currentLang = "";
    this.currentGroup = "";
    const editor = (_a = app.workspace.activeEditor) == null ? void 0 : _a.editor;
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
      cat: Math.max(0, CATEGORY_ORDER.indexOf(it.category))
    }));
    if (q) {
      items = items.filter((it) => templateMatchesQuery(it, q));
    }
    return items.sort(
      (a, b) => a.first - b.first || a.cat - b.cat || a.group.localeCompare(b.group) || a.label.localeCompare(b.label)
    ).slice(0, 100);
  }
  renderSuggestion(it, el) {
    const row = el.createDiv();
    row.style.cssText = "display:flex;align-items:center;gap:8px;";
    const label = row.createEl("span", { text: it.label });
    label.style.cssText = "font-family:var(--font-monospace);font-size:13px;";
    const badge = row.createEl("span", { text: it.group });
    badge.style.cssText = "font-size:10px;padding:0 5px;border-radius:4px;color:var(--text-muted);border:1px solid var(--background-modifier-border);";
    if (it.detail) {
      const d = row.createEl("small", { text: it.detail });
      d.style.cssText = "color:var(--text-faint);font-size:11px;";
    }
  }
  onChooseSuggestion(it) {
    var _a;
    const editor = (_a = this.app.workspace.activeEditor) == null ? void 0 : _a.editor;
    if (!editor) {
      new import_obsidian.Notice("\u5148\u628A\u5149\u6807\u653E\u5230\u8981\u63D2\u5165\u7684\u4F4D\u7F6E\uFF08\u6B63\u6587\u3001\u4EE3\u7801\u5757\u6216\u516C\u5F0F\u5757\u90FD\u884C\uFF09");
      return;
    }
    const cursor = editor.getCursor();
    const w = wordAtCursor(editor, cursor);
    const start = w ? w.start : cursor;
    const region = findCompletionRegion(editor, cursor.line);
    const chosen = it.noteBody && !region ? Object.assign({}, it, { body: it.noteBody }) : it;
    const plan = planInsert(editor, start, chosen);
    editor.replaceRange(plan.text, start, cursor);
    editor.setCursor(plan.cursor);
    new import_obsidian.Notice(`\u5DF2\u63D2\u5165\uFF1A${it.label}\uFF08${it.group}\uFF09`);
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
    this.applyTemplatePacks();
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
    this.registerEditorSuggest(new CodeCompletionSuggest(this.app, this));
    this.addCommand({
      id: "trigger-completion",
      name: "\u4EE3\u7801\u8865\u5168\uFF08\u624B\u52A8\u547C\u51FA\uFF09",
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
          new import_obsidian.Notice(`\u5DF2\u63D2\u5165\uFF1A${c.label}`);
        }).openWith(editor, cursor, lang);
      }
    });
    this.addCommand({
      id: "embed-web",
      name: "\u63D2\u5165\u7F51\u9875\u5D4C\u5165\uFF08Obsidian \u81EA\u5E26\u8BED\u6CD5\uFF09",
      callback: async () => {
        let prefill = "";
        try {
          prefill = extractUrl(await navigator.clipboard.readText());
        } catch (e) {
        }
        new UrlModal(this.app, prefill, (value) => this.insertWebEmbed(value)).open();
      }
    });
    this.addCommand({
      id: "embed-clipboard",
      name: "\u628A\u526A\u8D34\u677F\u91CC\u7684\u94FE\u63A5\u5D4C\u5165\u5F53\u524D\u7B14\u8BB0",
      callback: async () => {
        let text = "";
        try {
          text = await navigator.clipboard.readText();
        } catch (e) {
        }
        if (!extractUrl(text)) {
          new import_obsidian.Notice("\u526A\u8D34\u677F\u91CC\u6CA1\u6709\u53EF\u8BC6\u522B\u7684\u7F51\u5740");
          return;
        }
        await this.insertWebEmbed(text);
      }
    });
    this.addCommand({
      id: "browse-templates",
      name: `\u6D4F\u89C8\u6A21\u677F\u5E93\uFF08\u5171 ${ALL_TEMPLATES.length} \u4E2A\u6A21\u677F\uFF09`,
      callback: () => new TemplateBrowserModal(this.app).open()
    });
    this.addCommand({
      id: "list-completion-langs",
      name: "\u67E5\u770B\u652F\u6301\u8865\u5168\u7684\u8BED\u8A00",
      callback: () => {
        new import_obsidian.Notice(`\u8986\u76D6 ${TEMPLATE_GROUPS.length} \u4E2A\u8BED\u8A00 / \u9886\u57DF\u3001${ALL_TEMPLATES.length} \u4E2A\u6A21\u677F\uFF1AObsidian \u8BED\u6CD5\u3001Dataview\u3001Templater\u3001Tasks\u3001\u7F16\u7A0B\u8BED\u8A00\u3001\u6570\u7406\u516C\u5F0F\u3001\u7535\u8DEF\u4EFF\u771F\u7B49\u3002\u6267\u884C\u547D\u4EE4\u300C\u6D4F\u89C8\u6A21\u677F\u5E93\u300D\u53EF\u641C\u7D22\u5168\u90E8\u3002`, 1e4);
      }
    });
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
  /** 把网址转成 Obsidian 内置嵌入语法；有活动笔记就插到光标处，没有就新建笔记 */
  async insertWebEmbed(rawUrl) {
    var _a, _b, _c;
    const embed = buildWebEmbed(rawUrl);
    if (!embed) {
      new import_obsidian.Notice("\u6CA1\u6709\u8BC6\u522B\u5230\u6709\u6548\u7F51\u5740\uFF0C\u8BF7\u7C98\u8D34 http(s):// \u5F00\u5934\u7684\u94FE\u63A5");
      return null;
    }
    const editor = (_a = this.app.workspace.activeEditor) == null ? void 0 : _a.editor;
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
      new import_obsidian.Notice(`\u5DF2\u63D2\u5165${embedKindLabel(embed.kind)}\u5D4C\u5165\u8BED\u6CD5`);
      return embed;
    }
    const now = /* @__PURE__ */ new Date();
    const p2 = (n) => String(n).padStart(2, "0");
    const date = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}`;
    const time = `${p2(now.getHours())}${p2(now.getMinutes())}`;
    const folder = (0, import_obsidian.normalizePath)(this.settings.webEmbedDir || "");
    await ensureFolder(this.app, folder);
    const base = `\u7F51\u9875\u5D4C\u5165-${date}-${time}`;
    let path = (0, import_obsidian.normalizePath)(folder ? `${folder}/${base}.md` : `${base}.md`);
    let i = 2;
    while (this.app.vault.getAbstractFileByPath(path)) {
      path = (0, import_obsidian.normalizePath)(folder ? `${folder}/${base} ${i}.md` : `${base} ${i}.md`);
      i++;
    }
    const body = `---
type: \u7F51\u9875\u5D4C\u5165
url: ${embed.url}
created: ${date}
---

# \u7F51\u9875\u5D4C\u5165

${embed.syntax}
`;
    const file = await this.app.vault.create(path, body);
    if (file && typeof file === "object" && this.app.workspace.getLeaf) {
      await ((_c = (_b = this.app.workspace.getLeaf(false)).openFile) == null ? void 0 : _c.call(_b, file));
    }
    new import_obsidian.Notice(`\u5DF2\u65B0\u5EFA ${path}`);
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
    if (!res.ok) console.warn("[\u4EE3\u7801\u8F85\u52A9] \u6A21\u677F\u5305\u52A0\u8F7D\u5931\u8D25\uFF1A", res.errors);
    return res;
  }
  /** 导入一个模板包：校验 → 写入设置 → 重新注册；失败自动回滚 */
  async importTemplatePack(pack) {
    const checked = validateTemplatePack(pack);
    if (!checked.ok) return checked;
    const normalized = checked.pack;
    const existing = Array.isArray(this.settings.templatePacks) ? this.settings.templatePacks.slice() : [];
    if (existing.some((p) => p && p.id === normalized.id)) {
      return { ok: false, errors: [`\u6A21\u677F\u5305 id \u5DF2\u5B58\u5728\uFF1A${normalized.id}\uFF08\u5148\u5220\u9664\u65E7\u5305\u518D\u5BFC\u5165\uFF09`] };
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
      (t5) => t5.setValue(s.enableBar).onChange(async (v) => {
        s.enableBar = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5141\u8BB8\u4E0B\u8F7D\u4EE3\u7801\u5757").addToggle(
      (t5) => t5.setValue(s.allowDownload).onChange(async (v) => {
        s.allowDownload = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8D85\u8FC7\u591A\u5C11\u884C\u6298\u53E0").setDesc("0 \u8868\u793A\u4E0D\u6298\u53E0").addText(
      (t5) => t5.setValue(String(s.foldLines)).onChange(async (v) => {
        s.foldLines = Math.max(0, parseInt(v, 10) || 0);
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u9ED8\u8BA4\u4EE3\u7801\u8BED\u8A00").addText(
      (t5) => t5.setValue(s.defaultLang).onChange(async (v) => {
        s.defaultLang = v.trim() || "js";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u4EE3\u7801\u7B14\u8BB0\u76EE\u5F55").addText(
      (t5) => t5.setValue(s.codeNoteDir).onChange(async (v) => {
        s.codeNoteDir = v.trim();
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "\u4EE3\u7801\u8865\u5168" });
    new import_obsidian.Setting(containerEl).setName("\u5728\u4EE3\u7801\u5757\u5185\u81EA\u52A8\u8865\u5168").setDesc("\u5728 ``` \u56F4\u680F\u91CC\u6253\u5B57\u65F6\u5F39\u51FA\u5019\u9009\uFF1A\u7F16\u7A0B\u8BED\u8A00\u6A21\u677F\u3001Obsidian \u63D2\u4EF6\u8BED\u6CD5\uFF08dataview / templater / chart \u7B49\uFF09\u3001\u7247\u6BB5\u5E93\u3001\u672C\u6587\u6863\u5DF2\u51FA\u73B0\u7684\u6807\u8BC6\u7B26\u3002").addToggle(
      (t5) => t5.setValue(s.enableCompletion).onChange(async (v) => {
        s.enableCompletion = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5728\u6B63\u6587\u91CC\u8865\u5168 Obsidian / \u63D2\u4EF6\u8BED\u6CD5").setDesc("\u89E6\u53D1\u65B9\u5F0F\uFF1A\u884C\u9996\u8F93\u5165 > [! \u8865\u5168 Callout \u7C7B\u578B\uFF1B\u8F93\u5165 <% \u8865\u5168 Templater\uFF1B\u8F93\u5165 @@ \u641C Obsidian \u539F\u751F\u8BED\u6CD5\u4E0E\u5E38\u7528\u63D2\u4EF6\u8BED\u6CD5\uFF1B\u4E5F\u53EF\u7528\u300C\u4EE3\u7801\u8865\u5168\uFF08\u624B\u52A8\u547C\u51FA\uFF09\u300D\u3002").addToggle(
      (t5) => t5.setValue(s.completionObsidian !== false).onChange(async (v) => {
        s.completionObsidian = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5728 .md \u6B63\u6587\u8F93\u5165 / \u547C\u51FA\u4EE3\u7801\u5757").setDesc("\u5728 Markdown \u7B14\u8BB0\u6B63\u6587\u91CC\u8F93\u5165 /\uFF0C\u5F39\u51FA\u6240\u6709\u4EE3\u7801\u5757\u7C7B\u578B\uFF1B\u7EE7\u7EED\u8F93\u5165\u8BED\u8A00\u6216\u5173\u952E\u8BCD\u7B5B\u9009\uFF08\u5982 /python\u3001/\u6392\u5E8F\uFF09\uFF0C\u56DE\u8F66\u63D2\u5165\u5E26\u56F4\u680F\u7684\u4EE3\u7801\u5757\uFF0C\u5149\u6807\u81EA\u52A8\u505C\u5728\u8981\u586B\u7684\u4F4D\u7F6E\u3002").addToggle(
      (t5) => t5.setValue(s.completionSlash !== false).onChange(async (v) => {
        s.completionSlash = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5728\u6570\u5B66\u516C\u5F0F\u5757\u91CC\u4E5F\u8865\u5168").setDesc("$$ \u2026 $$\u3001\\[ \u2026 \\]\u3001\\begin{align} \u91CC\u8F93\u5165\u65F6\u5957\u7528 LaTeX \u6A21\u677F\uFF08\u5206\u5F0F\u3001\u6C42\u548C\u3001\u9EA6\u514B\u65AF\u97E6\u65B9\u7A0B\u7EC4\u7B49\uFF09\u3002").addToggle(
      (t5) => t5.setValue(s.completionMath !== false).onChange(async (v) => {
        s.completionMath = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName(`\u6A21\u677F\u5E93\uFF08${ALL_TEMPLATES.length} \u4E2A\u6A21\u677F\uFF09`).setDesc("\u5206\u4E03\u5927\u7EC4\uFF1AObsidian \u8BED\u6CD5\u3001Obsidian \u63D2\u4EF6\u3001\u7F16\u7A0B\u8BED\u8A00\u3001Web / \u53EF\u89C6\u5316\u3001\u6570\u636E / \u6570\u636E\u5E93\u3001\u7406\u79D1 / \u5DE5\u7A0B\u3001\u914D\u7F6E / \u5DE5\u5177\uFF0C\u4E2D\u6587\u82F1\u6587\u90FD\u80FD\u641C\u3002").addButton(
      (b) => b.setButtonText("\u6253\u5F00\u6A21\u677F\u5E93").onClick(() => new TemplateBrowserModal(this.app).open())
    );
    const packs = Array.isArray(s.templatePacks) ? s.templatePacks : [];
    containerEl.createEl("h3", { text: `\u63D2\u4EF6\u6A21\u677F\u5305\uFF08${packs.length}\uFF09` });
    containerEl.createEl("p", {
      text: `\u7ED9 Code Assist \u6DFB\u52A0\u65B0\u63D2\u4EF6\u7684\u8BED\u6CD5\u4E0E\u4EE3\u7801\u5757\uFF1A\u5BFC\u5165\u7B26\u5408 ${PACK_SCHEMA} \u7684 JSON \u6A21\u677F\u5305\u540E\uFF0C/ \u5217\u8868\u3001@@ \u641C\u7D22\u3001\u4EE3\u7801\u56F4\u680F\u5185\u8865\u5168\u548C\u6A21\u677F\u6D4F\u89C8\u5668\u90FD\u4F1A\u7ACB\u5373\u751F\u6548\uFF0C\u65E0\u9700\u91CD\u65B0\u6253\u5305\u3002`,
      cls: "setting-item-description"
    });
    if (!packs.length) {
      containerEl.createEl("p", {
        text: "\u8FD8\u6CA1\u6709\u5BFC\u5165\u6A21\u677F\u5305\u3002\u652F\u6301 type=codeblock\uFF08\u56F4\u680F\u4EE3\u7801\u5757\uFF09\u548C type=markdown\uFF08\u884C\u5185 / \u533A\u5757\u6B63\u6587\u8BED\u6CD5\uFF09\u4E24\u7C7B\u5206\u7EC4\u3002",
        cls: "setting-item-description"
      });
    }
    packs.forEach((pack) => {
      const groups = Array.isArray(pack.groups) ? pack.groups : [];
      const itemCount = groups.reduce((n, g) => n + (Array.isArray(g.items) ? g.items.length : 0), 0);
      const item = new import_obsidian.Setting(containerEl).setName(`${pack.name || pack.id}${pack.enabled === false ? "\uFF08\u5DF2\u505C\u7528\uFF09" : ""}`).setDesc(`id: ${pack.id} \xB7 v${pack.version || "1.0.0"} \xB7 ${groups.length} \u4E2A\u5206\u7EC4 \xB7 ${itemCount} \u4E2A\u6A21\u677F`);
      item.addToggle(
        (t5) => t5.setValue(pack.enabled !== false).onChange(async (v) => {
          await this.plugin.setTemplatePackEnabled(pack.id, v);
          new import_obsidian.Notice(`\u5DF2${v ? "\u542F\u7528" : "\u505C\u7528"}\u6A21\u677F\u5305\uFF1A${pack.name || pack.id}`);
          this.display();
        })
      );
      item.addButton(
        (b) => b.setButtonText("\u5220\u9664").setWarning().onClick(async () => {
          await this.plugin.removeTemplatePack(pack.id);
          new import_obsidian.Notice(`\u5DF2\u5220\u9664\u6A21\u677F\u5305\uFF1A${pack.name || pack.id}`);
          this.display();
        })
      );
    });
    new import_obsidian.Setting(containerEl).setName("\u5BFC\u5165 / \u5BFC\u51FA\u6A21\u677F\u5305").setDesc(`\u6A21\u677F\u5305\u683C\u5F0F\uFF1A${PACK_SCHEMA}\uFF08JSON\uFF0C\u8BE6\u89C1 README / \u793A\u4F8B\u6A21\u677F\u5305\uFF09`).addButton(
      (b) => b.setButtonText("\u5BFC\u5165\u6A21\u677F\u5305").setCta().onClick(
        () => new ImportPackModal(this.app, async (data) => this.plugin.importTemplatePack(data), () => this.display()).open()
      )
    ).addButton((b) => b.setButtonText("\u5BFC\u51FA\u5168\u90E8").onClick(() => this.exportPacks()));
    new import_obsidian.Setting(containerEl).setName("\u89E6\u53D1\u6240\u9700\u6700\u5C11\u5B57\u7B26").setDesc("\u9ED8\u8BA4 2\uFF1A\u6253\u5230\u4E24\u4E2A\u5B57\u7B26\u624D\u5F39\u7A97\uFF0C\u907F\u514D\u4E00\u76F4\u6253\u6270\u3002").addText(
      (t5) => t5.setValue(String(s.completionMinPrefix)).onChange(async (v) => {
        s.completionMinPrefix = Math.max(1, Math.min(6, parseInt(v, 10) || 2));
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5019\u9009\u4E0A\u9650").addText(
      (t5) => t5.setValue(String(s.completionMaxItems)).onChange(async (v) => {
        s.completionMaxItems = Math.max(5, Math.min(80, parseInt(v, 10) || 30));
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8865\u5168\u6765\u6E90\uFF1A\u6A21\u677F\u5E93").setDesc(`${TEMPLATE_GROUPS.length} \u4E2A\u8BED\u8A00 / \u9886\u57DF\uFF0C\u5171 ${ALL_TEMPLATES.length} \u4E2A\u6A21\u677F\uFF1AObsidian \u8BED\u6CD5 / Dataview / Templater / Tasks / JS / Python / LaTeX / SPICE \u7B49`).addToggle(
      (t5) => t5.setValue(s.completionKeywords !== false).onChange(async (v) => {
        s.completionKeywords = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8865\u5168\u6765\u6E90\uFF1A\u7247\u6BB5\u5E93").setDesc("\u6309\u7247\u6BB5\u540D\u5339\u914D\uFF0C\u63D2\u5165\u65F6\u53EA\u653E\u6B63\u6587\uFF0C\u4E0D\u5E26\u4EE3\u7801\u56F4\u680F\u3002").addToggle(
      (t5) => t5.setValue(s.completionSnippets !== false).onChange(async (v) => {
        s.completionSnippets = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8865\u5168\u6765\u6E90\uFF1A\u672C\u6587\u6863\u5DF2\u51FA\u73B0\u7684\u8BCD").setDesc("\u628A\u4F60\u672C\u7BC7\u91CC\u5199\u8FC7\u7684\u53D8\u91CF\u540D\u3001\u51FD\u6570\u540D\u6309\u51FA\u73B0\u9891\u7387\u6392\u5E8F\u540E\u53C2\u4E0E\u8865\u5168\u3002").addToggle(
      (t5) => t5.setValue(s.completionFromDocument !== false).onChange(async (v) => {
        s.completionFromDocument = v;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("p", {
      text: "\u5FEB\u6377\u952E\u5EFA\u8BAE\uFF1A\u8BBE\u7F6E \u2192 \u5FEB\u6377\u952E \u2192 \u641C\u300C\u4EE3\u7801\u8865\u5168\uFF08\u624B\u52A8\u547C\u51FA\uFF09\u300D\uFF0C\u7ED1\u5230 Ctrl+Space\uFF1B\u5149\u6807\u4E0D\u5728\u4EE3\u7801\u5757\u91CC\u4E5F\u80FD\u7528\u3002",
      cls: "setting-item-description"
    });
    containerEl.createEl("h3", { text: "AI \u8F85\u52A9\uFF08\u53EF\u9009\uFF09" });
    new import_obsidian.Setting(containerEl).setName("\u542F\u7528 AI \u89E3\u91CA").setDesc("\u8C03\u7528\u672C\u673A\u6216\u5C40\u57DF\u7F51\u91CC\u7684 Ollama / OpenAI \u517C\u5BB9\u63A5\u53E3\uFF0C\u53EA\u5728\u4F60\u624B\u52A8\u6267\u884C\u547D\u4EE4\u65F6\u53D1\u9001\u4EE3\u7801\u3002").addToggle(
      (t5) => t5.setValue(s.aiEnabled).onChange(async (v) => {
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
      (t5) => t5.setValue(s.aiEndpoint).onChange(async (v) => {
        s.aiEndpoint = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6A21\u578B\u540D").addText(
      (t5) => t5.setValue(s.aiModel).onChange(async (v) => {
        s.aiModel = v.trim();
        await this.plugin.saveSettings();
      })
    );
    if (s.aiProvider === "openai") {
      new import_obsidian.Setting(containerEl).setName("API Key").addText((t5) => {
        t5.inputEl.type = "password";
        t5.setValue(s.aiKey).onChange(async (v) => {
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
  /** 导出全部模板包为 JSON 文件（单个直接导出对象，多个导出数组） */
  exportPacks() {
    const packs = Array.isArray(this.plugin.settings.templatePacks) ? this.plugin.settings.templatePacks : [];
    if (!packs.length) {
      new import_obsidian.Notice("\u8FD8\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6A21\u677F\u5305");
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
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
    new import_obsidian.Notice(`\u5DF2\u5BFC\u51FA ${packs.length} \u4E2A\u6A21\u677F\u5305`);
  }
};
var UrlModal = class extends import_obsidian.Modal {
  constructor(app, preset, onSubmit) {
    super(app);
    this.value = preset || "";
    this.onSubmit = onSubmit;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u63D2\u5165\u7F51\u9875\u5D4C\u5165" });
    contentEl.createEl("p", {
      text: "\u666E\u901A\u7F51\u9875\u7528 iframe\uFF0CYouTube / \u63A8\u6587\u7528 ![](\u94FE\u63A5)\uFF0C\u90FD\u662F Obsidian \u81EA\u5E26\u8BED\u6CD5\uFF0C\u4E0D\u4F1A\u6293\u53D6\u7F51\u9875\u6B63\u6587\u3002",
      cls: "setting-item-description"
    });
    const input = contentEl.createEl("input", { type: "text" });
    input.placeholder = "\u7C98\u8D34\u7F51\u5740\uFF0C\u4F8B\u5982 https://example.com \u6216 B \u7AD9 / YouTube \u94FE\u63A5";
    input.value = this.value;
    input.style.cssText = "width:100%;padding:8px 10px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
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
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    row.createEl("button", { text: "\u63D2\u5165\u5D4C\u5165", cls: "mod-cta" }).addEventListener("click", go);
  }
  onClose() {
    this.contentEl.empty();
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
var ImportPackModal = class extends import_obsidian.Modal {
  constructor(app, onSubmit, onDone) {
    super(app);
    this.onSubmit = onSubmit;
    this.onDone = onDone;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "\u5BFC\u5165\u6A21\u677F\u5305\uFF08JSON\uFF09" });
    contentEl.createEl("p", {
      text: `\u652F\u6301 ${PACK_SCHEMA} \u683C\u5F0F\uFF1A\u53EF\u4EE5\u5BFC\u5165\u5355\u4E2A\u6A21\u677F\u5305\u5BF9\u8C61\uFF0C\u4E5F\u53EF\u4EE5\u5BFC\u5165\u300C\u5BFC\u51FA\u5168\u90E8\u300D\u5F97\u5230\u7684\u6570\u7EC4\u3002\u53EA\u63A5\u53D7\u7EAF\u6587\u672C\u6A21\u677F\uFF0C\u4E0D\u4F1A\u6267\u884C\u4EFB\u4F55\u811A\u672C\u3002`,
      cls: "setting-item-description"
    });
    const fileWrap = contentEl.createDiv();
    fileWrap.style.cssText = "margin:10px 0 6px;";
    const fileInput = fileWrap.createEl("input", { type: "file" });
    try {
      fileInput.accept = ".json,application/json";
    } catch (e) {
    }
    const ta = contentEl.createEl("textarea");
    ta.placeholder = "\u9009\u62E9 .json \u6587\u4EF6\uFF0C\u6216\u76F4\u63A5\u5728\u8FD9\u91CC\u7C98\u8D34\u6A21\u677F\u5305 JSON\u2026";
    ta.style.cssText = "width:100%;height:220px;margin:6px 0;padding:8px 10px;font-family:var(--font-monospace);font-size:12px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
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
      reader.onerror = () => showError("\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u6216\u76F4\u63A5\u7C98\u8D34 JSON \u6587\u672C");
      reader.readAsText(file);
    });
    let busy = false;
    const doImport = async () => {
      if (busy) return;
      let data;
      try {
        data = JSON.parse(ta.value);
      } catch (e) {
        showError(`JSON \u89E3\u6790\u5931\u8D25\uFF1A${e.message || e}`);
        return;
      }
      const list = Array.isArray(data) ? data : [data];
      if (!list.length) {
        showError("\u6A21\u677F\u5305\u5185\u5BB9\u4E3A\u7A7A");
        return;
      }
      busy = true;
      showError("");
      const errors = [];
      let okCount = 0;
      for (const pack of list) {
        const res = await this.onSubmit(pack);
        if (res && res.ok) okCount++;
        else errors.push(res && res.errors && res.errors.join("\uFF1B") || "\u5BFC\u5165\u5931\u8D25");
      }
      busy = false;
      if (errors.length) {
        showError(errors.join("\n"));
        if (okCount && this.onDone) this.onDone();
        return;
      }
      this.close();
      if (this.onDone) this.onDone();
      new import_obsidian.Notice(`\u5DF2\u5BFC\u5165 ${okCount} \u4E2A\u6A21\u677F\u5305`);
    };
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:8px;";
    row.createEl("button", { text: "\u53D6\u6D88" }).addEventListener("click", () => this.close());
    row.createEl("button", { text: "\u5BFC\u5165", cls: "mod-cta" }).addEventListener("click", doImport);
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
