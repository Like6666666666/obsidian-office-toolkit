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

// plugins/code-assist/src/completion.js
var t = (label, detail, body) => ({ label, detail, body });
var JS = [
  t("for", "for \u5FAA\u73AF", "for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n	$0\n}"),
  t("forof", "for\u2026of \u904D\u5386", "for (const ${1:item} of ${2:items}) {\n	$0\n}"),
  t("fun", "\u51FD\u6570\u58F0\u660E", "function ${1:name}(${2}) {\n	$0\n}"),
  t("arrow", "\u7BAD\u5934\u51FD\u6570", "const ${1:name} = (${2}) => {\n	$0\n};"),
  t("async", "async \u51FD\u6570", "async function ${1:name}(${2}) {\n	$0\n}"),
  t("await", "await", "await ${1:task}"),
  t("if", "if \u5224\u65AD", "if (${1:condition}) {\n	$0\n}"),
  t("ife", "if / else", "if (${1:condition}) {\n	$0\n} else {\n	\n}"),
  t("try", "try / catch", "try {\n	$0\n} catch (err) {\n	console.error(err);\n}"),
  t("promise", "Promise \u5305\u88C5", "new Promise((resolve, reject) => {\n	$0\n})"),
  t("map", "\u6570\u7EC4 map", ".map((${1:item}) => ${2:item})"),
  t("filter", "\u6570\u7EC4 filter", ".filter((${1:item}) => ${2:item})"),
  t("reduce", "\u6570\u7EC4 reduce", ".reduce((acc, cur) => acc + cur, ${1:0})"),
  t("console", "console.log", "console.log(${1});"),
  t("class", "\u7C7B\u5B9A\u4E49", "class ${1:Name} {\n	constructor(${2}) {\n		$0\n	}\n}"),
  t("import", "import \u8BED\u53E5", 'import ${1:name} from "${2:module}";'),
  t("export", "export default", "export default ${1};"),
  t("timeout", "setTimeout", "setTimeout(() => {\n	$0\n}, ${1:1000});"),
  t("q", "querySelector", 'document.querySelector("${1:selector}")'),
  t("local", "localStorage \u8BFB\u5199", 'localStorage.setItem("${1:key}", ${2:value});\nlocalStorage.getItem("${1:key}");')
];
var PY = [
  t("def", "\u51FD\u6570\u5B9A\u4E49", "def ${1:name}(${2}):\n    $0"),
  t("class", "\u7C7B\u5B9A\u4E49", "class ${1:Name}:\n    def __init__(self, ${2}):\n        $0"),
  t("for", "for \u5FAA\u73AF", "for ${1:item} in ${2:items}:\n    $0"),
  t("while", "while \u5FAA\u73AF", "while ${1:condition}:\n    $0"),
  t("if", "if \u5224\u65AD", "if ${1:condition}:\n    $0"),
  t("ife", "if / else", "if ${1:condition}:\n    $0\nelse:\n    "),
  t("try", "try / except", "try:\n    $0\nexcept ${1:Exception} as e:\n    print(e)"),
  t("with", "with \u4E0A\u4E0B\u6587", "with ${1:open(path)} as ${2:f}:\n    $0"),
  t("main", "main \u5165\u53E3", 'if __name__ == "__main__":\n    $0'),
  t("print", "print", "print(${1})"),
  t("lambda", "lambda", "lambda ${1:x}: ${2:x}"),
  t("comp", "\u5217\u8868\u63A8\u5BFC\u5F0F", "[${1:x} for ${1:x} in ${2:items}]"),
  t("import", "import", "import ${1:module}"),
  t("from", "from\u2026import", "from ${1:module} import ${2:name}"),
  t("req", "requests \u8BF7\u6C42", 'resp = requests.get("${1:url}", timeout=${2:10})\nresp.raise_for_status()'),
  t("argparse", "argparse \u9AA8\u67B6", 'parser = argparse.ArgumentParser()\nparser.add_argument("${1:--name}", default=${2:None})\nargs = parser.parse_args()')
];
var BASH = [
  t("for", "for \u5FAA\u73AF", "for ${1:f} in ${2:*}; do\n  $0\ndone"),
  t("if", "if \u5224\u65AD", "if [ ${1:-f} ]; then\n  $0\nfi"),
  t("func", "\u51FD\u6570\u5B9A\u4E49", "${1:name}() {\n  $0\n}"),
  t("while", "while \u5FAA\u73AF", "while ${1:true}; do\n  $0\ndone"),
  t("case", "case \u5206\u652F", 'case ${1:"$1"} in\n  ${2:start})\n    $0\n    ;;\n  *)\n    ;;\nesac'),
  t("export", "export \u53D8\u91CF", 'export ${1:VAR}="${2:value}"'),
  t("set", "\u4E25\u683C\u6A21\u5F0F", "set -euo pipefail"),
  t("ifile", "\u6587\u4EF6\u5B58\u5728\u5224\u65AD", 'if [ -f "${1:path}" ]; then\n  $0\nfi'),
  t("read", "\u9010\u884C\u8BFB\u6587\u4EF6", 'while IFS= read -r line; do\n  $0\ndone < "${1:file}"'),
  t("chmod", "chmod +x", 'chmod +x "${1:script.sh}"')
];
var SQL = [
  t("select", "SELECT", "SELECT ${1:*}\nFROM ${2:table}\nWHERE ${3:condition};"),
  t("insert", "INSERT", "INSERT INTO ${1:table} (${2:columns}) VALUES (${3:values});"),
  t("update", "UPDATE", "UPDATE ${1:table} SET ${2:col} = ${3:value} WHERE ${4:condition};"),
  t("delete", "DELETE", "DELETE FROM ${1:table} WHERE ${2:condition};"),
  t("join", "JOIN", "JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
  t("left", "LEFT JOIN", "LEFT JOIN ${1:table} ON ${2:a.id} = ${3:b.a_id}"),
  t("group", "GROUP BY", "GROUP BY ${1:column}"),
  t("order", "ORDER BY", "ORDER BY ${1:column} DESC"),
  t("cte", "WITH \u5B50\u67E5\u8BE2", "WITH ${1:cte} AS (\n  $0\n)\nSELECT * FROM ${1:cte};"),
  t("create", "CREATE TABLE", "CREATE TABLE IF NOT EXISTS ${1:table} (\n  id INTEGER PRIMARY KEY,\n  ${2:name} TEXT NOT NULL\n);")
];
var HTML = [
  t("div", "div \u5BB9\u5668", '<div class="${1:wrap}">\n	$0\n</div>'),
  t("a", "\u94FE\u63A5", '<a href="${1:url}" target="_blank">${2:text}</a>'),
  t("img", "\u56FE\u7247", '<img src="${1:url}" alt="${2:alt}" loading="lazy" />'),
  t("ul", "\u5217\u8868", "<ul>\n	<li>${1:item}</li>\n</ul>"),
  t("table", "\u8868\u683C", "<table>\n	<thead>\n		<tr><th>${1:\u5217}</th></tr>\n	</thead>\n	<body>\n		<tr><td>$0</td></tr>\n	</body>\n</table>"),
  t("form", "\u8868\u5355", '<form action="${1:/submit}" method="post">\n	<input type="text" name="${2:name}" />\n	<button type="submit">\u63D0\u4EA4</button>\n</form>'),
  t("script", "script \u6807\u7B7E", '<script src="${1:app.js}"></script>'),
  t("html5", "HTML5 \u9AA8\u67B6", '<!doctype html>\n<html lang="zh-CN">\n<head>\n	<meta charset="utf-8" />\n	<meta name="viewport" content="width=device-width, initial-scale=1" />\n	<title>${1:\u6807\u9898}</title>\n</head>\n<body>\n	$0\n</body>\n</html>')
];
var CSS = [
  t("flex", "flex \u5C45\u4E2D", "display: flex;\nalign-items: center;\njustify-content: center;"),
  t("grid", "grid \u5E03\u5C40", "display: grid;\ngrid-template-columns: repeat(${1:3}, 1fr);\ngap: ${2:16px};"),
  t("center", "\u7EDD\u5BF9\u5C45\u4E2D", "position: absolute;\ntop: 50%;\nleft: 50%;\ntransform: translate(-50%, -50%);"),
  t("var", "CSS \u53D8\u91CF", "var(--${1:color})"),
  t("media", "\u5A92\u4F53\u67E5\u8BE2", "@media (max-width: ${1:768px}) {\n	$0\n}"),
  t("ellipsis", "\u5355\u884C\u7701\u7565", "overflow: hidden;\nwhite-space: nowrap;\ntext-overflow: ellipsis;"),
  t("clamp", "\u591A\u884C\u7701\u7565", "display: -webkit-box;\n-webkit-line-clamp: ${1:2};\n-webkit-box-orient: vertical;\noverflow: hidden;")
];
var GO = [
  t("func", "\u51FD\u6570", "func ${1:name}(${2}) ${3:error} {\n	$0\n}"),
  t("iferr", "\u9519\u8BEF\u5904\u7406", "if err != nil {\n	return ${1:err}\n}"),
  t("struct", "\u7ED3\u6784\u4F53", "type ${1:Name} struct {\n	${2:Field} ${3:string}\n}"),
  t("for", "for \u5FAA\u73AF", "for ${1:i} := 0; ${1:i} < ${2:n}; ${1:i}++ {\n	$0\n}"),
  t("range", "for range", "for ${1:k}, ${2:v} := range ${3:m} {\n	$0\n}"),
  t("method", "\u65B9\u6CD5", "func (${1:r} *${2:Type}) ${3:Name}(${4}) ${5:error} {\n	$0\n}")
];
var JAVA = [
  t("main", "main \u65B9\u6CD5", "public static void main(String[] args) {\n	$0\n}"),
  t("class", "\u7C7B", "public class ${1:Name} {\n	public ${1:Name}() {\n		$0\n	}\n}"),
  t("for", "for \u5FAA\u73AF", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n	$0\n}"),
  t("try", "try / catch", "try {\n	$0\n} catch (Exception e) {\n	e.printStackTrace();\n}")
];
var RUST = [
  t("fn", "\u51FD\u6570", "fn ${1:name}(${2}) -> ${3:()} {\n	$0\n}"),
  t("match", "match", "match ${1:value} {\n	${2:pattern} => ${3:result},\n	_ => ${4:default},\n}"),
  t("let", "let \u7ED1\u5B9A", "let ${1:mut x} = ${2:value};"),
  t("struct", "\u7ED3\u6784\u4F53", "struct ${1:Name} {\n	${2:field}: ${3:String},\n}")
];
var C = [
  t("main", "main \u51FD\u6570", "int main(int argc, char** argv) {\n	$0\n	return 0;\n}"),
  t("for", "for \u5FAA\u73AF", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n	$0\n}"),
  t("printf", "printf", 'printf("${1:%s}\\n", ${2:value});')
];
var KEYWORDS = {
  js: JS,
  javascript: JS,
  jsx: JS,
  mjs: JS,
  ts: JS,
  typescript: JS,
  tsx: JS,
  python: PY,
  py: PY,
  bash: BASH,
  sh: BASH,
  shell: BASH,
  zsh: BASH,
  sql: SQL,
  mysql: SQL,
  postgres: SQL,
  sqlite: SQL,
  html: HTML,
  xml: HTML,
  vue: HTML,
  css: CSS,
  scss: CSS,
  less: CSS,
  go: GO,
  golang: GO,
  java: JAVA,
  kotlin: JAVA,
  csharp: JAVA,
  cs: JAVA,
  rust: RUST,
  rs: RUST,
  c: C,
  cpp: C,
  "c++": C
};
function keywordsFor(lang) {
  return KEYWORDS[(lang || "").toLowerCase().trim()] || [];
}
var SUPPORTED_LANGS = ["js / ts", "python", "bash", "sql", "html", "css", "go", "java / kotlin / c#", "rust", "c / c++"];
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
  if (settings.completionKeywords !== false) {
    for (const kw of keywordsFor(lang)) {
      const score = matchScore(kw.label, prefix);
      if (!score) continue;
      const key = "kw:" + kw.label;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ label: kw.label, detail: kw.detail, kind: "\u5173\u952E\u5B57", body: kw.body, score: score + 30 });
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
  enableCompletion: true,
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
    const before = editor.getLine(cursor.line).slice(0, cursor.ch);
    const m = before.match(/;;([^\s;`]*)$/);
    if (!m) return null;
    if (/^\s*(`{3,}|~{3,})/.test(editor.getLine(cursor.line))) return null;
    const fence = findFenceRange(editor, cursor.line);
    return {
      start: { line: cursor.line, ch: cursor.ch - m[0].length },
      end: cursor,
      query: m[1],
      inCode: !!fence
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
    const insert = ctx.inCode ? s.code.replace(/\n+$/, "") : buildSnippetBlock(s, editor, ctx.start);
    editor.replaceRange(insert, ctx.start, ctx.end);
  }
};
var CodeCompletionSuggest = class extends import_obsidian.EditorSuggest {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }
  onTrigger(cursor, editor) {
    var _a;
    const s = this.plugin.settings;
    if (!s.enableCompletion) return null;
    const fence = findFenceRange(editor, cursor.line);
    if (!fence) return null;
    if (cursor.line === fence.start || cursor.line === fence.end) return null;
    const line = editor.getLine(cursor.line) || "";
    const before = line.slice(0, cursor.ch);
    if (/;;[^\s;`]*$/.test(before)) return null;
    const m = before.match(/([\w$@#.-]*[\w$@-])$/);
    if (!m) return null;
    if (m[1].length < Math.max(1, (_a = s.completionMinPrefix) != null ? _a : 2)) return null;
    return {
      start: { line: cursor.line, ch: cursor.ch - m[1].length },
      end: cursor,
      query: m[1],
      lang: fence.lang || s.defaultLang
    };
  }
  getSuggestions(context) {
    return getCandidates({
      editor: context.editor,
      cursor: context.end,
      lang: context.lang,
      snippets: this.plugin.settings.snippets,
      settings: this.plugin.settings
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
    this.items = getCandidates({
      editor,
      cursor,
      lang,
      snippets: this.plugin.settings.snippets,
      settings: Object.assign({}, this.plugin.settings, {
        completionMinPrefix: 0,
        completionFromDocument: false
      })
    });
    if (!this.items.length) {
      new import_obsidian.Notice(`\u6CA1\u6709\u53EF\u8865\u5168\u7684\u5185\u5BB9\uFF08\u8BED\u8A00 ${lang}\uFF09`);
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
    this.registerEditorSuggest(new CodeCompletionSuggest(this.app, this));
    this.addCommand({
      id: "trigger-completion",
      name: "\u4EE3\u7801\u8865\u5168\uFF08\u624B\u52A8\u547C\u51FA\uFF09",
      editorCallback: (editor) => {
        const cursor = editor.getCursor();
        const fence = findFenceRange(editor);
        const lang = fence && fence.lang || this.settings.defaultLang;
        const w = wordAtCursor(editor, cursor);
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
      id: "list-completion-langs",
      name: "\u67E5\u770B\u652F\u6301\u8865\u5168\u7684\u8BED\u8A00",
      callback: () => {
        new import_obsidian.Notice(`\u4EE3\u7801\u8865\u5168\u652F\u6301\uFF1A${SUPPORTED_LANGS.join("\u3001")}`, 8e3);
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
      (t2) => t2.setValue(s.enableBar).onChange(async (v) => {
        s.enableBar = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5141\u8BB8\u4E0B\u8F7D\u4EE3\u7801\u5757").addToggle(
      (t2) => t2.setValue(s.allowDownload).onChange(async (v) => {
        s.allowDownload = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8D85\u8FC7\u591A\u5C11\u884C\u6298\u53E0").setDesc("0 \u8868\u793A\u4E0D\u6298\u53E0").addText(
      (t2) => t2.setValue(String(s.foldLines)).onChange(async (v) => {
        s.foldLines = Math.max(0, parseInt(v, 10) || 0);
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u9ED8\u8BA4\u4EE3\u7801\u8BED\u8A00").addText(
      (t2) => t2.setValue(s.defaultLang).onChange(async (v) => {
        s.defaultLang = v.trim() || "js";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u4EE3\u7801\u7B14\u8BB0\u76EE\u5F55").addText(
      (t2) => t2.setValue(s.codeNoteDir).onChange(async (v) => {
        s.codeNoteDir = v.trim();
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "\u4EE3\u7801\u8865\u5168" });
    new import_obsidian.Setting(containerEl).setName("\u5728\u4EE3\u7801\u5757\u5185\u81EA\u52A8\u8865\u5168").setDesc("\u5728 ``` \u56F4\u680F\u91CC\u6253\u5B57\u65F6\u5F39\u51FA\u5019\u9009\uFF1A\u8BED\u8A00\u5173\u952E\u5B57\u6A21\u677F\u3001\u7247\u6BB5\u5E93\u3001\u672C\u6587\u6863\u5DF2\u51FA\u73B0\u7684\u6807\u8BC6\u7B26\u3002").addToggle(
      (t2) => t2.setValue(s.enableCompletion).onChange(async (v) => {
        s.enableCompletion = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u89E6\u53D1\u6240\u9700\u6700\u5C11\u5B57\u7B26").setDesc("\u9ED8\u8BA4 2\uFF1A\u6253\u5230\u4E24\u4E2A\u5B57\u7B26\u624D\u5F39\u7A97\uFF0C\u907F\u514D\u4E00\u76F4\u6253\u6270\u3002").addText(
      (t2) => t2.setValue(String(s.completionMinPrefix)).onChange(async (v) => {
        s.completionMinPrefix = Math.max(1, Math.min(6, parseInt(v, 10) || 2));
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u5019\u9009\u4E0A\u9650").addText(
      (t2) => t2.setValue(String(s.completionMaxItems)).onChange(async (v) => {
        s.completionMaxItems = Math.max(5, Math.min(80, parseInt(v, 10) || 30));
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8865\u5168\u6765\u6E90\uFF1A\u8BED\u8A00\u5173\u952E\u5B57").setDesc(`\u652F\u6301 ${SUPPORTED_LANGS.join(" / ")}`).addToggle(
      (t2) => t2.setValue(s.completionKeywords !== false).onChange(async (v) => {
        s.completionKeywords = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8865\u5168\u6765\u6E90\uFF1A\u7247\u6BB5\u5E93").setDesc("\u6309\u7247\u6BB5\u540D\u5339\u914D\uFF0C\u63D2\u5165\u65F6\u53EA\u653E\u6B63\u6587\uFF0C\u4E0D\u5E26\u4EE3\u7801\u56F4\u680F\u3002").addToggle(
      (t2) => t2.setValue(s.completionSnippets !== false).onChange(async (v) => {
        s.completionSnippets = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u8865\u5168\u6765\u6E90\uFF1A\u672C\u6587\u6863\u5DF2\u51FA\u73B0\u7684\u8BCD").setDesc("\u628A\u4F60\u672C\u7BC7\u91CC\u5199\u8FC7\u7684\u53D8\u91CF\u540D\u3001\u51FD\u6570\u540D\u6309\u51FA\u73B0\u9891\u7387\u6392\u5E8F\u540E\u53C2\u4E0E\u8865\u5168\u3002").addToggle(
      (t2) => t2.setValue(s.completionFromDocument !== false).onChange(async (v) => {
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
      (t2) => t2.setValue(s.aiEnabled).onChange(async (v) => {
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
      (t2) => t2.setValue(s.aiEndpoint).onChange(async (v) => {
        s.aiEndpoint = v.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u6A21\u578B\u540D").addText(
      (t2) => t2.setValue(s.aiModel).onChange(async (v) => {
        s.aiModel = v.trim();
        await this.plugin.saveSettings();
      })
    );
    if (s.aiProvider === "openai") {
      new import_obsidian.Setting(containerEl).setName("API Key").addText((t2) => {
        t2.inputEl.type = "password";
        t2.setValue(s.aiKey).onChange(async (v) => {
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
