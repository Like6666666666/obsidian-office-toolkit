/**
 * 模板库：通用编程语言
 * 每个模板 = { label, detail, body }
 * body 里 ${1:xxx} 是占位符，$0 或第一个占位符是插入后的光标位。
 * 需要输出字面量 "${" 时写成 \\${（fillTemplate 会把 \$ 还原成 $）。
 */
const t = (label, detail, body) => ({ label, detail, body });

/* ------------------------------ JavaScript ------------------------------ */

export const JS = [
	t("for", "for 循环", "for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"),
	t("forof", "for…of 遍历", "for (const ${1:item} of ${2:items}) {\n\t$0\n}"),
	t("foreach", "forEach 遍历", "${1:items}.forEach((${2:item}, ${3:i}) => {\n\t$0\n});"),
	t("fun", "函数声明", "function ${1:name}(${2}) {\n\t$0\n}"),
	t("arrow", "箭头函数", "const ${1:name} = (${2}) => {\n\t$0\n};"),
	t("async", "async 函数", "async function ${1:name}(${2}) {\n\t$0\n}"),
	t("await", "await", "await ${1:task}"),
	t("if", "if 判断", "if (${1:condition}) {\n\t$0\n}"),
	t("ife", "if / else", "if (${1:condition}) {\n\t$0\n} else {\n\t\n}"),
	t("switch", "switch 分支", "switch (${1:key}) {\n\tcase ${2:a}:\n\t\t$0\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}"),
	t("try", "try / catch", "try {\n\t$0\n} catch (err) {\n\tconsole.error(err);\n}"),
	t("tryf", "try / catch / finally", "try {\n\t$0\n} catch (err) {\n\tconsole.error(err);\n} finally {\n\t\n}"),
	t("throw", "抛出错误", 'throw new Error(`${1:message}`);'),
	t("promise", "Promise 包装", "new Promise((resolve, reject) => {\n\t$0\n})"),
	t("all", "Promise.all 并发", "const [${1:a}, ${2:b}] = await Promise.all([\n\t${3:taskA}(),\n\t${4:taskB}(),\n]);"),
	t("sleep", "延时等待", "const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\nawait sleep(${1:1000});"),
	t("fetch", "fetch 请求 JSON", 'const res = await fetch("${1:url}");\nif (!res.ok) throw new Error(`HTTP \\${res.status}`);\nconst data = await res.json();'),
	t("post", "fetch POST JSON", 'const res = await fetch("${1:url}", {\n\tmethod: "POST",\n\theaders: { "Content-Type": "application/json" },\n\tbody: JSON.stringify(${2:payload}),\n});'),
	t("debounce", "防抖", "function debounce(fn, wait = ${1:300}) {\n\tlet timer;\n\treturn (...args) => {\n\t\tclearTimeout(timer);\n\t\ttimer = setTimeout(() => fn(...args), wait);\n\t};\n}"),
	t("throttle", "节流", "function throttle(fn, wait = ${1:300}) {\n\tlet last = 0;\n\treturn (...args) => {\n\t\tconst now = Date.now();\n\t\tif (now - last < wait) return;\n\t\tlast = now;\n\t\tfn(...args);\n\t};\n}"),
	t("map", "数组 map", ".map((${1:item}) => ${2:item})"),
	t("filter", "数组 filter", ".filter((${1:item}) => ${2:item})"),
	t("reduce", "数组 reduce", ".reduce((acc, cur) => acc + cur, ${1:0})"),
	t("some", "some / every", "${1:items}.some((${2:x}) => ${3:cond})"),
	t("sort", "排序（不改原数组）", "[...${1:items}].sort((a, b) => ${2:a} - ${3:b})"),
	t("unique", "数组去重", "[...new Set(${1:items})]"),
	t("entries", "Object.entries 遍历", "for (const [${1:key}, ${2:value}] of Object.entries(${3:obj})) {\n\t$0\n}"),
	t("destructure", "解构赋值", "const { ${1:a}, ${2:b} = ${3:默认值} } = ${4:obj};"),
	t("spread", "展开 / 合并对象", "const merged = { ...${1:base}, ${2:key}: ${3:value} };"),
	t("optional", "可选链 + 空值兜底", "${1:obj}?.${2:prop} ?? ${3:fallback}"),
	t("json", "JSON 解析", "const data = JSON.parse(${1:text});"),
	t("jsonstr", "JSON 序列化", "const text = JSON.stringify(${1:data}, null, 2);"),
	t("console", "console.log", "console.log(${1});"),
	t("table", "console.table", "console.table(${1:rows});"),
	t("class", "类定义", "class ${1:Name} {\n\tconstructor(${2}) {\n\t\t$0\n\t}\n}"),
	t("classfield", "类字段 + 私有方法", "class ${1:Name} {\n\t#${2:value} = ${3:0};\n\n\tget ${2:value}() {\n\t\treturn this.#${2:value};\n\t}\n}"),
	t("import", "import 语句", 'import ${1:name} from "${2:module}";'),
	t("importdyn", "动态 import", 'const mod = await import("${1:module}");'),
	t("export", "export default", "export default ${1};"),
	t("cjs", "CommonJS 导出", "module.exports = { ${1:name} };"),
	t("listener", "事件监听", '${1:el}.addEventListener("${2:click}", (e) => {\n\t$0\n});'),
	t("q", "querySelector", 'document.querySelector("${1:selector}")'),
	t("qall", "querySelectorAll 遍历", 'document.querySelectorAll("${1:selector}").forEach((el) => {\n\t$0\n});'),
	t("domcreate", "创建 DOM 节点", 'const el = document.createElement("${1:div}");\nel.className = "${2:cls}";\nel.textContent = ${3:"文本"};\n${4:parent}.append(el);'),
	t("local", "localStorage 读写", 'localStorage.setItem("${1:key}", ${2:value});\nlocalStorage.getItem("${1:key}");'),
	t("timeout", "setTimeout", "setTimeout(() => {\n\t$0\n}, ${1:1000});"),
	t("interval", "setInterval + 清理", "const timer = setInterval(() => {\n\t$0\n}, ${1:1000});\n// clearInterval(timer);"),
	t("datefmt", "日期格式化", "const pad = (n) => String(n).padStart(2, \"0\");\nconst now = new Date();\nconst stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;"),
	t("regex", "正则匹配", 'const m = String(${1:text}).match(/${2:pattern}/g);'),
	t("tryparse", "安全解析数字", "const n = Number.parseFloat(${1:text});\nif (Number.isNaN(n)) throw new Error(\"不是数字\");"),
	t("nodehttp", "Node HTTP 服务", 'import http from "node:http";\n\nhttp.createServer((req, res) => {\n\tres.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });\n\tres.end(JSON.stringify({ ok: true }));\n}).listen(${1:3000}, () => console.log("http://localhost:${1:3000}"));'),
	t("express", "Express 路由", 'app.${1:get}("${2:/api/items}", async (req, res) => {\n\ttry {\n\t\tconst data = await ${3:load}();\n\t\tres.json(data);\n\t} catch (err) {\n\t\tres.status(500).json({ error: String(err) });\n\t}\n});'),
	t("nodefs", "读文件（Node）", 'import { readFile } from "node:fs/promises";\n\nconst text = await readFile("${1:path}", "utf8");'),
	t("worker", "Web Worker 骨架", 'const worker = new Worker(new URL("./${1:worker}.js", import.meta.url), { type: "module" });\nworker.onmessage = (e) => console.log(e.data);\nworker.postMessage(${2:payload});'),
];

