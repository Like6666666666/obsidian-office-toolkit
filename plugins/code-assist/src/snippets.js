/**
 * 默认代码片段库
 * 用户可在设置页里增删改；这里只是出厂默认值。
 */
export const DEFAULT_SNIPPETS = [
	{
		name: "fetch 请求 JSON",
		lang: "js",
		desc: "带错误处理的 fetch，返回 JSON",
		code: `async function getJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(\`HTTP \${res.status}: \${url}\`);
  return res.json();
}`,
	},
	{
		name: "Python requests 带重试",
		lang: "python",
		desc: "requests + 超时 + 三次重试",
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
resp.raise_for_status()`,
	},
	{
		name: "Git 撤销上次提交但保留改动",
		lang: "bash",
		desc: "本地还没 push 时最常用",
		code: `git reset --soft HEAD~1`,
	},
	{
		name: "Git 找回误删分支",
		lang: "bash",
		desc: "从 reflog 找到提交再建分支",
		code: `git reflog
git branch recover-branch <commit-hash>`,
	},
	{
		name: "SQL 分页查询（深分页优化）",
		lang: "sql",
		desc: "用游标代替 OFFSET，避免深分页变慢",
		code: `SELECT id, title, created_at
FROM articles
WHERE (created_at, id) < (:last_created_at, :last_id)
ORDER BY created_at DESC, id DESC
LIMIT :page_size;`,
	},
	{
		name: "TypeScript 接口 + 类型守卫",
		lang: "ts",
		desc: "响应结构收窄",
		code: `interface ApiResult<T> {
  code: number;
  data: T;
  message?: string;
}

function isApiResult<T>(v: unknown): v is ApiResult<T> {
  return typeof v === "object" && v !== null && "code" in v && "data" in v;
}`,
	},
	{
		name: "Python 虚拟环境创建",
		lang: "bash",
		desc: "venv + 依赖冻结",
		code: `python3 -m venv .venv
source .venv/bin/activate     # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
pip freeze > requirements.lock`,
	},
	{
		name: "Docker Compose 单服务模板",
		lang: "yaml",
		desc: "带健康检查与持久化",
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
      retries: 3`,
	},
	{
		name: "Obsidian 查询当日笔记（dataview）",
		lang: "dataview",
		desc: "列出本周新建的笔记",
		code: `TABLE file.ctime AS 创建时间
FROM ""
WHERE file.cday >= date(today) - dur(7 days)
SORT file.ctime DESC
LIMIT 30`,
	},
];
