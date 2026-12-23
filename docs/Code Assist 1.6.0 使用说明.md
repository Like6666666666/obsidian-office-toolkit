# Code Assist 1.6.0 使用说明

> 适用插件：`ob-code-assist` v1.6.0（Obsidian 1.4.0+）
> 一句话：**代码 + Obsidian 语法 + 常用插件语法** 补全插件。830 个模板、53 个分组、7 大类；支持 `.md` 正文输入 `/` 呼出代码块，内置插件代码块（Dataview / DataviewJS / Tasks / Admonition / Charts）已接入 `/`；支持**外部 JSON 模板包**，以后装新插件不用改源码重新打包。
>
> 想先看整套工具箱（面板 / 固定模板 / 网页嵌入）的使用流程，请读 [办公工具箱使用教程](办公工具箱使用教程.md)。

---

## 目录

- [1. 安装、升级与卸载](#1-安装升级与卸载)
- [2. 两分钟快速上手](#2-两分钟快速上手)
- [3. 补全范围（830 个模板 / 53 个分组 / 7 大类）](#3-补全范围830-个模板--53-个分组--7-大类)
- [4. 在 .md 正文里补全](#4-在-md-正文里补全)
- [5. 在代码块 / 公式块里补全](#5-在代码块--公式块里补全)
- [6. 模板浏览器](#6-模板浏览器)
- [7. 插件模板包（模板包完整指南）](#7-插件模板包模板包完整指南)
- [8. 网页嵌入（替代网页剪藏）](#8-网页嵌入替代网页剪藏)
- [9. 代码块工具条与代码工具](#9-代码块工具条与代码工具)
- [10. 片段库](#10-片段库)
- [11. AI 解释代码](#11-ai-解释代码)
- [12. 设置项完整说明](#12-设置项完整说明)
- [13. 命令与入口速查](#13-命令与入口速查)
- [14. 常见问题与排障](#14-常见问题与排障)
- [15. 数据存储、备份与迁移](#15-数据存储备份与迁移)
- [16. 二次开发与测试](#16-二次开发与测试)
- [17. 版本更新记录（Code Assist）](#17-版本更新记录code-assist)

---

## 1. 安装、升级与卸载

### 1.1 前置条件

- Obsidian 版本 **≥ 1.4.0**（`manifest.json` 中 `minAppVersion: "1.4.0"`）；
- 桌面版 Obsidian（Windows / macOS / Linux；manifest 为 `isDesktopOnly: false`）；
- 已关闭「设置 → 第三方插件 → 安全模式 / 受限模式」。

### 1.2 安装

#### 方式 A：整包安装（推荐）

1. 把 `dist/plugins/ob-code-assist/` 整个目录复制到 `<你的仓库>/.obsidian/plugins/ob-code-assist/`：

```text
.obsidian/plugins/ob-code-assist/
├── main.js
├── manifest.json
└── styles.css
```

2. 打开 Obsidian → 设置 → 第三方插件 → 找到 **Code Assist** → 打开开关；
3. 如果列表没有出现，点击插件页右上角刷新按钮，或执行命令「重新加载 Obsidian」。

#### 方式 B：只装单插件

同一个目录（`main.js` + `manifest.json` + `styles.css`）就是完整插件，不装 Office Hub / Fixed Templates 也能独立工作。

#### 方式 C：源码构建

```bash
git clone https://github.com/Like6666666666/obsidian-office-toolkit.git
cd obsidian-office-toolkit
npm install
npm run build
# 产物在 dist/plugins/ob-code-assist，可复制到仓库
```

### 1.3 验证是否安装成功

1. 设置 → 第三方插件显示 **Code Assist v1.6.0**；
2. 打开设置 → Code Assist，顶部显示 `模板库（830 个模板）`、`53 个语言 / 领域，共 830 个模板`、`插件模板包（0）`；
3. 新建 `.md` 笔记，在正文行首输入 `/`，应弹出代码块候选（如 `空代码块 · dataview`、`空代码块 · python` 等）；
4. 若只显示片段或没有弹出，见[第 14 节排障](#14-常见问题与排障)。

### 1.4 升级（1.5.0 → 1.6.0 等）

1. 备份 `<仓库>/.obsidian/plugins/ob-code-assist/data.json`（包含设置、片段、模板包）；
2. 覆盖 `main.js` / `manifest.json` / `styles.css`；
3. 在 Obsidian 命令面板执行「重新加载 Obsidian」（先保存当前正在编辑的笔记）；
4. 重开设置页确认版本号与模板计数；升级不会清空 `data.json` 里的模板包 / 片段 / 设置。

### 1.5 卸载

1. 设置 → 第三方插件 → 关闭 Code Assist；
2. 删除 `<仓库>/.obsidian/plugins/ob-code-assist/` 目录；
3. 若想保留自己的模板包 / 片段，先复制 `data.json` 或使用设置页「导出全部」。

---

## 2. 两分钟快速上手

1. **插入代码块**：在 `.md` 正文行首输入 `/dataview` → 回车 → 得到：

````markdown
```dataview

```
````

2. **搜 Obsidian 语法**：在正文输入 `@@嵌入`（或 `@@callout`、`@@dataview`）→ 回车插入双链 / 嵌入 / Callout / Dataview 语法示例；
3. **补 Callout 类型**：行首输入 `> [!wa` → 回车选择 `warning`；
4. **补 Templater**：输入 `<% tp.da` → 选择 `tp.date.now` 等；
5. **写代码**：建立 ```` ```python ```` 围栏，在围栏内输入 `req`、`json` 等（≥2 字符）看补全；
6. **导入新插件模板包**：设置 → Code Assist → 插件模板包 → 导入模板包 → 选择 `examples/plugin-pack.example.json` → 在正文输入 `/mywidget` 或 `@@myblock` 验证。

---

## 3. 补全范围（830 个模板 / 53 个分组 / 7 大类）

### 3.1 分类总表

| 类别 | 分组数 | 模板数 | 包含分组（模板数） |
| --- | ---: | ---: | --- |
| **Obsidian** | 1 | 62 | `obsidian`(62) |
| **Obsidian 插件** | 15 | 142 | `dataview`(22)、`dataview-code`(7)、`dataviewjs-code`(4)、`templater`(23)、`tasks`(15)、`tasks-code`(5)、`kanban`(7)、`admonition`(8)、`admonition-code`(5)、`excalidraw`(6)、`metabind`(14)、`buttons`(6)、`charts`(7)、`charts-code`(7)、`canvas`(6) |
| **编程语言** | 19 | 345 | `js`(54)、`ts`(68)、`python`(42)、`bash`(23)、`powershell`(8)、`go`(14)、`rust`(12)、`java`(15)、`csharp`(7)、`c`(27)、`cpp`(29)、`kotlin`(7)、`swift`(8)、`php`(5)、`ruby`(5)、`lua`(5)、`r`(7)、`julia`(5)、`dart`(4) |
| **Web / 可视化** | 3 | 57 | `html`(23)、`css`(26)、`mermaid`(8) |
| **数据 / 数据库** | 3 | 54 | `sql`(38)、`mongo`(8)、`redis`(8) |
| **理科 / 工程** | 6 | 139 | `latex`(35)、`physics`(38)、`matlab`(17)、`spice`(31)、`verilog`(13)、`vhdl`(5) |
| **配置 / 工具** | 6 | 31 | `yaml`(5)、`json`(3)、`toml`(3)、`docker`(8)、`make`(4)、`git`(8) |
| **合计** | **53** | **830** | 导入模板包后动态增加 |

### 3.2 各类别内容说明

- **Obsidian 语法**：双链 `[[ ]]`、嵌入 `![[ ]]`（笔记 / 标题 / 块 / 图片 / PDF / 音频 / 视频 / Canvas / Bases）、块 ID、Callout、属性 frontmatter、注释 `%% %%`、高亮、脚注、数学公式、Mermaid、核心模板变量 `{{title}}`、内置网页嵌入（iframe / YouTube / 推文 / B 站）。
- **Obsidian 插件**：Dataview（DQL / dataviewjs / 行内 + 纯代码块）、Templater（`<% tp.* %>`）、Tasks（任务语法 + 查询代码块）、Kanban 看板、Admonition（提示框 + 代码块）、Excalidraw、Meta Bind 表单、Buttons、Obsidian Charts（图表 + 代码块）、Canvas JSON。
- **编程语言**：常用语法骨架、函数 / 类 / 异常处理 / 文件与网络操作等。
- **Web / 可视化**：HTML 标签与布局、CSS 布局与样式、Mermaid 流程图 / 时序图等。
- **数据 / 数据库**：SQL 建表 / 查询 / 聚合、MongoDB 查询 / 聚合、Redis 常用命令。
- **理科 / 工程**：LaTeX 数学公式、物理公式、MATLAB / 仿真、SPICE 电路、Verilog / SystemVerilog、VHDL。
- **配置 / 工具**：YAML / JSON / TOML、Docker、Makefile、Git。

> 分类与计数由 `templates.js` 的 `CATEGORY_ORDER` 与 `TEMPLATE_GROUPS` 动态计算，设置页和模板浏览器始终显示当前实际数量（含外部模板包）。

---

## 4. 在 .md 正文里补全

### 4.1 `/`：呼出代码块

#### 触发条件

- 文件必须是 **`.md`**；
- 光标在正文，**不在代码围栏 / 公式块**内；
- `/` 必须出现在**行首或空白后**（如 `  /` 可以）；
- 网址 `https://…`、路径 `src/main.js` 里的 `/` 不会触发；输入第二个 `/`（如 `/usr/bin`）后自动关闭。

#### 行为

| 输入 | 弹出内容 |
| --- | --- |
| `/` | 各语言 / 领域的「空代码块」列表（约 40+ 项），如 `空代码块 · dataview`、`空代码块 · dataviewjs`、`空代码块 · python`、`空代码块 · tasks`、`空代码块 · chart`、`空代码块 · text` |
| `/python`、`/js`、`/ts`、`/sql` | 第一项「空代码块 · 该语言」+ 该语言全部模板 |
| `/dataview` | `空代码块 · dataview`、`空代码块 · dataviewjs`，以及 `table`、`list`、`task`、`calendar`、`from`、`where`、`sort` 等模板 |
| `/tasks`、`/chart`、`/admonition` | 对应插件代码块空围栏 + 模板 |
| `/排序`、`/图表` 等中文关键词 | 按模板详情 / 关键词匹配模板 |

- 选择「空代码块 · X」→ 插入：

````markdown
```X

```
````

光标停在围栏中间。

- 选择某个模板 → 插入带围栏的完整模板（占位符可 `Tab` 跳转，`${1:默认值}` / `$0` 行为与内置模板一致）。
- 设置项「在 .md 正文输入 / 呼出代码块」可关闭（默认开）。

### 4.2 `@@`：搜索 Obsidian 原生 + 插件语法

- 在正文输入 `@@` 后继续输入关键词（中文 / 英文均可）；
- 搜索字段：标签、详情说明、分组名、别名、围栏名、模板包 id / 名称；
- 示例：

| 输入 | 可以搜到 |
| --- | --- |
| `@@嵌入` | `embed`（嵌入笔记 `![[ ]]`）、`embedimg`、`embedpdf`、`embedcanvas`、`iframe`、`youtube` 等 |
| `@@双链` | 双链、嵌入链接等 |
| `@@callout` | Callout 提示块及折叠 / 嵌套模板 |
| `@@dataview` | Dataview 行内查询、代码块模板、DataviewJS |
| `@@tasks` | Tasks 任务语法和查询代码块 |
| `@@chart`、`@@图表` | Obsidian Charts 模板 |
| `@@myblock`、`@@mywidget` | 导入的模板包 markdown / codeblock 分组（前提：已导入示例包或你自己的包） |

- 命中代码块分组（`syntaxType: "codeblock"`）时自动用 `noteBody` 带围栏插入；命中 markdown 分组时插入 `body` 原文；
- `@@` 触发的搜索列表覆盖 `OBSIDIAN_TEMPLATES`（内置 Obsidian + 插件模板 + 导入包中 `category` 为 `Obsidian` 或 `Obsidian 插件` 的条目）。

### 4.3 `> [!`：Callout 类型补全

- 行首（允许缩进）输入 `> [!`，后面打字母筛选：
  - `> [!wa` → `warning`
  - `> [!ti` → `tip`
  - `> [!su` → `success`
  - `> [!da` → `danger`
  - `> [!qu` → `question`
- 不输入字母时 `getCalloutCandidates("")` 会列出全部 13 种内置 Callout 类型；
- 打完 `> [!type]` 后不再触发，避免干扰正文标题。

### 4.4 `<%`：Templater 表达式补全

- 输入 `<%` 之后继续输入（如 `<% tp.da`、`<% tp.fi`、`<% tp.sy`）会按 Templater 组模板筛选；
- 常用：`tp.date.now`、`tp.date.today`、`tp.date.weekday`、`tp.file.title`、`tp.file.creation_date`、`tp.system.prompt` 等；
- 仅在正文触发；在代码围栏 / 公式块里不会触发 Templater 补全。

### 4.5 手动补全

- 默认快捷键未绑定；到 设置 → 快捷键 搜索「代码补全（手动呼出）」，建议绑定 `Ctrl+Space`（macOS 可改 `Cmd+Space` 注意与系统快捷键冲突）；
- 或命令面板搜索「代码补全（手动呼出）」；
- 会按光标位置判断当前区域：正文 → Obsidian 语法（`__note__`）；围栏内 → 该围栏语言；公式内 → LaTeX；
- 适合不知道输入什么触发词、或自动弹窗被关闭时使用。

---

## 5. 在代码块 / 公式块里补全

### 5.1 支持的围栏语言

- **Obsidian 插件**：`dataview`、`dataviewjs`、`templater`、`tasks`、`chart`、`ad-note` / `ad-warning` / `ad-tip` / `ad-danger` 等 Admonition（`ad-*` 自动归一化到 `admonition` 组）、`meta-bind`、`button`、`kanban`、`excalidraw`；
- **编程语言**：`js`、`ts`、`python`、`bash`、`powershell`、`sql`、`go`、`rust`、`java`、`csharp`、`c`、`cpp`、`kotlin`、`swift`、`php`、`ruby`、`lua`、`r`、`julia`、`dart`、`matlab`、`latex`、`spice`、`verilog`、`vhdl`、`html`、`css`、`mermaid`、`yaml`、`json`、`toml`、`docker`、`make`、`git`、`plaintext`；
- **外部模板包**：按分组 `fence` 和 `aliases` 注册；例如示例包 `fence: "mywidget"`，在 ```` ```mywidget ```` 里输入 `card` / `table` 会命中模板包；
- 围栏语言大小写不敏感；`python3` 之类去掉结尾数字再匹配；`{python}` / `{.python}` 也能归一化。

### 5.2 触发行为

- 默认输入至少 2 个字符开始弹窗（设置「触发所需最少字符」可改）；
- 候选最多 30 条（设置「候选上限」默认 30）；
- 候选来自三类（可分别开关）：

| 来源 | 标识 | 说明 |
| --- | --- | --- |
| 模板库 | 蓝 / 模板 | 当前围栏语言或 Obsidian 插件语法模板 |
| 片段库 | 紫 / `;;` | 设置页管理的代码片段；也支持在代码块里输入 `;;关键字` 触发 |
| 本文档已出现的词 | 灰 | 当前笔记里出现过的标识符按频率排序 |

- 按 `Enter` / `Tab` 应用候选；`Escape` 关闭候选；
- 在代码块内输入 `;;` 也会弹片段候选（`SnippetSuggest` 会保留 `inCode` 状态，不会把片段错误包成新围栏）。

### 5.3 数学公式块补全

- 触发区域：`$$ … $$`、`\[ … \]`、`\begin{align} … \end{align}`；
- 输入 `f`、`ma`、`sum`、`integral` 等关键词会弹出 LaTeX / 物理公式模板（如分式、求和、积分、麦克斯韦方程组等）；
- 可在设置中关闭「在数学公式块里也补全」。

### 5.4 为什么真实 Obsidian 与单元测试会有差异？

Obsidian 真实 `EditorSuggest.getSuggestions(context)` 传入的 context 只保留 `start / end / query / editor`，自定义的 `mode / lang / inCode` 字段不会透传。1.6.0 通过实例字段 `pendingMeta` / `pendingInCode` 回退保存触发上下文，因此 `/`、`@@`、Callout、Templater、片段在真实 Obsidian 中才能正常按模式工作。回归测试位于 `tests/run-tests.mjs`。

---

## 6. 模板浏览器

### 6.1 打开方式

- 命令面板：「Code Assist：浏览模板库（共 830 个模板）」；
- 右侧办公工具箱面板 → 代码助手 →「浏览模板库」；
- 设置 → Code Assist → 模板库 →「打开模板库」。

### 6.2 界面与搜索

- 打开后显示分组列表，按 `CATEGORY_ORDER` 7 大类排序：Obsidian → Obsidian 插件 → 编程语言 → Web / 可视化 → 数据 / 数据库 → 理科 / 工程 → 配置 / 工具；
- 顶部搜索框 placeholder：`搜模板：嵌入 / callout / dataview / for / 分压 / 麦克斯韦…`；
- 搜索范围（`templateMatchesQuery`）：
  - `label`（模板标签 / 命令名）
  - `detail`（中文说明）
  - `group`（分组显示名）
  - `groupId`（分组 id）
  - `category`（类别）
  - `fence`（围栏语言）
  - `syntaxType`（codeblock / markdown）
  - `packId` / `packName`（模板包 id / 名称）
  - `aliases`（触发别名）
- 示例：搜索 `mywidget` 会返回模板包里的 `card` / `table`；搜索 `my-plugin` 也能命中；搜索 `嵌入` 返回 Obsidian 嵌入模板；搜索 `麦克斯韦` 返回物理公式模板。

### 6.3 插入行为

- 选择模板后：
  - 光标在正文：如果是 `codeblock` 类型（模板包）或模板本身带围栏，自动插入完整 ```` ```fence … ``` ````；如果是 raw markdown 则直接插入正文；
  - 光标已经在某个代码围栏内：只插入模板正文（`noteBody` 去掉围栏后的 body），不会重复嵌套围栏；
- 插入后光标停在模板中的占位符 / 末尾，可继续编辑。

---

## 7. 插件模板包（模板包完整指南）

> 目标：以后安装新的 Obsidian 插件，只需要导入一个 JSON 模板包，就能让它的语法 / 代码块进入 Code Assist 的 `/`、`@@`、代码围栏内补全、手动补全、模板浏览器。

### 7.1 文件格式总览

- schema：`ob-code-assist-pack@1`
- 一个模板包 JSON 可以是**单个模板包对象**，也可以是**模板包对象数组**（设置页导入支持两种；「导出全部」下载的就是数组 / 单对象形式，按当前导入内容生成）。
- 只接受纯文本模板，不执行任何脚本（不会 `eval` / `new Function` / 加载外部 JS）。

#### 顶层字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `schema` | string | 是 | 必须为 `"ob-code-assist-pack@1"` |
| `id` | string | 是 | 模板包唯一 id；正则 `/^[a-z0-9][a-z0-9-]*$/`；例如 `my-plugin` |
| `name` | string | 是 | 显示名称；例如 `My Plugin 语法包`；不能为空 |
| `version` | string | 否 | 默认 `1.0.0` |
| `minAppVersion` | string | 否 | 默认 `1.4.0` |
| `groups` | array | 是 | 非空数组；最多 50 个分组；每个分组至少 1 个 item |

#### 分组（`groups[]`）字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 分组唯一 id；正则 `/^[a-z0-9][a-z0-9_-]*$/`；不能与现有分组 / 其他包重复 |
| `name` | string | 是 | 分组显示名；例如 `My Plugin 代码块` |
| `category` | string | 否 | 默认 `Obsidian 插件`；必须是 7 大类之一：`Obsidian` / `Obsidian 插件` / `编程语言` / `Web / 可视化` / `数据 / 数据库` / `理科 / 工程` / `配置 / 工具` |
| `type` | string | 否 | 默认 `markdown`；只能是 `codeblock` 或 `markdown` |
| `fence` | string | `codeblock` 必填 | 围栏语言；正则 `/^[a-z0-9][a-z0-9_+#.-]*$/i`；例如 `mywidget` |
| `aliases` | string[] | 否 | 触发别名数组；每个非空字符串、≤ 32 字符、自动转小写并去重；分组 id 和 fence 会自动加入别名 |
| `items` | array | 是 | 非空数组；一个模板包所有分组 item 总数最多 200 |

#### 模板项（`items[]`）字段

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `label` | string | 是 | 模板标签 / 触发名；不能为空；建议使用 ASCII（如 `card`、`table`）确保代码围栏内取词稳定 |
| `detail` | string | 否 | 中文说明 / 搜索关键词；会显示在候选列表和模板浏览器 |
| `body` | string | 是 | 模板正文；不能为空；长度 ≤ 20000 字符；可含 `${1:默认值}`、`$0` 占位符 |

#### 限制汇总（`PACK_LIMITS`）

| 限制 | 值 |
| --- | --- |
| 单包分组数 | ≤ 50 |
| 单包模板总数 | ≤ 200 |
| 单条 `body` 长度 | ≤ 20000 字符 |
| `aliases` 单条长度 | ≤ 32 字符 |
| 正文执行能力 | 无（纯文本） |

### 7.2 两种分组类型

#### `type: "codeblock"`（围栏代码块）

- 必须填 `fence`；
- `body` **只写围栏内部正文**，不要自己再包 ```` ``` ````；插件会自动生成带围栏的 `noteBody`；
- 注册后生效位置：
  - `/` 代码块列表：`/<fence>`、`/<aliases>`、`/<中文说明关键词>`；
  - 代码围栏内：```` ```<fence> ```` 里输入该组 `items[].label`（≥2 字符）；
  - `@@<alias>` / `@@<fence>` / `@@<label>`；
  - 手动补全 / 模板浏览器（正文插入时自动带围栏，围栏内插入时只放 body）；
  - 模板浏览器搜索 `fence` / `groupId` / `groupId` 别名 / `packId` / `packName` / `detail`。

#### `type: "markdown"`（行内 / 区块 Markdown 语法）

- 不填 `fence`（留空 / 省略均可，校验会忽略）；
- `body` 写完整 Markdown 语法（例如 `> [!myblock] 标题\n> 内容`）；
- 不会进入 `/` 围栏列表；进入 `@@`、手动补全、模板浏览器（直接插入正文）。

### 7.3 完整示例（可直接导入）

`examples/plugin-pack.example.json` 内容：

```json
{
  "schema": "ob-code-assist-pack@1",
  "id": "my-plugin",
  "name": "My Plugin 语法包",
  "version": "1.0.0",
  "minAppVersion": "1.4.0",
  "groups": [
    {
      "id": "mywidget",
      "name": "My Plugin 代码块",
      "category": "Obsidian 插件",
      "type": "codeblock",
      "fence": "mywidget",
      "aliases": ["my-widget", "mw"],
      "items": [
        {
          "label": "card",
          "detail": "卡片代码块",
          "body": "title: ${1:卡片标题}\nitems:\n  - ${2:第一项}\n  - $0"
        },
        {
          "label": "table",
          "detail": "两列表格",
          "body": "| ${1:列 A} | ${2:列 B} |\n| --- | --- |\n| $0 |  |"
        }
      ]
    },
    {
      "id": "myplugin-inline",
      "name": "My Plugin 行内语法",
      "category": "Obsidian 插件",
      "type": "markdown",
      "aliases": ["myplugin", "mp"],
      "items": [
        {
          "label": "myblock",
          "detail": "行内提示块",
          "body": "> [!myblock] ${1:标题}\n> $0"
        }
      ]
    }
  ]
}
```

### 7.4 导入 / 启用 / 停用 / 删除 / 导出

1. 打开 **设置 → Code Assist → 插件模板包**；
2. 点击「导入模板包」→ 弹窗「导入模板包（JSON）」：
   - 方式 A：点击「选择文件」→ 系统文件选择器选 `.json`；
   - 方式 B：直接把 JSON 文本粘贴到下方文本域；
3. 点击「导入」：
   - 支持单个模板包对象或模板包数组；
   - 校验失败会给出具体错误（如缺少 `pack.name`、`schema` 不对、分组 id 重复等），原模板不受影响；
   - 成功后底部 Notice 显示「已导入 N 个模板包」，设置页显示：
     - `模板库（833 个模板）`（示例包 +3）
     - `55 个语言 / 领域，共 833 个模板`
     - `插件模板包（1）`
     - 卡片：`My Plugin 语法包`，`id: my-plugin · v1.0.0 · 2 个分组 · 3 个模板`
     - 开关（启用 / 停用）与「删除」按钮
4. 停用：拨动开关 → 名称显示 `（已停用）`，模板计数回到 830，`/mywidget` 消失；重新启用恢复；
5. 删除：点「删除」→ 立即移除该模板包并恢复计数，Notice 显示「已删除模板包：My Plugin 语法包」；
6. 导出：点击「导出全部」→ 系统保存对话框默认文件名 `code-assist-pack-my-plugin.json`（以当前导入的包 id 命名）→ 保存到本地，可用于备份或迁移；
   - 导出的 JSON 可以重新导入；示例包导出后包含 `enabled: true` 字段（`validateTemplatePack` 接受额外字段，重新导入时会忽略 `enabled` 并按启用处理）。

### 7.5 冲突、回滚与持久化

- **重复 pack id**：`CUSTOM_PACK_IDS` 已有同 id 时拒绝：`模板包 id 已存在：xxx`；
- **分组 id 冲突**：与内置或已有模板包分组 id 相同时拒绝并回滚，原模板不变；
- **校验错误**：返回 `errors` 数组，不污染现有模板；
- **持久化**：导入成功后保存在 `settings.templatePacks` 数组（每项含 `enabled` 布尔），写入 `data.json`；重载 Obsidian 时 `onload` 调用 `registerTemplatePacks` 重新注册全部启用的包；
- **停用** 不会删除包数据，只跳过注册；再次启用立即恢复。

### 7.6 为新插件编写模板包的步骤

1. 阅读新插件文档，确认：
   - 它使用什么代码块围栏（例如 ```` ```mywidget ````）→ 对应 `type: "codeblock"` + `fence: "mywidget"`；
   - 它有哪些行内 / 区块语法（例如 `> [!myblock]`）→ 对应 `type: "markdown"`；
2. 给每个代码块 / 语法写一个 `item`：`label` 用简短英文，`detail` 写中文说明，`body` 写要插入的内容（代码块组只写内部正文）；
3. 给分组设置 `aliases`（例如插件名缩写、常用中文别名），便于 `/` 和 `@@` 搜索；
4. 写成 JSON 文件，建议放入仓库 `examples/` 或自己的笔记目录；
5. 设置 → Code Assist → 导入模板包 → 测试：
   - 正文 `/mywidget` 应出现空代码块 + `card` / `table`；
   - 正文 `@@myblock` 应出现行内提示块；
   - 在 ```` ```mywidget ```` 围栏内输入 `ca` 应出现 `card`；
   - 模板浏览器搜索 `mywidget` / `my-plugin` / `卡片` 应命中；
6. 如果候选里中文 label 不稳定：把 `label` 改成 ASCII（如 `card`），中文放 `detail`；
7. 导出全部备份，或把 JSON 分享给其他仓库 / 用户导入。

### 7.7 常见校验错误对照

| 错误提示 | 原因 / 解决 |
| --- | --- |
| `pack.id 只能包含小写字母、数字和短横线（例如 my-plugin）` | `id` 有大写 / 下划线 / 中文；改成小写短横线 |
| `pack.schema 必须是 "ob-code-assist-pack@1"` | 漏写或写错 schema |
| `pack.name` / `groups[0].name 不能为空` | 缺少 name |
| `groups[0].id 只能包含小写字母、数字、下划线和短横线` | 分组 id 非法 |
| `groups[0].id 重复` | 同包内两个分组 id 相同 |
| `groups[0].fence 是必填项（type=codeblock 时）` | codeblock 分组没写 fence |
| `groups[0].fence 只能包含字母、数字和 _+#.-` | fence 含空格或其他不允许字符（允许集合：字母、数字、`_`、`+`、`#`、`.`、`-`） |
| `groups[0].category 必须是以下之一：…` | category 不在 7 大类内 |
| `groups[0].type 只能是 "codeblock" 或 "markdown"` | type 写错 |
| `groups[0].items[0].label 不能为空` | item 缺少 label |
| `groups[0].items[0].body 不能为空` | item 缺少 body |
| `groups[0].items[0].body 超过 20000 字符` | body 太长 |
| `模板包最多 50 个分组` / `最多 200 个模板` | 超过上限 |
| `模板包 id 已存在：…` | 已经导入过同 id 的包，先停用 / 删除或改 id |
| `分组 id 与现有模板冲突：…` | 分组 id 与内置 / 其他包重复 |

---

## 8. 网页嵌入（替代网页剪藏）

### 8.1 支持的写入入口

- 命令：`插入网页嵌入（Obsidian 自带语法）`：弹窗输入网址（自动预填剪贴板第一个链接）→ 回车插入；
- 命令：`把剪贴板里的链接嵌入当前笔记`：不弹窗直接插入；
- Office Hub 面板「网页嵌入」区块：输入框回车 / 点击「嵌入」→ 会先把输入框内容写入剪贴板再调用 `embed-clipboard`；
- 文件右键 `.md`：把剪贴板链接嵌入这篇笔记；
- 文件右键 `.canvas`：新建网页嵌入笔记；
- 模板库 `obsidian` 组：`iframe`、`iframesize`、`youtube`、`tweet`、`bilibili`。

### 8.2 网址识别与语法生成

`buildWebEmbed(rawUrl)` 的规则：

1. **提取网址** `extractUrl`：
   - 从任意文本中取第一个 `https?://…`；
   - 无协议但形如域名（含 `.`）→ 自动补 `https://`；
   - 去掉粘贴在末尾的标点 `),.;!?，。；：、）】` 等；
   - 提取不到返回空 → Notice「剪贴板里没有可识别的网址」/ 弹窗提示。
2. **YouTube**：`youtube.com/watch?v=ID`、`youtu.be/ID`、`youtube.com/shorts/ID`、`/embed/ID`、`/live/ID` → `![](https://www.youtube.com/watch?v=视频ID)`；
3. **推文 / X**：`twitter.com` / `x.com` 且路径含 `/status/` → `![](原链接)`；
4. **B 站**：`bilibili.com/video/BV…` 或 `?bvid=BV…` → `<iframe src="https://player.bilibili.com/player.html?bvid=BV…&page=1" width="100%" height="480"></iframe>`；保留 `p` 页码参数；
5. **普通网页**：`<iframe src="网址"></iframe>`（对 URL 做 HTML 属性转义）。

### 8.3 自动新建笔记

没有打开的活动笔记时，`insertWebEmbed` 会：

- 取 `webEmbedDir`（默认 `网页嵌入`）和当前日期时间；
- 新建 `网页嵌入/网页嵌入-YYYY-MM-DD HHmmss.md`（具体命名以实际代码为准，按时间排序避免覆盖）；
- 写入嵌入语法并打开。

### 8.4 限制

- 目标网站若设置 `X-Frame-Options` / CSP `frame-ancestors`，iframe 会空白；这是站点策略，不是插件问题；
- 登录态页面 / 需要 Cookie 的站点通常无法嵌入；
- B 站网页版页面默认不允许 iframe，本插件已自动换成官方播放器；
- YouTube / 推文在不同 Obsidian 版本渲染行为可能不同；不生效时改为普通外链；
- 网页嵌入不抓取正文、不保存离线快照。

---

## 9. 代码块工具条与代码工具

### 9.1 悬浮工具条

- 阅读视图 / 实时预览的代码块右上角显示：
  - **复制**：复制纯代码正文；
  - **下载**：下载为代码文件（可在设置关闭 `允许下载代码块`）；
  - **展开 / 折叠**：代码块行数超过 `foldLines`（默认 30）折叠，显示「展开全部」；`0` 表示不折叠；
- 由 `codeblock.js` 的 `decorateAll` 渲染，失败只警告不阻塞笔记。

### 9.2 命令清单

| 命令名称 | ID | 作用 / 行为 |
| --- | --- | --- |
| 插入代码片段 | `insert-snippet` | 弹窗搜索片段库并插入当前光标 |
| 把选区 / 当前行包成代码块 | `wrap-selection` | 弹语言选择（`LangModal`，可从 38 个常用语言选或手动输入）→ 包成 ```` ```lang … ``` ```` |
| 复制当前代码块 | `copy-current-block` | 读 `readFencedCode(editor)`；不在围栏内提示「光标不在代码块内」 |
| 清洗当前代码块（零宽字符 / NBSP / 全角空格） | `clean-current-block` | 对当前围栏内每一行 `sanitizeCode(line,{fixPunctuation:true})`；清理零宽字符、NBSP、全角空格、中文标点；提示清洗行数 |
| 为当前代码块设置语言 | `set-block-lang` | 弹窗选语言 → 修改当前围栏首行语言标记 |
| 新建代码笔记（带代码块） | `new-code-note` | 把选中代码 / 当前代码块变成 `<codeNoteDir>/时间 标题.md`（包含 frontmatter、代码块与说明骨架） |
| AI 解释这段代码 | `ai-explain` | 需打开 AI 辅助；解释当前代码块或选中代码（>4000 字符截取前 4000），以引用块追加解读 |
| 把库里的某个文件插入为代码块 | `insert-code-from-file` | 弹窗选择仓库内文件 → 按扩展名映射语言（`extToLang`）→ 插入围栏代码块 |
| 代码补全（手动呼出） | `trigger-completion` | 打开 `ManualCompletionModal`，按光标区域给候选 |
| 插入网页嵌入（Obsidian 自带语法） | `embed-web` | 网址弹窗 → `insertWebEmbed` |
| 把剪贴板里的链接嵌入当前笔记 | `embed-clipboard` | 读剪贴板提取网址 → `insertWebEmbed` |
| 浏览模板库（共 830 个模板） | `browse-templates` | 打开 `TemplateBrowserModal`（计数动态） |
| 查看支持补全的语言 | `list-completion-langs` | Notice 显示当前覆盖的语言 / 领域与模板数 |

### 9.3 清洗会改什么

`sanitizeCode` 处理：

- 零宽字符（U+200B-U+200D、U+FEFF 等）；
- 不换行空格 NBSP（U+00A0）；
- 全角空格；
- 中文标点（全角逗号、分号、括号、引号等）→ 对应 ASCII 标点（`fixPunctuation:true` 时）。

适合修从网页 / PDF / 微信复制来的代码。

### 9.4 下载代码块

- 根据围栏语言映射扩展名（如 `python` → `.py`、`js` → `.js`、`bash` → `.sh` 等，具体映射见 `codeblock.js`）；
- 可在设置关闭下载按钮。

---

## 10. 片段库

### 10.1 默认片段（9 个）

| 名称 | 语言 | 说明 |
| --- | --- | --- |
| fetch 请求 JSON | js | 带错误处理的 fetch，返回 JSON |
| Python requests 带重试 | python | requests + 超时 + 三次重试（`Retry` + `HTTPAdapter`） |
| Git 撤销上次提交但保留改动 | bash | `git reset --soft HEAD~1`（本地未 push 时） |
| Git 找回误删分支 | bash | `git reflog` + `git branch recover-branch <hash>` |
| SQL 分页查询（深分页优化） | sql | 游标分页代替 OFFSET |
| TypeScript 接口 + 类型守卫 | ts | `ApiResult<T>` + `isApiResult` |
| Python 虚拟环境创建 | bash | venv + 激活 + freeze |
| Docker Compose 单服务模板 | yaml | 带健康检查与持久化 |
| Obsidian 查询当日笔记（dataview） | dataview | 列出本周新建笔记的 DQL |

### 10.2 使用与自定义

- 触发：
  - 在代码块 / 正文里输入 `;;触发词`（`SnippetSuggest` 弹出片段候选）；
  - 命令「插入代码片段」→ 弹窗搜索片段名；
- 设置 → Code Assist → 代码片段：显示 名称 / 语言 / 说明 / 行数，可删除；底部「添加片段」新建；
- 每个片段字段：名称、语言（如 `js` / `python` / `bash`）、说明、代码正文；
- 插入逻辑 `buildSnippetBlock(s, editor, cur)`：在代码块内插入片段正文；在正文中自动包上对应语言围栏（不会把已有围栏嵌套）。

---

## 11. AI 解释代码

### 11.1 配置

设置 → Code Assist → **AI 辅助（可选）**：

- 启用 AI 解释：默认关；
- 接口类型：`Ollama` / `OpenAI 兼容`；
- 接口地址：
  - Ollama：如 `http://10.204.0.169:11434`（默认值）；
  - OpenAI 兼容：如 `https://api.openai.com/v1` 或你的中转地址；
- 模型名：默认 `qwen2.5:7b`；
- API Key：OpenAI 兼容接口使用。

### 11.2 使用

1. 光标放进代码块或选中一段代码；
2. 命令面板执行「Code Assist：AI 解释这段代码」；
3. 插件发送 prompt：解释代码作用、列 3-5 条关键点、指出潜在问题或风险；
4. 回答转成 Markdown 引用块（每行加 `> `）追加在代码块之后：

```markdown
> **AI 解读**
> 一句话说明...
> - 关键点 1
> - 关键点 2
```

### 11.3 隐私与限制

- 只在你手动执行命令时调用，不会自动发送；
- 只发送当前代码块或选中代码，超过 4000 字符只截取前 4000；
- 需要接口支持跨域 / 本地网络访问（Obsidian `requestUrl` 请求）；
- 失败时 Notice 提示 `AI 调用失败：...`，不会损坏笔记。

---

## 12. 设置项完整说明

> 路径：设置 → 第三方插件 → Code Assist（设置图标）→ Code Assist 设置页

### 12.1 代码块悬浮工具条

| 设置 | 默认 | 说明 |
| --- | --- | --- |
| 代码块悬浮工具条 | 开 | 阅读视图 / 实时预览的代码块右上角显示「复制 / 下载 / 展开」 |
| 允许下载代码块 | 开 | 是否显示下载按钮 |
| 超过多少行折叠 | 30 | 0 表示不折叠 |
| 默认代码语言 | `js` | 包裹选区 / 代码笔记等默认语言 |
| 代码笔记目录 | `代码` | 新建代码笔记存放目录 |

### 12.2 代码补全

| 设置 | 默认 | 说明 |
| --- | --- | --- |
| 在代码块内自动补全 | 开 | 在 ```` ``` ```` 围栏里打字时弹候选 |
| 在正文里补全 Obsidian / 插件语法 | 开 | `> [!` / `<%` / `@@` / 手动补全 |
| 在 .md 正文输入 / 呼出代码块 | 开 | `/` 斜杠代码块列表 |
| 在数学公式块里也补全 | 开 | `$$ … $$`、`\[ … \]`、`\begin{align}` |
| 触发所需最少字符 | 2 | 代码块内候选最少前缀长度 |
| 候选上限 | 30 | 单次最多候选数 |
| 补全来源：模板库 | 开 | 动态显示 `N 个语言 / 领域，共 M 个模板` |
| 补全来源：片段库 | 开 | `;;` 片段匹配 |
| 补全来源：本文档已出现的词 | 开 | 当前笔记标识符按频率 |
| 快捷键建议：设置 → 快捷键 → 搜「代码补全（手动呼出）」绑到 Ctrl+Space | 提示 | 光标不在代码块里也能用 |

### 12.3 模板库

- 显示 `模板库（830 个模板）`（导入包后动态更新）；
- 说明「分七大组……中文英文都能搜」；
- 按钮「打开模板库」。

### 12.4 插件模板包

- 标题 `插件模板包（N）`；
- 列表每个包显示名称、`id · v版本 · X 个分组 · Y 个模板`、启用开关、删除按钮；
- 按钮「导入模板包」「导出全部」；
- 提示：支持 `type=codeblock`（围栏代码块）和 `type=markdown`（行内 / 区块正文语法）两类分组。

### 12.5 代码片段（9）

- 列出每个片段：名称、`语言 · 说明 · 行数`、删除按钮；
- 底部「添加片段」。

### 12.6 其他

- 网页嵌入笔记目录：默认 `网页嵌入`（无活动笔记时新建）；
- AI 辅助（可选）：开关、接口类型、接口地址、模型名、API Key。

---

## 13. 命令与入口速查

### 13.1 自动触发入口

| 位置 | 输入 | 结果 |
| --- | --- | --- |
| `.md` 正文 | `/`、`/语言`、`/关键词` | 代码块选择器（空白围栏 + 模板） |
| `.md` 正文 | `@@` + 中英文 | Obsidian 原生 + 插件 + 模板包语法 |
| `.md` 正文行首 | `> [!` + 字母 | Callout 类型 |
| `.md` 正文 | `<%` + 字母 | Templater 表达式 |
| 代码围栏内 | ≥ 2 字符 | 该语言模板 + 片段 `;;` + 文档词 |
| 数学公式块 | 字母前缀 | LaTeX / 物理公式模板 |

### 13.2 命令面板

- `Code Assist：代码补全（手动呼出）`
- `Code Assist：浏览模板库（共 830 个模板）`
- `Code Assist：查看支持补全的语言`
- `Code Assist：插入代码片段`
- `Code Assist：把选区 / 当前行包成代码块`
- `Code Assist：复制当前代码块`
- `Code Assist：清洗当前代码块（零宽字符 / NBSP / 全角空格）`
- `Code Assist：为当前代码块设置语言`
- `Code Assist：新建代码笔记（带代码块）`
- `Code Assist：AI 解释这段代码`
- `Code Assist：把库里的某个文件插入为代码块`
- `Code Assist：插入网页嵌入（Obsidian 自带语法）`
- `Code Assist：把剪贴板里的链接嵌入当前笔记`

### 13.3 设置页 / 面板

- Office Hub 面板 → 代码助手 6 个按钮（补全、模板库、片段、清洗、代码笔记、复制）；
- Office Hub 面板 → 网页嵌入（输入框 + 弹窗 + 模板库）；
- 设置 → Code Assist → 模板包导入 / 导出 / 开关 / 删除。

---

## 14. 常见问题与排障

### 14.1 补全入口类

| 现象 | 排查 |
| --- | --- |
| 输入 `/` 没反应 | ① 确认当前文件是 `.md`；② 光标在行首或空格后；③ 不在围栏 / 公式块内；④ 设置「在 .md 正文输入 / 呼出代码块」开着；⑤ 重载 Obsidian 确保 1.6.0 生效 |
| 输入 `@@` 没反应 | 确认「在正文里补全 Obsidian / 插件语法」开着；光标不在代码围栏内；手动命令「代码补全（手动呼出）」测试 |
| `> [!wa` 没候选 | 必须在行首（允许缩进），输入到 `> [!` 后还没输入 `]`；使用英文半角 `>` `[` `!` |
| `<% tp.da` 没候选 | 必须在正文，不在围栏内；输入 `<%` 后加空格再字母；确认 Templater 模板组存在（设置页模板库 830） |
| 代码块里不补全 | 确认围栏语言正确、输入 ≥2 字符、「在代码块内自动补全」开；Admonition 用 `ad-note` 等；A 检查模板/片段/文档词三个来源是否被关掉 |
| 代码块内只弹片段 / 围栏被套娃 | 1.6.0 已修复 `SnippetSuggest.inCode` 上下文丢失；确认加载的是 1.6.0 `main.js` 并整页重载 |
| 数学公式块不补全 | 光标在 `$$ … $$` / `\[ … \]` / `\begin{align}` 内；设置「在数学公式块里也补全」开着 |

### 14.2 模板包类

- 导入报错：对照 [7.7 常见校验错误](#77-常见校验错误对照)；
- 导入成功但 `/mywidget` 没有：确认设置页「插件模板包（1）」且开关打开；确认包里有 `type: codeblock` 且 `fence: mywidget`；注意 `/` 必须在正文行首或空格后；
- `@@myblock` 没有：确认 `type: markdown` 分组的 `aliases` / `id` 包含 `myblock` 所在分组别名；`label` 是模板标签，不一定会直接变成别名，建议同时给分组加 `aliases: ["myplugin", "mp"]`（示例包就是这样）；
- 模板浏览器搜 `mywidget` 搜不到：1.6.0 已支持搜索 `fence / groupId / aliases / packId / packName / detail`，重载后重试；
- 重载后包不见了：检查 `.obsidian/plugins/ob-code-assist/data.json` 是否有 `templatePacks` 数组且非空；确认仓库没被切换；
- 导出后导入另一个仓库：设置页「导出全部」得到 JSON，导入时可直接选文件或粘贴文本；示例导出文件带 `enabled: true`，校验忽略未知字段并按启用导入。

### 14.3 安装 / 版本类

- 设置页模板数不是 830：旧版或旧 `main.js` 还在内存；用命令面板「重新加载 Obsidian」整页重载；不要只在第三方插件列表点击单个插件开关；
- 面板仍显示旧版「快速新建」10 个卡片：说明 Office Hub 旧实例还在，重载 Obsidian（1.5.0 起已删除该 10 个卡片）；
- 设置页显示 `插件模板包（0）` 但之前导入过：可能切换到了另一个仓库（如 `学习-New`），两个仓库的 `.obsidian/plugins/ob-code-assist/data.json` 独立；在对应仓库重新导入或复制 `data.json`；
- 升级后测试先备份 `data.json` 与 `模板/`。

### 14.4 模板浏览器 / 搜索类

- 搜不到中文说明：确认 `detail` 写的是中文关键词；
- 只搜到部分模板：可能是分类/分组关键词不在 label 里；1.6.0 搜索字段包含 detail/group/category/aliases/fence/packId/packName；
- 插入代码块模板多了一层围栏：确认 1.6.0 在正文插入用 `noteBody`、围栏内只插 `body`；旧版可能重复包围栏。

### 14.5 网页嵌入类

- 页面空白：站点禁止 iframe（CSP / X-Frame-Options）或需登录；无法绕过；B 站自动用播放器；YouTube / 推文用 `![]()`；
- 剪贴板没有链接：先复制一个 `http(s)` 网址或纯域名（如 `example.com`）；
- 自动新建的笔记在哪里：默认 `网页嵌入/` 目录，设置可改；
- 不支持抓正文：这是 1.4.0 的刻意设计（删除网页剪藏插件），需要正文请自己复制或用其他工具。

---

## 15. 数据存储、备份与迁移

| 数据 | 位置 |
| --- | --- |
| 插件代码 | `<仓库>/.obsidian/plugins/ob-code-assist/{main.js,manifest.json,styles.css}` |
| 设置 / 片段 / 模板包 | `<仓库>/.obsidian/plugins/ob-code-assist/data.json` |
| 模板包导出文件 | 设置页「导出全部」保存的 `code-assist-pack-<id>.json` |
| 生成的代码笔记 | `<codeNoteDir>` 默认 `代码/` |
| 新建网页嵌入笔记 | `<webEmbedDir>` 默认 `网页嵌入/` |

备份建议：

- 升级前复制 `data.json`；或设置页导出全部模板包；
- 片段可手动记下或在 `data.json` 中查看 `snippets`；
- 迁移到新仓库：复制整个 `ob-code-assist` 插件目录（含 `data.json`）或重新安装后导入模板包 JSON。

---

## 16. 二次开发与测试

### 16.1 源码模块

| 文件 | 作用 |
| --- | --- |
| `src/main.js` | 插件入口、命令、设置页、`CodeCompletionSuggest` / `SnippetSuggest`、弹窗（`ImportPackModal` / `TemplateBrowserModal` / `ManualCompletionModal` / `LangModal` / `UrlModal` / `FilePickModal`） |
| `src/completion.js` | 模板匹配 `templateMatchesQuery`、`findNoteTrigger`、`findSlashTrigger`、`getSlashCandidates`、`getObsidianCandidates`、`getCandidates`、`planInsert`、`wordAtCursor`、`PACK_SCHEMA` / 校验 / 注册导出 |
| `src/templates.js` | 内置分组组装、`BUILTIN_FENCES`、`CATEGORY_ORDER`、`PACK_LIMITS`、`validateTemplatePack`、`registerTemplatePack`、`registerTemplatePacks`、`clearCustomGroups`、`refreshMeta`（`TEMPLATE_COUNT` / `SUPPORTED_LANGS` live binding） |
| `src/templates-obsidian.js` | Obsidian 原生 + 各插件语法（含 Dataview/Tasks/Admonition/Charts 代码块） |
| `src/templates-lang.js` / `templates-web.js` / `templates-domain.js` | 各领域模板 |
| `src/codeblock.js` | 围栏定位、清洗、工具条渲染、复制、语言扩展名映射 |
| `src/webembed.js` | `extractUrl` / `buildWebEmbed` / `embedKindLabel` |
| `src/snippets.js` | 默认 9 个片段 |
| `src/ai.js` | `callAI`（Ollama / OpenAI 兼容） |

### 16.2 构建与测试

```bash
cd obsidian-toolkit
npm test        # 36 / 36 通过（含 1.6.0 模板包、真实 EditorSuggest stripped context 回归）
npm run build   # esbuild 打包到 dist/plugins/ob-code-assist；同步 docs/examples/模板/README
```

### 16.3 新增内置模板

- Obsidian / 插件语法：`templates-obsidian.js` 对应数组加 `t(label, detail, body)`；
- 编程语言：`templates-lang.js`；
- Web / 数据 / 配置：`templates-web.js`；
- 理科 / 工程：`templates-domain.js`；
- 新分组或新围栏：`templates.js` 的 `TEMPLATE_GROUPS` / `BUILTIN_FENCES`，然后在 `completion.js` 的 `getSlashCandidates` 会自动按 `group.fence` 生成空代码块候选。

### 16.4 新增模板包 / 修改校验

- 模板包校验 / 注册：`templates.js`（`PACK_SCHEMA = "ob-code-assist-pack@1"`、`PACK_LIMITS = { maxGroups: 50, maxItems: 200, maxBodyLength: 20000 }`）；
- 修改后运行 `npm test`，测试文件 `tests/run-tests.mjs` 包含：
  - 1.6.0 内置插件代码块；
  - 示例模板包校验；
  - 模板包注册 + `/` / `@@` / 围栏补全 / 模板浏览器命中；
  - 导入、停用、启用、删除、重载持久化；
  - 真实 `EditorSuggest` context 只保留 `start/end/query` 的回归；
  - 片段在围栏内 `inCode` 被剥离后不再包围栏；
  - `templateMatchesQuery` 搜索围栏 / 别名 / 模板包 id / 中文说明。

---

## 17. 版本更新记录（Code Assist）

### 1.6.0（2026-12-23）

- 新增外部插件模板包 `ob-code-assist-pack@1`：导入 / 导出 / 启用停用 / 删除 / 持久化到 `data.json`；
- 支持 `codeblock` / `markdown` 两类分组、`aliases`、`${1:占位}` / `$0`、校验与冲突回滚；
- 修复真实 Obsidian `EditorSuggest` 上下文只保留 `start/end/query` 导致 `/`、`@@`、Callout、Templater 退回片段补全的 bug；
- 模板浏览器搜索支持标签、中文说明、分组别名、围栏名、模板包 id / 名称；
- 新增 5 个插件代码块分组：`dataview-code`(7)、`dataviewjs-code`(4)、`tasks-code`(5)、`admonition-code`(5)、`charts-code`(7)；
- 模板 802 → 830，分组 48 → 53，Obsidian 模板 176 → 204；
- 示例包 `examples/plugin-pack.example.json`（`my-plugin`：2 分组 / 3 模板）；
- 单测 31 → 36。

### 1.5.0（2026-12-22）

- 新增 `/` 斜杠呼出代码块：正文行首或空格后输入 `/` → 代码块候选列表 → 输入语言 / 关键词筛选 → 回车插入带围栏代码块；
- 新增设置项「在 .md 正文输入 / 呼出代码块」；
- 删除 Office Hub 面板 10 个「快速新建」卡片按钮。

### 1.4.0（2026-12-22）

- 新增 Obsidian 原生语法组（62 模板）；
- 新增 10 个 Obsidian 插件语法组：Dataview、DataviewJS、Templater、Tasks、Kanban、Admonition、Excalidraw、Meta Bind、Buttons、Charts、Canvas；
- 正文补全 `> [!` / `<%` / `@@`；手动补全正文可用；
- 删除网页剪藏插件，增加 Obsidian 内置网页嵌入命令；
- 模板库 7 大类（802 模板）。

### 1.3.0

- 新增模板库（650+ 模板）+ 模板浏览器、公式块补全、文档词补全、代码块语言切换、包裹选区、代码笔记。

### 1.2.1 / 1.0.0

- 代码块工具条（复制 / 下载 / 折叠）、`;;` 片段库、清洗代码、AI 解释。

---

*最后更新：2026-12-23 · 对应版本 1.6.0 · 完整项目说明见仓库根目录 [README](../README.md)*