/* --------------------------- TypeScript 扩展 --------------------------- */

export const TS = [
	t("interface", "interface 定义", "interface ${1:Name} {\n\t${2:id}: ${3:string};\n\t${4:count}?: number;\n}"),
	t("type", "type 别名", "type ${1:Name} = {\n\t${2:key}: ${3:string};\n};"),
	t("generic", "泛型函数", "function ${1:wrap}<T>(${2:value}: T): T {\n\t$0\n\treturn ${2:value};\n}"),
	t("enum", "枚举", "enum ${1:Status} {\n\t${2:Idle} = \"idle\",\n\t${3:Done} = \"done\",\n}"),
	t("asconst", "as const 字面量", "const ${1:roles} = [${2:\"admin\", \"user\"}] as const;\ntype ${3:Role} = (typeof ${1:roles})[number];"),
	t("utility", "工具类型", "type ${1:Picked} = Pick<${2:Source}, \"${3:a}\" | \"${4:b}\">;"),
	t("satisfies", "satisfies 校验", "const ${1:config} = {\n\t${2:mode}: \"${3:dark}\",\n} satisfies ${4:Config};"),
	t("reactfc", "React 函数组件", "type ${1:Props} = { ${2:title}: string };\n\nexport function ${3:Card}({ ${2:title} }: ${1:Props}) {\n\treturn <div>{${2:title}}</div>;\n}"),
	t("usestate", "useState", "const [${1:value}, set${2:Value}] = useState<${3:string}>(${4:\"\"});"),
	t("useeffect", "useEffect", "useEffect(() => {\n\t$0\n\treturn () => {\n\t\t// 清理\n\t};\n}, [${1:deps}]);"),
	t("useref", "useRef", "const ${1:ref} = useRef<${2:HTMLDivElement}>(null);"),
	t("zod", "zod 校验", "const ${1:Schema} = z.object({\n\t${2:name}: z.string().min(1),\n\t${3:age}: z.number().int().optional(),\n});\ntype ${1:Schema} = z.infer<typeof ${1:Schema}>;"),
	t("axios", "axios 请求", "const { data } = await axios.${1:get}<${2:Item}[]>(\"${3:url}\", { timeout: ${4:10000} });"),
	t("declare", "声明模块", "declare module \"${1:module}\" {\n\texport const ${2:name}: ${3:any};\n}"),
];

/* ------------------------------- Python ------------------------------- */

export const PY = [
	t("def", "函数定义", "def ${1:name}(${2}) -> ${3:None}:\n    $0"),
	t("async", "async 函数", "async def ${1:name}(${2}) -> ${3:None}:\n    $0"),
	t("class", "类定义", "class ${1:Name}:\n    def __init__(self, ${2}) -> None:\n        $0"),
	t("cls", "继承 + super", "class ${1:Child}(${2:Base}):\n    def __init__(self, ${3:arg}) -> None:\n        super().__init__()\n        self.${3:arg} = ${3:arg}"),
	t("for", "for 循环", "for ${1:item} in ${2:items}:\n    $0"),
	t("forrange", "range 循环", "for ${1:i} in range(${2:0}, ${3:n}):\n    $0"),
	t("foreach", "enumerate 遍历", "for ${1:i}, ${2:item} in enumerate(${3:items}):\n    $0"),
	t("while", "while 循环", "while ${1:condition}:\n    $0"),
	t("if", "if 判断", "if ${1:condition}:\n    $0"),
	t("ife", "if / else", "if ${1:condition}:\n    $0\nelse:\n    "),
	t("elif", "if / elif / else", "if ${1:a}:\n    $0\nelif ${2:b}:\n    \nelse:\n    "),
	t("try", "try / except", "try:\n    $0\nexcept ${1:Exception} as e:\n    print(e)"),
	t("with", "with 上下文", "with ${1:open(path)} as ${2:f}:\n    $0"),
	t("main", "main 入口", 'if __name__ == "__main__":\n    $0'),
	t("print", "print", "print(${1})"),
	t("fstring", "f-string", 'print(f"${1:name}={${2:value}}")'),
	t("lambda", "lambda", "lambda ${1:x}: ${2:x}"),
	t("comp", "列表推导式", "[${1:x} for ${1:x} in ${2:items}]"),
	t("dictcomp", "字典推导式", "{${1:k}: ${2:v} for ${1:k}, ${2:v} in ${3:items}}"),
	t("import", "import", "import ${1:module}"),
	t("from", "from…import", "from ${1:module} import ${2:name}"),
	t("req", "requests 请求", 'resp = requests.get("${1:url}", timeout=${2:10})\nresp.raise_for_status()'),
	t("session", "带重试的 session", "import requests\nfrom requests.adapters import HTTPAdapter\nfrom urllib3.util.retry import Retry\n\nsession = requests.Session()\nsession.mount(\"https://\", HTTPAdapter(max_retries=Retry(total=3, backoff_factor=0.5)))\n"),
	t("argparse", "argparse 骨架", "parser = argparse.ArgumentParser()\nparser.add_argument(\"${1:--name}\", default=${2:None})\nargs = parser.parse_args()"),
	t("dataclass", "dataclass", "@dataclass\nclass ${1:Item}:\n    ${2:name}: str\n    ${3:count}: int = 0"),
	t("pydantic", "pydantic 模型", "class ${1:Item}(BaseModel):\n    ${2:name}: str = Field(..., min_length=1)\n    ${3:count}: int = 0"),
	t("enum", "枚举", "class ${1:Status}(str, Enum):\n    ${2:IDLE} = \"idle\"\n    ${3:DONE} = \"done\""),
	t("pathlib", "pathlib 路径", "from pathlib import Path\n\npath = Path(\"${1:data}\") / \"${2:file.txt}\""),
	t("readtext", "读文本", 'with open("${1:path}", encoding="utf-8") as f:\n    text = f.read()'),
	t("writejson", "写 JSON", 'with open("${1:out.json}", "w", encoding="utf-8") as f:\n    json.dump(${2:data}, f, ensure_ascii=False, indent=2)'),
	t("csv", "读 CSV", "import csv\n\nwith open(\"${1:data.csv}\", encoding=\"utf-8\") as f:\n    rows = list(csv.DictReader(f))"),
	t("pandas", "pandas 读表", 'import pandas as pd\n\ndf = pd.read_csv("${1:data.csv}")\nprint(df.head())'),
	t("pandasx", "pandas 写出 Excel", 'df.to_excel("${1:out.xlsx}", index=False)'),
	t("numpy", "numpy 数组", "import numpy as np\n\narr = np.array(${1:[[1, 2], [3, 4]]}, dtype=float)"),
	t("matplotlib", "matplotlib 画图（含中文）", "import matplotlib.pyplot as plt\nplt.rcParams[\"font.sans-serif\"] = [\"Noto Sans CJK SC\", \"SimHei\"]\nplt.rcParams[\"axes.unicode_minus\"] = False\n\nplt.plot(${1:x}, ${2:y}, label=\"${3:曲线}\")\nplt.xlabel(\"${4:x}\")\nplt.ylabel(\"${5:y}\")\nplt.legend()\nplt.tight_layout()\nplt.show()"),
	t("solveivp", "scipy 解微分方程", "from scipy.integrate import solve_ivp\n\ndef ode(t, y):\n    return [-${1:k} * y[0]]\n\nsol = solve_ivp(ode, [0, ${2:10}], [${3:1.0}], t_eval=np.linspace(0, ${2:10}, 200))"),
	t("logging", "logging 配置", 'import logging\n\nlogging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")\nlog = logging.getLogger(__name__)'),
	t("pytest", "pytest 用例", "def test_${1:case}():\n    assert ${2:actual} == ${3:expected}"),
	t("decorator", "装饰器", "def ${1:deco}(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        $0\n        return fn(*args, **kwargs)\n    return wrapper"),
	t("generator", "生成器", "def ${1:gen}(items):\n    for ${2:item} in items:\n        yield ${2:item}"),
	t("thread", "线程池", "from concurrent.futures import ThreadPoolExecutor\n\nwith ThreadPoolExecutor(max_workers=${1:4}) as pool:\n    results = list(pool.map(${2:func}, ${3:items}))"),
	t("ollama", "Ollama 本地调用", 'import requests\n\nresp = requests.post(\n    "${1:http://10.204.0.169:11434}/api/chat",\n    json={"model": "${2:qwen2.5:7b}", "messages": [{"role": "user", "content": "${3:你好}"}], "stream": False},\n    timeout=120,\n)\nprint(resp.json()["message"]["content"])'),
];

/* -------------------------------- Bash -------------------------------- */

export const BASH = [
	t("for", "for 循环", "for ${1:f} in ${2:*}; do\n  $0\ndone"),
	t("if", "if 判断", "if [ ${1:-f} ]; then\n  $0\nfi"),
	t("func", "函数定义", "${1:name}() {\n  $0\n}"),
	t("while", "while 循环", "while ${1:true}; do\n  $0\ndone"),
	t("case", "case 分支", 'case ${1:"$1"} in\n  ${2:start})\n    $0\n    ;;\n  *)\n    ;;\nesac'),
	t("export", "export 变量", 'export ${1:VAR}="${2:value}"'),
	t("set", "严格模式", "set -euo pipefail"),
	t("args", "参数解析", 'while [ $# -gt 0 ]; do\n  case "$1" in\n    ${1:--out}) shift; OUT="$1" ;;\n    *) echo "未知参数: $1"; exit 1 ;;\n  esac\n  shift\ndone'),
	t("trap", "清理钩子", 'cleanup() { ${1:rm -rf "$TMP"}; }\ntrap cleanup EXIT'),
	t("ifile", "文件存在判断", 'if [ -f "${1:path}" ]; then\n  $0\nfi'),
	t("read", "逐行读文件", 'while IFS= read -r line; do\n  $0\ndone < "${1:file}"'),
	t("curl", "curl 请求 JSON", "curl -sS -X ${1:GET} '${2:http://localhost:3000/api}' \\\\\n  -H 'Content-Type: application/json' \\\\\n  -d '${3:{}}'"),
	t("find", "find 查找", 'find ${1:.} -type f -name "${2:*.log}" -mtime -${3:7}'),
	t("sed", "sed 替换", "sed -i.bak 's/${1:old}/${2:new}/g' ${3:file}"),
	t("awk", "awk 取列", "awk -F'${1:,}' '{print \\$${2:1}}' ${3:file}"),
	t("grep", "grep 递归", 'grep -rn --include="${1:*.js}" "${2:keyword}" ${3:.}'),
	t("tar", "tar 打包", "tar -czf ${1:backup}.tar.gz -C ${2:/path} ${3:dir}"),
	t("rsync", "rsync 同步", "rsync -avz --delete ${1:src/} ${2:user@host:/dst/}"),
	t("ssh", "ssh 端口转发", "ssh -N -L ${1:8080}:localhost:${2:80} ${3:user@host}"),
	t("docker", "docker 运行", "docker run -d --name ${1:app} -p ${2:8080}:${3:80} --restart unless-stopped ${4:image:tag}"),
	t("cron", "cron 表达式", "crontab -l > /tmp/cron.bak\n(echo \"${1:0 3 * * *} ${2:/path/to/task.sh}\"; crontab -l) | crontab -"),
	t("port", "查端口占用", "lsof -iTCP:${1:3000} -sTCP:LISTEN -n -P"),
	t("disk", "磁盘占用 Top", "du -sh * | sort -rh | head -n ${1:10}"),
];

/* ------------------------------ PowerShell ------------------------------ */

export const PS1 = [
	t("param", "脚本参数", "param(\n  [Parameter(Mandatory = \\$true)][string]\\$${1:Path},\n  [int]\\$${2:Count} = 10\n)"),
	t("foreach", "foreach 循环", "foreach (\\$${1:item} in \\$${2:items}) {\n  $0\n}"),
	t("func", "函数", "function ${1:Name} {\n  param(\\$${2:Arg})\n  $0\n}"),
	t("try", "try / catch", "try {\n  $0\n} catch {\n  Write-Error \\$_.Exception.Message\n}"),
	t("rest", "Invoke-RestMethod", "Invoke-RestMethod -Uri \"${1:https://api.example.com}\" -Method ${2:Get} -Headers @{ Authorization = \"Bearer \\$${3:token}\" }"),
	t("gci", "遍历目录", "Get-ChildItem -Path \"${1:.}\" -Recurse -File | Where-Object { \\$_.Length -gt ${2:10MB} }"),
	t("service", "重启服务", "Restart-Service -Name \"${1:Spooler}\" -Force"),
	t("csv", "导出 CSV", "Import-Csv \"${1:in.csv}\" | Where-Object { \\$_.${2:Status} -eq \"${3:OK}\" } | Export-Csv -NoTypeInformation -Encoding UTF8 \"${4:out.csv}\""),
];

/* --------------------------------- Go --------------------------------- */

export const GO = [
	t("func", "函数", "func ${1:name}(${2}) ${3:error} {\n\t$0\n}"),
	t("iferr", "错误处理", "if err != nil {\n\treturn ${1:err}\n}"),
	t("struct", "结构体", "type ${1:Name} struct {\n\t${2:Field} ${3:string}\n}"),
	t("for", "for 循环", "for ${1:i} := 0; ${1:i} < ${2:n}; ${1:i}++ {\n\t$0\n}"),
	t("range", "for range", "for ${1:k}, ${2:v} := range ${3:m} {\n\t$0\n}"),
	t("method", "方法", "func (${1:r} *${2:Type}) ${3:Name}(${4}) ${5:error} {\n\t$0\n}"),
	t("goroutine", "goroutine + WaitGroup", "var wg sync.WaitGroup\nwg.Add(1)\ngo func() {\n\tdefer wg.Done()\n\t$0\n}()\nwg.Wait()"),
	t("chan", "channel", "ch := make(chan ${1:string}, ${2:1})\ngo func() { ch <- ${3:value} }()\nv := <-ch"),
	t("defer", "defer + recover", "defer func() {\n\tif r := recover(); r != nil {\n\t\tlog.Printf(\"panic: %v\", r)\n\t}\n}()"),
	t("http", "HTTP 服务", "http.HandleFunc(\"/${1:api}\", func(w http.ResponseWriter, r *http.Request) {\n\tw.Header().Set(\"Content-Type\", \"application/json; charset=utf-8\")\n\tjson.NewEncoder(w).Encode(${2:data})\n})\nlog.Fatal(http.ListenAndServe(\":${3:8080}\", nil))"),
	t("json", "JSON 序列化", "b, err := json.Marshal(${1:data})\nif err != nil {\n\treturn err\n}"),
	t("context", "context 超时", "ctx, cancel := context.WithTimeout(context.Background(), ${1:5}*time.Second)\ndefer cancel()"),
	t("test", "单元测试", "func Test${1:Name}(t *testing.T) {\n\tgot := ${2:Call}()\n\tif got != ${3:want} {\n\t\tt.Fatalf(\"got %v, want %v\", got, ${3:want})\n\t}\n}"),
	t("interface", "接口", "type ${1:Reader} interface {\n\t${2:Read}(p []byte) (int, error)\n}"),
];

/* -------------------------------- Rust -------------------------------- */

export const RUST = [
	t("fn", "函数", "fn ${1:name}(${2}) -> ${3:()} {\n\t$0\n}"),
	t("match", "match", "match ${1:value} {\n\t${2:pattern} => ${3:result},\n\t_ => ${4:default},\n}"),
	t("let", "let 绑定", "let ${1:mut x} = ${2:value};"),
	t("struct", "结构体", "struct ${1:Name} {\n\t${2:field}: ${3:String},\n}"),
	t("impl", "impl 方法", "impl ${1:Name} {\n\tpub fn ${2:new}(${3}) -> Self {\n\t\tSelf { ${4:field}: ${5:default} }\n\t}\n}"),
	t("result", "Result 错误传播", "fn ${1:load}() -> Result<${2:String}, Box<dyn std::error::Error>> {\n\tlet text = std::fs::read_to_string(\"${3:path}\")?;\n\tOk(text)\n}"),
	t("option", "Option 处理", "let ${1:value} = ${2:opt}.unwrap_or_else(|| ${3:默认值});"),
	t("for", "for 循环", "for ${1:item} in ${2:items} {\n\t$0\n}"),
	t("vec", "Vec 构造", "let mut ${1:items}: Vec<${2:String}> = Vec::new();\n${1:items}.push(${3:value});"),
	t("print", "println 格式化", 'println!("${1:value} = {}", ${1:value});'),
	t("test", "单元测试", "#[cfg(test)]\nmod tests {\n\tuse super::*;\n\n\t#[test]\n\tfn ${1:works}() {\n\t\tassert_eq!(${2:actual}, ${3:expected});\n\t}\n}"),
	t("tokio", "tokio main", "#[tokio::main]\nasync fn main() -> anyhow::Result<()> {\n\t$0\n\tOk(())\n}"),
];

/* --------------------------- Java / Kotlin / C# --------------------------- */

export const JAVA = [
	t("main", "main 方法", "public static void main(String[] args) {\n\t$0\n}"),
	t("class", "类", "public class ${1:Name} {\n\tpublic ${1:Name}() {\n\t\t$0\n\t}\n}"),
	t("for", "for 循环", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"),
	t("foreach", "增强 for", "for (${1:String} ${2:item} : ${3:items}) {\n\t$0\n}"),
	t("try", "try / catch", "try {\n\t$0\n} catch (Exception e) {\n\te.printStackTrace();\n}"),
	t("tryres", "try-with-resources", "try (var ${1:reader} = ${2:open}()) {\n\t$0\n}"),
	t("list", "List 初始化", "List<${1:String}> ${2:items} = new ArrayList<>();\n${2:items}.add(${3:value});"),
	t("map", "Map 遍历", "for (Map.Entry<${1:String}, ${2:Integer}> e : ${3:map}.entrySet()) {\n\t$0\n}"),
	t("stream", "Stream 处理", "${1:items}.stream()\n\t.filter(${2:x} -> ${3:cond})\n\t.map(${4:x} -> ${5:x})\n\t.collect(Collectors.toList());"),
	t("interface", "接口", "public interface ${1:Service} {\n\t${2:String} ${3:run}(${4});\n}"),
	t("enum", "枚举", "public enum ${1:Status} {\n\t${2:IDLE}, ${3:DONE}\n}"),
	t("lambda", "Lambda / 函数式接口", "Function<${1:String}, ${2:Integer}> ${3:fn} = ${4:s} -> ${5:s.length()};"),
	t("spring", "Spring Controller", "@RestController\n@RequestMapping(\"/api/${1:items}\")\npublic class ${2:ItemController} {\n\t@GetMapping\n\tpublic List<${3:Item}> list() {\n\t\treturn ${4:service}.findAll();\n\t}\n}"),
	t("jdbc", "JDBC 查询", "try (Connection conn = DriverManager.getConnection(url, user, pass);\n     PreparedStatement ps = conn.prepareStatement(\"SELECT * FROM ${1:table} WHERE id = ?\")) {\n\tps.setLong(1, ${2:id});\n\ttry (ResultSet rs = ps.executeQuery()) {\n\t\t$0\n\t}\n}"),
	t("junit", "JUnit 用例", "@Test\nvoid ${1:works}() {\n\tassertEquals(${2:expected}, ${3:actual});\n}"),
];

export const CS = [
	t("class", "类 + 属性", "public class ${1:Name}\n{\n\tpublic ${2:string} ${3:Title} { get; set; } = ${4:\"\"};\n}"),
	t("async", "async 方法", "public async Task<${1:string}> ${2:Load}Async()\n{\n\t$0\n}"),
	t("linq", "LINQ 查询", "var ${1:items} = ${2:source}\n\t.Where(x => ${3:cond})\n\t.Select(x => ${4:x})\n\t.ToList();"),
	t("try", "try / catch", "try\n{\n\t$0\n}\ncatch (Exception ex)\n{\n\tConsole.WriteLine(ex.Message);\n}"),
	t("unity", "Unity 生命周期", "private void Start()\n{\n\t$0\n}\n\nprivate void Update()\n{\n\t\n}"),
	t("debug", "Debug.Log", "Debug.Log(${1:\"message\"});"),
	t("event", "事件订阅", "${1:button}.Click += On${2:Click};\n\nprivate void On${2:Click}(object sender, EventArgs e)\n{\n\t$0\n}"),
];

export const KOTLIN = [
	t("fun", "函数", "fun ${1:name}(${2}): ${3:Unit} {\n\t$0\n}"),
	t("class", "类", "class ${1:Name}(${2:val value: String}) {\n\t$0\n}"),
	t("data", "data class", "data class ${1:Item}(\n\tval ${2:id}: Long,\n\tval ${3:name}: String,\n)"),
	t("when", "when 分支", "when (${1:value}) {\n\t${2:1} -> ${3:one}()\n\telse -> ${4:other}()\n}"),
	t("for", "for 循环", "for (${1:item} in ${2:items}) {\n\t$0\n}"),
	t("coroutine", "协程", "viewModelScope.launch {\n\tval data = withContext(Dispatchers.IO) { ${1:repo.load()} }\n\t$0\n}"),
	t("android", "Activity onCreate", "override fun onCreate(savedInstanceState: Bundle?) {\n\tsuper.onCreate(savedInstanceState)\n\tsetContentView(R.layout.${1:activity_main})\n\t$0\n}"),
];

export const SWIFT = [
	t("func", "函数", "func ${1:name}(${2:_ value: String}) -> ${3:Void} {\n\t$0\n}"),
	t("guard", "guard 早退出", "guard let ${1:value} = ${2:optional} else {\n\treturn\n}"),
	t("iflet", "if let 解包", "if let ${1:value} = ${2:optional} {\n\t$0\n}"),
	t("struct", "结构体", "struct ${1:Name} {\n\tlet ${2:id}: Int\n\tvar ${3:title}: String\n}"),
	t("class", "类", "final class ${1:Name} {\n\tinit(${2}) {\n\t\t$0\n\t}\n}"),
	t("swiftui", "SwiftUI 视图", "struct ${1:ContentView}: View {\n\tvar body: some View {\n\t\tVStack {\n\t\t\t$0\n\t\t}\n\t}\n}"),
	t("urlsession", "URLSession 请求", "let url = URL(string: \"${1:https://api.example.com}\")!\nlet (data, _) = try await URLSession.shared.data(from: url)"),
	t("do", "do / catch", "do {\n\t$0\n} catch {\n\tprint(error)\n}"),
];

/* --------------------------- PHP / Ruby / Lua --------------------------- */

export const PHP = [
	t("func", "函数", "function ${1:name}(${2}) {\n\t$0\n}"),
	t("class", "类", "class ${1:Name} {\n\tpublic function __construct(private string \\$${2:value}) {}\n}"),
	t("foreach", "foreach", "foreach (\\$${1:items} as \\$${2:key} => \\$${3:value}) {\n\t$0\n}"),
	t("pdo", "PDO 查询", "\\$stmt = \\$pdo->prepare(\"SELECT * FROM ${1:table} WHERE id = ?\");\n\\$stmt->execute([\\$${2:id}]);\n\\$rows = \\$stmt->fetchAll(PDO::FETCH_ASSOC);"),
	t("json", "JSON 返回", "header(\"Content-Type: application/json; charset=utf-8\");\necho json_encode(${1:\\$data}, JSON_UNESCAPED_UNICODE);"),
];

export const RUBY = [
	t("def", "方法", "def ${1:name}(${2})\n  $0\nend"),
	t("class", "类", "class ${1:Name}\n  def initialize(${2})\n    @${3:value} = ${3:value}\n  end\nend"),
	t("each", "each 遍历", "${1:items}.each do |${2:item}|\n  $0\nend"),
	t("block", "yield 块", "def ${1:wrap}\n  yield(${2:value})\nend"),
	t("begin", "begin / rescue", "begin\n  $0\nrescue StandardError => e\n  warn e.message\nend"),
];

export const LUA = [
	t("func", "函数", "local function ${1:name}(${2})\n\t$0\nend"),
	t("for", "数值 for", "for ${1:i} = 1, ${2:n} do\n\t$0\nend"),
	t("foreach", "泛型 for", "for ${1:k}, ${2:v} in pairs(${3:tbl}) do\n\t$0\nend"),
	t("table", "表构造", "local ${1:tbl} = {\n\t${2:key} = ${3:value},\n}"),
	t("if", "if 判断", "if ${1:cond} then\n\t$0\nend"),
];

/* ------------------------------ R / Julia ------------------------------ */

export const R = [
	t("vector", "向量", "${1:x} <- c(${2:1, 2, 3})"),
	t("df", "数据框", "df <- data.frame(\n  ${1:name} = c(${2:\"a\", \"b\"}),\n  ${3:value} = c(${4:1, 2})\n)"),
	t("read", "读 CSV", "df <- read.csv(\"${1:data.csv}\", fileEncoding = \"UTF-8\")"),
	t("ggplot", "ggplot 画图", "library(ggplot2)\nggplot(df, aes(x = ${1:x}, y = ${2:y})) +\n  geom_${3:point}() +\n  theme_minimal()"),
	t("lm", "线性回归", "fit <- lm(${1:y} ~ ${2:x}, data = df)\nsummary(fit)"),
	t("for", "for 循环", "for (${1:i} in seq_along(${2:x})) {\n  $0\n}"),
	t("func", "函数", "${1:name} <- function(${2}) {\n  $0\n}"),
];

export const JULIA = [
	t("function", "函数", "function ${1:name}(${2})\n    $0\nend"),
	t("for", "for 循环", "for ${1:i} in ${2:1:n}\n    $0\nend"),
	t("array", "数组", "${1:a} = [${2:1.0, 2.0, 3.0}]"),
	t("plot", "Plots 画图", "using Plots\nplot(${1:x}, ${2:y}, label = \"${3:曲线}\", xlabel = \"${4:x}\", ylabel = \"${5:y}\")"),
	t("ode", "DifferentialEquations", "using DifferentialEquations\n\nfunction f!(du, u, p, t)\n    du[1] = ${1:-p[1] * u[1]}\nend\nprob = ODEProblem(f!, [${2:1.0}], (0.0, ${3:10.0}), [${4:0.5}])\nsol = solve(prob)"),
];

/* -------------------------------- Dart -------------------------------- */

export const DART = [
	t("widget", "StatelessWidget", "class ${1:Card} extends StatelessWidget {\n\tconst ${1:Card}({super.key});\n\n\t@override\n\tWidget build(BuildContext context) {\n\t\treturn ${2:Container}();\n\t}\n}"),
	t("state", "StatefulWidget", "class ${1:Page} extends StatefulWidget {\n\tconst ${1:Page}({super.key});\n\n\t@override\n\tState<${1:Page}> createState() => _${1:Page}State();\n}\n\nclass _${1:Page}State extends State<${1:Page}> {\n\t@override\n\tWidget build(BuildContext context) {\n\t\treturn ${2:Scaffold}();\n\t}\n}"),
	t("listview", "ListView.builder", "ListView.builder(\n\titemCount: ${1:items.length},\n\titemBuilder: (context, i) => ${2:ListTile(title: Text(\"\\${${1:items}[i]}\"))},\n)"),
	t("async", "async 请求", "final res = await http.get(Uri.parse(\"${1:url}\"));\nif (res.statusCode != 200) throw Exception(\"HTTP \\${res.statusCode}\");"),
];
