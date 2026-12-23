# Obsidian 办公工具箱 · 1.6.0

<p align="center">
  <strong>三个插件 + 一套模板，把「记笔记、写代码、贴网页、管项目」收进一个工作台。</strong>
</p>

<p align="center">
  <a href="https://github.com/Like6666666666/obsidian-office-toolkit">GitHub 仓库</a>
  ·
  <a href="docs/办公工具箱使用教程.md">完整使用教程</a>
  ·
  <a href="docs/Code%20Assist%201.6.0%20使用说明.md">Code Assist 详细手册</a>
  ·
  <a href="#更新记录">更新记录</a>
</p>

---

## 这个项目解决什么问题？

用 Obsidian 写东西时，经常会遇到这些重复劳动：

- 每天建日记、周报、会议纪要、项目笔记，格式每次都要重新想一遍；
- 写代码 / 写公式 / 写 Dataview、Templater、Tasks 语法时记不住怎么写；
- Obsidian 原生语法很多，`[[双链]]`、`![[嵌入]]`、Callout、属性、iframe 每次都要搜索；
- 新装一个 Obsidian 插件，又有新的代码块语法需要记，补全库不能扩展；
- 想往笔记里放网页 / 视频，不想装一堆网页剪藏插件，也不想下载一堆附件；
- 画布内容散落，想整理成一篇能搜索的大纲笔记。

**Obsidian 办公工具箱** 由三个相互配合的插件组成，全部本地运行、不依赖云端服务，插件本体使用纯 JavaScript / CommonJS，无需编译即可在 Obsidian 中加载。

| 插件 ID | 插件名称 | 版本 | 一句话作用 |
| --- | --- | --- | --- |
| `ob-office-hub` | Office Hub | 1.5.0 | 右侧「办公工具箱」面板 + `.md` / `.canvas` / 编辑器右键入口 |
| `ob-fixed-templates` | Fixed Templates | 1.3.0 | 19 个固定格式笔记模板，一个命令 / 一个按钮新建，格式永远一致 |
| `ob-code-assist` | Code Assist | 1.6.0 | 代码 + Obsidian 语法 + 插件语法补全，830 个模板，支持 `/` 代码块、`;;` 片段、模板包、网页嵌入 |

> **版本说明**：1.4.0 起已删除 `ob-web-clipper` 网页剪藏插件。网页内容改用 Obsidian 原生嵌入语法（`<iframe>`、`![](YouTube)`、`![](推文)`），不抓正文、不下载图片、不保存剪藏附件。

---

## 目录

- [核心特性](#核心特性)
- [环境要求](#环境要求)
- [安装](#安装)
- [三分钟快速上手](#三分钟快速上手)
- [插件一：Office Hub 办公工具箱面板](#插件一office-hub-办公工具箱面板)
- [插件二：Fixed Templates 固定模板（19 个）](#插件二fixed-templates-固定模板19-个)
- [插件三：Code Assist 代码与语法补全](#插件三code-assist-代码与语法补全)
- [网页嵌入：Obsidian 原生语法](#网页嵌入obsidian-原生语法)
- [工作流示例](#工作流示例)
- [常见问题](#常见问题)
- [更新与备份](#更新与备份)
- [二次开发](#二次开发)
- [项目结构](#项目结构)
- [更新记录](#更新记录)
- [License](#license)

---

## 核心特性

### 1. 一个侧边栏面板搞定常用动作

点左侧功能区 💼 图标，或命令面板搜索「办公工具箱：打开面板」。面板只有三个区块：

1. **网页嵌入**：粘贴网址 → 按 Obsidian 原生语法插入嵌入；
2. **代码助手**：补全 Obsidian / 插件语法、浏览模板库、插入片段、清洗代码块、生成代码笔记、复制代码块；
3. **画布与模板**：画布转大纲笔记、初始化模板库、选择模板新建、插入模板到当前笔记。

顶部搜索框按标题 / 说明 / 关键词实时过滤，例如输入 `嵌入`、`片段`、`模板`、`画布`。

### 2. 19 个固定模板，一个命令直接建好

日记、会议纪要、项目笔记、读书笔记、代码笔记、学习笔记、排障记录、周报、灵感速记、月度总结、项目复盘、需求评审、面试记录、内容选题、季度目标、任务清单、接口记录、发布检查清单、旅行计划。

每个模板都有命令，例如「固定模板：新建日记」「固定模板：新建会议纪要」；模板内容放在仓库 `模板/` 目录时优先使用你修改后的版本。

### 3. Code Assist：830 个模板，7 大类，53 个分组

- **Obsidian 原生语法**：双链、嵌入、块 ID、Callout、属性 frontmatter、注释、脚注、核心模板变量、网页嵌入等 62 个模板；
- **Obsidian 插件语法**：Dataview、DataviewJS、Templater、Tasks、Kanban、Admonition、Excalidraw、Meta Bind、Buttons、Charts、Canvas JSON 等 15 个分组、142 个模板；
- **编程语言**：JS / TS / Python / Shell / PowerShell / Go / Rust / Java / C# / C / C++ / Kotlin / Swift / PHP / Ruby / Lua / R / Julia / Dart 等 19 个分组、345 个模板；
- **Web / 可视化**：HTML / CSS / Mermaid，57 个模板；
- **数据 / 数据库**：SQL / MongoDB / Redis，54 个模板；
- **理科 / 工程**：LaTeX 公式 / 物理公式 / MATLAB / SPICE / Verilog / VHDL，139 个模板；
- **配置 / 工具**：YAML / JSON / TOML / Docker / Make / Git，31 个模板。

### 4. 四种自然触发方式

| 场景 | 输入 | 效果 |
| --- | --- | --- |
| 笔记正文要插代码块 | `/`、`/python`、`/dataview`、`/排序` | 弹出空白围栏 + 该语言 / 插件模板，回车插入 |
| 搜 Obsidian / 插件语法 | `@@`、`@@嵌入`、`@@dataview`、`@@myblock` | 中英文搜索原生语法 + 全部插件语法 |
| 补 Callout 类型 | 行首 `> [!wa` | `warning`、`tip`、`note` 等候选 |
| 补 Templater | `<% tp.da` | `tp.date.now`、`tp.file.title` 等候选 |
| 代码围栏内写代码 | ```` ```js ````、```` ```dataview ```` 内打字 | 按围栏语言弹出模板 / 片段 / 文档内标识符 |
| 数学公式块 | `$$ … $$`、`\[ … \]`、`\begin{align}` | 输入 `f`、`ma` 等弹出 LaTeX 模板 |
| 手动呼出 | `Ctrl/Cmd + Space` 或命令「代码补全（手动呼出）」 | 光标所在区域对应候选列表 |

### 5. 外部插件模板包：不重新打包也能接入新插件

从 1.6.0 开始，安装了新的 Obsidian 插件，只需要写一个 `ob-code-assist-pack@1` 格式的 JSON 模板包，在设置页导入即可让新插件的语法 / 代码块在 `/`、`@@`、代码围栏内补全、模板浏览器全部生效。

- 支持 `type: "codeblock"`（围栏代码块）和 `type: "markdown"`（行内 / 区块语法）两类分组；
- 支持启用 / 停用 / 删除 / 导出全部；
- 导入包保存在插件 `data.json` 的 `settings.templatePacks` 中，重载 Obsidian 后仍然保留；
- 合法校验、重复 id 保护、分组冲突回滚、纯文本不执行脚本。

详细字段和写法见 [Code Assist 1.6.0 使用说明](docs/Code%20Assist%201.6.0%20使用说明.md#7-插件模板包模板包完整指南)。

### 6. 不再网页剪藏，改用 Obsidian 自带嵌入

- 普通网页：`<iframe src="https://example.com"></iframe>`
- YouTube：`![](https://www.youtube.com/watch?v=视频ID)`
- 推文 / X：`![](原链接)`
- B 站：自动换成 `https://player.bilibili.com/player.html?bvid=BV…&page=1` 的 iframe 播放器

不抓正文、不下载附件、页面更新即所见即所得。

---

## 环境要求

| 项目 | 要求 |
| --- | --- |
| Obsidian | **1.4.0 及以上**（三个插件 manifest 都声明 `minAppVersion: 1.4.0`） |
| 平台 | Windows / macOS / Linux 桌面版；三个插件 manifest 均为 `isDesktopOnly: false` |
| 构建环境（仅开发者） | Node.js 18+、npm；仓库使用 esbuild 打包 |
| 浏览器 / 网络 | 插件主体离线可用；AI 解释、网页嵌入需要网络和对应服务 |

> Obsidian 第三方插件需要先在「设置 → 第三方插件」中关闭「安全模式 / 受限模式」，才能启用本地插件。

---

## 安装

### 方式一：手动复制（最稳）

1. 从仓库的 `dist/plugins/` 复制三个目录到你的仓库插件目录：

```text
<你的仓库>/.obsidian/plugins/
├── ob-office-hub/
│   ├── main.js
│   ├── manifest.json
│   └── styles.css
├── ob-fixed-templates/
│   ├── main.js
│   ├── manifest.json
│   └── styles.css
└── ob-code-assist/
    ├── main.js
    ├── manifest.json
    └── styles.css
```

2. 可选：把 `dist/模板/` 里的 19 个 Markdown 文件复制到 `<你的仓库>/模板/`。不复制也能用，插件内置了默认模板正文。
3. 打开 Obsidian → **设置 → 第三方插件** → 关闭安全模式 → 分别启用 **Office Hub**、**Fixed Templates**、**Code Assist**。
4. 重载 Obsidian 一次（命令面板：`重新加载 Obsidian`），确保三个插件全部加载最新版本。

### 方式二：使用安装脚本（推荐从 `dist/` 运行）

仓库根目录的 `install.sh` 是源码仓库里的脚本；构建后的 `dist/install.sh` 才是可直接安装的版本。脚本会：

- 备份旧插件目录为 `*.bak-时间戳`；
- 复制三个插件到 `<仓库>/.obsidian/plugins/`；
- 把 19 个默认模板写入 `<仓库>/模板/`（已存在则跳过，不覆盖你修改过的模板）；
- 不直接修改 `community-plugins.json`，安装后仍需在 Obsidian 设置中启用三个插件。

macOS / Linux：

```bash
cd dist
bash install.sh "/Users/你的用户名/你的仓库路径"
```

Windows 可在 WSL / Git Bash 中运行同一脚本；或直接手动复制 `dist/plugins` 和 `dist/模板`。

### 方式三：从源码构建后安装

```bash
git clone https://github.com/Like6666666666/obsidian-office-toolkit.git
cd obsidian-office-toolkit
npm install
npm run build     # 生成 dist/ 三个插件、模板、文档
bash dist/install.sh "/Users/你的用户名/你的仓库路径"
```

### 验证安装成功

1. 左侧 ribbon 出现 💼 图标，右侧打开「办公工具箱」面板；
2. 面板底部显示 `● 固定模板 ● 代码辅助`；
3. 设置 → 第三方插件中三个插件均显示已启用；
4. 设置 → Code Assist 显示 `模板库（830 个模板）`、`53 个语言 / 领域，共 830 个模板`、`插件模板包` 分区；
5. 新建一个 `.md` 笔记，行首输入 `/`，应弹出代码块候选列表。

---

## 三分钟快速上手

### 第 1 分钟：新建一篇标准笔记

- 点左侧 💼 → 面板「画布与模板」→「选择模板新建」→ 搜索「会议」→ 输入标题 → 回车；
- 或在命令面板搜 `固定模板：新建会议纪要`；
- 或点命令面板 `固定模板：新建日记` 直接生成今天的日记。

### 第 2 分钟：在笔记里用 `/` 插代码块

在任意 `.md` 笔记正文行首或空格后输入：

```text
/dataview
```

候选里会出现「空代码块 · dataview」「空代码块 · dataviewjs」以及该插件的模板；回车插入：

````markdown
```dataview
```
````

光标自动停在围栏中间，继续输入即可。

### 第 3 分钟：嵌入一个网页 / 视频

- 点 💼 面板「网页嵌入」→ 粘贴网址到输入框 → 回车；或
- 命令面板执行「Code Assist：插入网页嵌入（Obsidian 自带语法）」；
- 笔记中会出现 `<iframe ...>` 或 `![](YouTube链接)`；阅读视图即可看到页面 / 播放器。

---

## 插件一：Office Hub 办公工具箱面板

### 1. 打开方式

- 左侧 ribbon 点击 💼 图标；
- 命令面板（`Ctrl/Cmd + P`）搜「办公工具箱：打开面板」；
- 文件管理器右键 `.md` / `.canvas` 文件 →「办公工具箱：打开面板」；
- 编辑器内右键 →「办公工具箱：打开面板」。

### 2. 面板结构

#### ① 网页嵌入

- 输入框：粘贴网址后回车，等同「把剪贴板链接嵌入当前笔记」；
- 「嵌入」按钮：与回车一致；
- 「弹窗输入网址」：打开网址弹窗，可确认 / 修改后插入；
- 「浏览嵌入语法模板」：打开模板浏览器（可搜索 `iframe`、`youtube`、`bilibili`、`tweet`）。

没有打开的笔记时会自动新建 `网页嵌入/网页嵌入-日期-时间.md`（目录可在 Code Assist 设置中修改）。

#### ② 代码助手

6 个按钮直接调用 Code Assist 命令：

| 按钮 | 实际命令 | 说明 |
| --- | --- | --- |
| 补全 Obsidian / 插件语法 | `ob-code-assist:trigger-completion` | 打开手动补全弹窗（等同 `Ctrl/Cmd + Space`） |
| 浏览模板库 | `ob-code-assist:browse-templates` | 打开 830+ 模板浏览器 |
| 插入代码片段 | `ob-code-assist:insert-snippet` | 搜索并插入片段库内容 |
| 清洗当前代码块 | `ob-code-assist:clean-current-block` | 清理零宽字符、NBSP、中文标点、全角空格 |
| 生成代码笔记 | `ob-code-assist:new-code-note` | 把选中代码 / 当前代码块变成一篇代码笔记 |
| 复制当前代码块 | `ob-code-assist:copy-current-block` | 光标在围栏内即可复制正文 |

#### ③ 画布与模板

| 按钮 | 说明 |
| --- | --- |
| 画布 → 大纲笔记 | 读取当前 `.canvas`，生成同级目录下的 `<画布名> 大纲.md`。节点按 `y` 坐标从上到下、再按 `x` 从左到右排序；文本节点取前 6 行，文件节点变成 `[[双链]]`，链接节点保留 URL，分组节点标注「分组」；同时输出所有连线关系 |
| 初始化 / 补齐模板库 | 在仓库 `模板/` 目录补齐缺少的内置模板文件（不覆盖已有文件） |
| 选择模板新建 | 打开可搜索的模板选择器新建笔记 |
| 插入模板到当前笔记 | 选择模板后，把渲染后的模板正文插入当前光标处 |

### 3. 右键菜单

#### `.md` 文件右键（文件列表 / 标题右键）

- 办公工具箱：打开面板
- 办公工具箱：新建日记
- 办公工具箱：插入模板到这篇笔记
- 办公工具箱：把剪贴板链接嵌入这篇笔记
- 办公工具箱：AI 解释这段代码

#### `.canvas` 文件右键

- 办公工具箱：把画布转成大纲笔记
- 办公工具箱：新建项目笔记
- 办公工具箱：新建网页嵌入笔记
- 办公工具箱：打开面板

#### 编辑器内右键

- 办公工具箱：打开面板
- 办公工具箱：清洗当前代码块

### 4. 面板搜索

顶部搜索框会按每个按钮的搜索关键词过滤分区，例如：

- `嵌入` / `iframe` / `youtube` / `bilibili` / `url` → 网页嵌入区
- `片段` / `代码` / `模板` / `补全` → 代码助手区
- `画布` / `canvas` / `大纲` / `初始化` → 画布与模板区

### 5. 画布转大纲笔记的输出

生成文件结构：

```markdown
---
type: 画布大纲
source: "[[原画布名.canvas]]"
created: YYYY-MM-DD
tags:
  - 画布大纲
---

# 原画布名 · 画布大纲

> 由 原画布名.canvas 生成于 YYYY-MM-DD，共 N 个节点、M 条连线。

## 节点（从上到下、从左到右）
1. 文本节点内容...
2. 📄 [[引用的笔记]]
3. 🔗 https://example.com
4. 📁 分组：某分组

## 连线
- 「节点 A」→「节点 B」（连线标签）
```

重名时自动追加日期，不覆盖已有大纲。

### 6. Office Hub 设置

Office Hub 设置页提供「当前版本 / 检查更新」：内置更新源，只替换三个插件的 `main.js` / `manifest.json` / `styles.css`，不会动你的 `data.json`、模板和笔记。

---

## 插件二：Fixed Templates 固定模板（19 个）

### 1. 模板清单

默认落盘目录可在设置里逐项修改；下表为默认值。

| 模板 | 默认目录 | 默认文件名规则 | 是否弹窗输入标题 | 适合场景 |
| --- | --- | --- | --- | --- |
| 日记 | `日记` | `YYYY-MM-DD` | 否 | 每日记录、复盘 |
| 会议纪要 | `会议` | `YYYY-MM-DD 标题` | 是 | 议题、结论、待办 |
| 项目笔记 | `项目` | `标题` | 是 | 目标、里程碑、风险 |
| 读书笔记 | `读书` | `标题` | 是 | 摘录、理解、行动 |
| 代码笔记 | `代码` | `标题` | 是 | 场景、代码、踩坑 |
| 学习笔记 | `学习` | `标题` | 是 | 概念、用法、复习 |
| 排障记录 | `排障` | `YYYY-MM-DD 标题` | 是 | 现象、根因、预防 |
| 周报 | `周报` | `YYYY-Www` | 否 | 本周完成、阻塞、下周 |
| 灵感速记 | `灵感` | `YYYY-MM-DD-HHmm 标题` | 是 | 一句话抓住想法 |
| 月度总结 | `月度` | `YYYY-MM 月度总结` | 否 | 月度回顾 |
| 项目复盘 | `复盘` | `YYYY-MM-DD 标题` | 是 | 做得好 / 不好 / 下次 |
| 需求评审 | `需求` | `标题` | 是 | 背景、范围、验收 |
| 面试记录 | `面试` | `YYYY-MM-DD 标题` | 是 | 问题、回答、复盘 |
| 内容选题 | `选题` | `标题` | 是 | 标题、大纲、素材 |
| 季度目标 | `目标` | `YYYY-Qn 目标` | 否 | OKR / 季度目标 |
| 任务清单 | `任务` | `YYYY-MM-DD 任务` | 否 | 今日待办 |
| 接口记录 | `接口` | `标题` | 是 | 请求、响应、联调 |
| 发布检查清单 | `发布` | `YYYY-MM-DD 标题 发布` | 是 | 上线前检查 |
| 旅行计划 | `旅行` | `YYYY-MM-DD 标题` | 是 | 行程、清单、预算 |

> 重名不会覆盖：会自动追加序号。目录不存在会自动创建。

### 2. 使用方式

- 命令面板：`固定模板：新建日记`、`固定模板：新建会议纪要` 等 19 条命令；
- 面板：画布与模板 →「选择模板新建」→ 输入关键词筛选；
- 右键 `.md` →「办公工具箱：插入模板到这篇笔记」或命令 `固定模板：在光标处插入模板正文`；
- 命令 `固定模板：初始化 / 补齐模板库`：把内置模板写到 `模板/` 目录。

### 3. 自定义模板

- 模板库默认目录：`模板`（设置可改）；
- 模板文件命名：`日记.md`、`会议纪要.md`、`项目笔记.md` 等 19 个同名文件；
- **优先级**：仓库 `模板/<模板名>.md` 存在时使用你的版本；不存在时使用插件内置正文；
- 支持模板变量：`{{title}}`、`{{date:YYYY-MM-DD}}`、`{{year}}`、`{{month}}`、`{{week}}`、`{{quarter}}` 等（在模板正文里可以使用）；
- 设置 → 固定模板可修改：模板库目录、日期格式、创建后自动打开、各模板默认文件夹。

### 4. 常用命令

| 命令 | 说明 |
| --- | --- |
| 固定模板：新建日记 / 周报 / 月度总结… | 每个模板一条 |
| 固定模板：新建笔记（选择模板） | 弹窗搜索模板 |
| 固定模板：在光标处插入模板正文 | 渲染后插入当前笔记 |
| 固定模板：初始化 / 补齐模板库 | 补全缺失模板文件 |
| 固定模板：打开模板库所在文件夹 | 提示 / 定位模板目录 |

---

## 插件三：Code Assist 代码与语法补全

### 1. 功能总览

| 功能 | 做什么 |
| --- | --- |
| 正文 `@@` | 搜 Obsidian 原生语法 + 插件语法 + 外部模板包语法 |
| 正文 `> [!` | 补 Callout 类型（`note` / `tip` / `warning` / `danger` 等） |
| 正文 `<%` | 补 Templater 表达式（`tp.date.now` / `tp.file.title` 等） |
| 正文 `/` | 呼出代码块列表（空白围栏 + 语言 / 插件模板） |
| 代码围栏内自动补全 | 按围栏语言补全（dataview / dataviewjs / tasks / ad-note / chart / js / python 等） |
| 公式块补全 | `$$…$$`、`\[…\]`、`\begin{align}` 里补 LaTeX 模板 |
| 手动补全 | `Ctrl/Cmd + Space` 或命令「代码补全（手动呼出）」 |
| 模板浏览器 | 830+ 模板，按 7 大类排序，中英文搜索，一键插入 |
| 片段库 | `;;` + 触发词，或命令「插入代码片段」 |
| 模板包 | JSON 导入新插件语法 / 代码块，动态生效、启用 / 停用 / 删除 / 导出 |
| 网页嵌入 | 用 Obsidian 原生语法把普通网页 / YouTube / 推文 / B 站嵌入笔记 |
| 代码块工具条 | 复制 / 下载 / 展开折叠 |
| 代码块工具 | 复制 / 清洗 / 改语言 / 包裹选区 / 生成代码笔记 / 从库文件插入 |
| AI 解释代码 | 本地 Ollama 或 OpenAI 兼容接口，一键插入解读 |

### 2. 补全范围（830 个模板 / 53 个分组 / 7 大类）

| 类别 | 分组数 | 模板数 | 包含分组（括号内为模板数） |
| --- | ---: | ---: | --- |
| Obsidian | 1 | 62 | `obsidian`（62）：双链、嵌入笔记 / 图片 / PDF / 音频 / 视频 / Canvas / Bases、块 ID、Callout、属性 frontmatter、注释、高亮、脚注、核心模板变量、内置网页嵌入（iframe / YouTube / 推文 / B 站）等 |
| Obsidian 插件 | 15 | 142 | `dataview`(22)、`dataview-code`(7)、`dataviewjs-code`(4)、`templater`(23)、`tasks`(15)、`tasks-code`(5)、`kanban`(7)、`admonition`(8)、`admonition-code`(5)、`excalidraw`(6)、`metabind`(14)、`buttons`(6)、`charts`(7)、`charts-code`(7)、`canvas`(6) |
| 编程语言 | 19 | 345 | `js`(54)、`ts`(68)、`python`(42)、`bash`(23)、`powershell`(8)、`go`(14)、`rust`(12)、`java`(15)、`csharp`(7)、`c`(27)、`cpp`(29)、`kotlin`(7)、`swift`(8)、`php`(5)、`ruby`(5)、`lua`(5)、`r`(7)、`julia`(5)、`dart`(4) |
| Web / 可视化 | 3 | 57 | `html`(23)、`css`(26)、`mermaid`(8) |
| 数据 / 数据库 | 3 | 54 | `sql`(38)、`mongo`(8)、`redis`(8) |
| 理科 / 工程 | 6 | 139 | `latex`(35)、`physics`(38)、`matlab`(17)、`spice`(31)、`verilog`(13)、`vhdl`(5) |
| 配置 / 工具 | 6 | 31 | `yaml`(5)、`json`(3)、`toml`(3)、`docker`(8)、`make`(4)、`git`(8) |
| **合计** | **53** | **830** | 另有外部模板包动态追加 |

### 3. 在笔记正文里触发

#### 3.1 `/`：呼出代码块列表

- 在 `.md` 正文的**行首或空白后**输入 `/`，弹出所有语言 / 领域的空代码块；
- 继续输入筛选：
  - `/python`、`/js`、`/ts`、`/sql`、`/dataview`、`/dataviewjs`、`/tasks`、`/admonition`、`/chart`、`/图表`、`/排序`；
  - 命中的语言第一项是「空代码块 · 语言」，后面是该语言模板；
  - 回车插入对应的 ```` ```lang … ``` ```` 围栏；光标停在围栏内 / 第一个占位符。
- 仅在 `.md` 文件、代码围栏 / 公式块之外触发；`https://…`、`src/main.js` 不会触发；第二个 `/` 开始自动关闭；
- 可在设置中关闭「在 .md 正文输入 / 呼出代码块」（默认开）。

示例：

````markdown
/dataview
````

回车插入：

````markdown
```dataview

```
````

#### 3.2 `@@`：Obsidian 原生 + 插件语法搜索

- 正文里输入 `@@`，继续输入中文 / 英文关键词：
  - `@@嵌入`、`@@双链`、`@@Callout`、`@@属性`
  - `@@dataview`、`@@templater`、`@@tasks`、`@@kanban`、`@@admonition`、`@@excalidraw`、`@@metabind`、`@@charts`
  - 导入模板包后也能搜：`@@myblock`、`@@mywidget`、`@@卡片`
- 命中代码块模板时自动带 ```` ```fence ```` 围栏插入；命中行内语法时插入完整 Markdown / 文本；
- 搜索范围包含：标签、说明、分组名、别名、围栏名、模板包 id / 名称。

#### 3.3 `> [!`：Callout 类型

- 行首（可缩进）输入 `> [!` 后再打字母，如 `> [!wa` → 候选 `warning`；
- 不输入字母直接输入 `> [!` 附近可列出 13 种 Callout 类型；
- 打完 `> [!xxx]` 后不再打扰标题输入。

#### 3.4 `<%`：Templater 表达式

- 输入 `<%` 后再打字母，如 `<% tp.da` → 候选 `tp.date.now`、`tp.date.today` 等；
- 适合在 Templater 笔记 / 模板里快速写脚本片段。

#### 3.5 手动呼出

- 快捷键 `Ctrl/Cmd + Space`（需在 Obsidian 快捷键设置里为「代码补全（手动呼出）」绑定）；
- 或命令面板搜「代码补全（手动呼出）」，会按光标位置判断：正文 → Obsidian 语法；围栏内 → 对应语言模板 / 片段 / 文档词。

### 4. 代码块 / 公式块内补全

- 围栏语言支持：
  - 插件：`dataview`、`dataviewjs`、`templater`、`tasks`、`chart`、`ad-note` / `ad-warning` / `ad-tip` 等 Admonition、`meta-bind`、`button`、`kanban`、`excalidraw`；
  - 编程语言：`js`、`ts`、`python`、`bash`、`sql`、`go`、`rust`、`java`、`c`、`cpp`、`lua`、`verilog`、`spice` 等；
  - 外部模板包的 `fence` / `aliases` 同样生效。
- 输入达到最少字符数（默认 2）后弹候选；候选分三类来源（可在设置开关）：
  1. 模板库（语言 / 插件模板）；
  2. 片段库 `;;`；
  3. 当前文档已出现的标识符。
- 数学公式块：`$$ … $$`、`\[ … \]`、`\begin{align}` 里输入 `f`、`ma`、`sum` 等会弹出 LaTeX 模板。

### 5. 模板浏览器

- 打开方式：命令面板「Code Assist：浏览模板库」、面板「浏览模板库」、设置页「打开模板库」；
- 特性：
  - 按 7 大类分组排序，中文 / 英文 / 别名 / 说明 / 围栏名 / 模板包 id 均可搜索；
  - 搜索 `dataview`、`嵌入`、`callout`、`python`、`麦克斯韦`、`mywidget` 等；
  - 在正文中插入代码块模板时自动加围栏；光标已经在同一围栏内时只插入模板正文（不重复套围栏）；
  - 导入外部模板包后条目立即出现，无需重载。

### 6. 网页嵌入（替代原网页剪藏）

#### 语法对照

| 输入网址类型 | 生成语法 |
| --- | --- |
| 普通网页 `https://example.com` | `<iframe src="https://example.com"></iframe>` |
| YouTube `watch?v=ID` / `shorts/ID` / `youtu.be/ID` | `![](https://www.youtube.com/watch?v=视频ID)` |
| 推文 / X `/status/…` | `![](原链接)` |
| B 站 `bilibili.com/video/BV…` | `<iframe src="https://player.bilibili.com/player.html?bvid=BV…&page=1" width="100%" height="480"></iframe>` |

#### 使用入口

- 命令：`Code Assist：插入网页嵌入（Obsidian 自带语法）`（自动读取剪贴板网址作为预填）；
- 命令：`Code Assist：把剪贴板里的链接嵌入当前笔记`（不弹窗）；
- 面板「网页嵌入」输入框 / 按钮；
- 右键 `.md`：把剪贴板链接嵌入这篇笔记；
- 右键 `.canvas`：新建网页嵌入笔记。

#### 行为细节

- 自动从任意文本中提取第一个 `http(s)` 链接；没有协议但像域名（如 `example.com`）会自动补 `https://`；会去掉末尾标点；
- 没有打开的笔记时自动新建：`<网页嵌入目录>/网页嵌入-日期-时间.md`（默认目录 `网页嵌入`）；
- 模板库 `obsidian` 组包含 `iframe`、`iframesize`、`youtube`、`tweet`、`bilibili` 模板。

### 7. 代码块工具与命令

| 命令 | 说明 |
| --- | --- |
| 把选区 / 当前行包成代码块 | 弹窗选语言，自动包 ```` ```lang … ``` ```` |
| 复制当前代码块 | 光标在围栏内，复制纯代码正文并提示行数 |
| 清洗当前代码块（零宽字符 / NBSP / 全角空格） | 清理零宽字符、NBSP、全角空格、中文标点等隐性问题 |
| 为当前代码块设置语言 | 修改当前围栏的语言标记 |
| 新建代码笔记（带代码块） | 把选中代码 / 当前代码块变成 `<代码笔记目录>/时间 标题.md`，包含 frontmatter 与代码块 |
| 把库里的某个文件插入为代码块 | 选择仓库文件，按扩展名映射语言后插入当前光标 |
| AI 解释这段代码 | 使用配置的模型解释当前代码块 / 选中代码，解读追加在代码块后 |
| 浏览模板库 | 打开 830+ 模板浏览器 |
| 查看支持补全的语言 | 通知显示当前语言 / 模板计数 |
| 插入代码片段 | 弹窗搜索片段库并插入 |
| 触发代码补全 | 手动呼出补全弹窗 |

#### 代码块悬浮工具条

- 阅读视图 / 实时预览的代码块右上角显示：**复制 / 下载 / 展开**；
- 下载可在设置关闭；超过 N 行折叠（默认 30，0 表示不折叠）；
- 代码块超过折叠阈值时显示「展开全部」。

### 8. 片段库

- 设置 → Code Assist → 代码片段（9 个默认片段）；
- 默认片段：fetch 请求 JSON、Python requests 带重试、Git 撤销上次提交但保留改动、Git 找回误删分支、SQL 深分页、TypeScript 接口 + 类型守卫、Python 虚拟环境创建、Docker Compose 单服务模板、Obsidian Dataview 查询当日笔记；
- 在任意代码块或正文输入 `;;` + 片段名触发；或命令「插入代码片段」弹窗搜索；
- 每个片段含：名称、语言、说明、代码正文；支持 `${1:占位}`、`$0` 光标占位（具体以片段正文为准）。

### 9. AI 解释代码

设置 → Code Assist → AI 辅助（可选）：

| 设置 | 说明 |
| --- | --- |
| 启用 AI 解释 | 打开后命令才会请求模型 |
| 接口类型 | `Ollama` 或 `OpenAI 兼容` |
| 接口地址 | 例：`http://10.204.0.169:11434` 或 `https://api.openai.com/v1` |
| 模型名 | 例：`qwen2.5:7b` |
| API Key | OpenAI 兼容接口使用；Ollama 可留空 |

执行「AI 解释这段代码」时只发送当前代码块或选中代码（超过 4000 字符截取前 4000），并把回答转换成引用块追加在代码块后。不会自动上传你的其他笔记。

### 10. 插件模板包（`ob-code-assist-pack@1`）

完整字段说明、校验规则、错误处理与示例见 [Code Assist 1.6.0 使用说明 → 插件模板包](docs/Code%20Assist%201.6.0%20使用说明.md#7-插件模板包模板包完整指南)。这里给出最短上手流程：

1. 复制 `examples/plugin-pack.example.json` 修改 `id` / `name` / `groups`；
2. 打开 **设置 → Code Assist → 插件模板包 → 导入模板包**；
3. 选择 `.json` 文件或粘贴 JSON 文本 → 点击「导入」；
4. 设置页模板数从 `830` 变为 `833`（示例包为 2 个分组、3 个模板），出现 `My Plugin 语法包`；
5. 在 `.md` 中输入 `/mywidget`、`@@myblock`、代码围栏 ```` ```mywidget ```` 内输入 `card` / `table`、打开模板浏览器搜索 `mywidget` 都能命中；
6. 可单独停用 / 启用 / 删除，或「导出全部」备份（下载 `code-assist-pack-my-plugin.json`）。

### 11. Code Assist 设置项速查

| 分组 | 设置项 | 默认值 | 说明 |
| --- | --- | --- | --- |
| 工具条 | 代码块悬浮工具条 | 开 | 阅读 / 实时预览代码块右上角按钮 |
| 工具条 | 允许下载代码块 | 开 | 是否显示下载按钮 |
| 工具条 | 超过多少行折叠 | 30 | 0 表示不折叠 |
| 工具条 | 默认代码语言 | `js` | 包裹选区 / 代码笔记默认语言 |
| 工具条 | 代码笔记目录 | `代码` | 生成代码笔记的落盘目录 |
| 补全 | 在代码块内自动补全 | 开 | 围栏内打字弹候选 |
| 补全 | 在正文里补全 Obsidian / 插件语法 | 开 | `> [!`、`<%`、`@@` 与手动补全 |
| 补全 | 在 `.md` 正文输入 `/` 呼出代码块 | 开 | 斜杠代码块选择器 |
| 补全 | 在数学公式块里也补全 | 开 | `$$`、`\[`、`align` |
| 补全 | 触发所需最少字符 | 2 | 降低打扰 |
| 补全 | 候选上限 | 30 | 单次最多显示候选 |
| 来源 | 补全来源：模板库 | 开 | 语言 / 插件模板 |
| 来源 | 补全来源：片段库 | 开 | `;;` 片段 |
| 来源 | 补全来源：本文档已出现的词 | 开 | 当前文档标识符 |
| 模板包 | 插件模板包 | 空 | 导入 / 导出 / 启用停用 / 删除 |
| 网页 | 网页嵌入笔记目录 | `网页嵌入` | 无活动笔记时新建位置 |
| AI | 启用 AI 解释 / 类型 / 地址 / 模型 / Key | 关 / Ollama / `http://10.204.0.169:11434` / `qwen2.5:7b` / 空 | 只手动触发 |
| 片段 | 代码片段 | 9 个内置 | 添加 / 删除 / 编辑 |

---

## 网页嵌入：Obsidian 原生语法

### 用法一：命令面板

1. `Ctrl/Cmd + P` → 输入「网页嵌入」→ 选择「Code Assist：插入网页嵌入（Obsidian 自带语法）」；
2. 弹窗会自动预填剪贴板里的网址；确认或修改后回车；
3. 语法直接插入当前笔记光标处；没有活动笔记时会新建 `网页嵌入/网页嵌入-日期-时间.md`。

### 用法二：面板

1. 点击左侧 💼 打开「办公工具箱」；
2. 在「网页嵌入」输入框粘贴网址，点击「嵌入」或回车；
3. 面板会把网址复制到剪贴板并调用 `ob-code-assist:embed-clipboard` 插入。

### 用法三：模板库

打开模板库，搜索 `iframe` / `youtube` / `bilibili` / `tweet`，直接插入模板再改 URL。

### 注意事项

- 部分网站设置了 `X-Frame-Options` / CSP，禁止被 iframe 嵌套，页面会空白，这是站点限制；
- 登录后的页面、需要 Cookie 的页面无法通过 iframe 正常显示；
- B 站页面本身禁止嵌套，插件自动改用 B 站官方播放器地址；
- YouTube / 推文用 `![](链接)` 交给 Obsidian 内置渲染；不同 Obsidian 版本支持度可能略有差异；
- 网页嵌入不保存网页快照；需要离线保存请使用浏览器打印 / 其他方式。

---

## 工作流示例

### 工作流 A：每天 30 秒写日记 / 周报

1. 打开命令面板 → `固定模板：新建日记`；
2. 自动创建 `日记/YYYY-MM-DD.md` 并打开；
3. 周一执行 `固定模板：新建周报`，自动生成 `周报/YYYY-Www.md`；
4. 月度执行 `固定模板：新建月度总结`，自动生成 `月度/YYYY-MM 月度总结.md`。

### 工作流 B：写一篇代码笔记

1. 在任意笔记中选中一段代码；
2. 命令面板执行 `Code Assist：新建代码笔记（带代码块）`；
3. 输入标题 → 自动生成到 `代码/时间 标题.md`，包含代码块与说明骨架；
4. 或在代码块上执行 `AI 解释这段代码`，把解读追加到代码块后。

### 工作流 C：在笔记里写 Dataview 查询

1. 正文行首输入 `/dataview`，回车得到空围栏；
2. 在 ```` ```dataview ```` 里输入 `table` / `list` / `task` 等会弹出模板候选；
3. 也可以正文输入 `@@dataview` 直接插入完整示例模板；
4. 模板库搜索 `dataview` 可查看全部 33 个相关模板（22 行内 + 7 代码块 + 4 DataviewJS 代码块）。

### 工作流 D：接入一个新 Obsidian 插件

1. 看新插件文档，整理它的代码块围栏语言（如 `mywidget`）和 Markdown 语法；
2. 按模板包 schema 写 JSON，放入 `examples/` 或直接粘贴到设置页；
3. 设置 → Code Assist → 插件模板包 → 导入模板包；
4. 测试 `/mywidget`、`@@`、围栏内补全、模板浏览器搜索；
5. 用「导出全部」收藏 JSON，在其他仓库导入即可迁移。

### 工作流 E：把 Canvas 整理成大纲笔记

1. 在右侧画布中拖入文本 / 文件 / 链接节点并连线；
2. 右键 `.canvas` 文件 →「办公工具箱：把画布转成大纲笔记」；
3. 同目录生成 `<画布名> 大纲.md`，包含节点（按从上到下、从左到右排序）和连线列表；
4. 大纲笔记是普通 Markdown，可以继续搜索、双链、Dataview 统计。

### 工作流 F：把网页 / 视频嵌进笔记

1. 复制一个 YouTube / B 站 / 普通网页链接；
2. 打开目标笔记，命令面板执行「把剪贴板里的链接嵌入当前笔记」；
3. 阅读视图查看嵌入结果；若站点禁止 iframe，会显示空白，此时改用链接 / 其他方式。

### 工作流 G：自定义固定模板

1. 命令面板执行 `固定模板：初始化 / 补齐模板库`；
2. 在仓库 `模板/` 目录打开 `会议纪要.md`；
3. 改成你团队的会议模板（保留 `{{title}}`、`{{date:YYYY-MM-DD}}` 等变量）；
4. 下次执行 `固定模板：新建会议纪要` 会自动使用你的版本，不会覆盖。

---

## 常见问题

### 安装与启用

**Q：安装后左侧没有 💼 图标？**
A：确认三个插件已启用；在命令面板执行「重新加载 Obsidian」一次；第三方插件安全模式需关闭。

**Q：只启用 Code Assist 可以吗？**
A：可以。三个插件相互独立；Office Hub 的按钮会检测 Code Assist / Fixed Templates 是否启用，未启用时给出提示。只用补全 / `/` / 模板包只装 `ob-code-assist` 即可。

**Q：从 1.5.0 升级到 1.6.0 需要卸载吗？**
A：覆盖 `main.js` / `manifest.json` / `styles.css` 后重载 Obsidian 即可；`data.json`（含模板包、片段、设置）会保留。更新前建议备份 `data.json`。

### Code Assist 补全

**Q：正文输入 `@@` 没反应？**
A：确认设置 → Code Assist →「在正文里补全 Obsidian / 插件语法」已打开，光标不在代码围栏 / 公式块里；如果仍不行，执行命令面板 `Code Assist：代码补全（手动呼出）` 验证。

**Q：输入 `/` 没弹代码块？**
A：确认「在 .md 正文输入 / 呼出代码块」已打开；必须在 `.md` 笔记正文行首或空格后输入；网址、路径里的 `/` 不会触发；确认当前文件不是 `.canvas` / `.txt`。

**Q：`/dataview` 只弹片段库？**
A：1.6.0 已修复 Obsidian 真实 `EditorSuggest` 上下文问题；如还只弹片段，先确认设置页显示 `模板库（830 个模板）`，然后重载 Obsidian，确保真正载入 1.6.0 的 `main.js`。

**Q：`> [!wa` 没补 `warning`？**
A：必须在行首（允许缩进）输入 `> [!` 且尚未输入 `]`；光标在引用块内也可以尝试手动补全。

**Q：代码块里输入 `dataview` 没补全？**
A：围栏语言需为 ```` ```dataview ```` / ```` ```dataviewjs ```` / ```` ```tasks ```` / ```` ```chart ```` / ```` ```ad-note ````；Admonition 的 `ad-*` 归一化到 `admonition` 组；输入至少 2 个字符才弹窗。

**Q：候选太多 / 太少？**
A：设置可改「候选上限」「触发所需最少字符」，并可独立关闭模板库 / 片段库 / 文档词来源。

**Q：想关闭 `/` 代码块？**
A：设置 → Code Assist → 关闭「在 .md 正文输入 / 呼出代码块」。

### 模板包

**Q：模板包导入失败提示？**
A：检查 `schema` 必须为 `ob-code-assist-pack@1`；`pack.id` 只能小写字母、数字、短横线；`group.id` 小写字母、数字、下划线、短横线；`codeblock` 类型必须填 `fence`；`category` 必须属于七大类之一；`groups` 非空、`items` 非空、body 非空且 ≤ 20000 字符。

**Q：模板包 id 或 group id 冲突？**
A：插件会拒绝导入并保留原模板；换一个 `pack.id` 或分组 id 即可。重复导入同一个包会提示 id 已存在。

**Q：模板包里能写 JS 吗？**
A：不能执行脚本。模板包只接受纯文本模板正文（可含代码块文本），导入不会 `eval` / 加载外部 JS。

**Q：重载后导入的模板包还在吗？**
A：在。导入后保存到 `data.json` 的 `settings.templatePacks`，重载自动重新注册；导出全部得到 JSON 可在其他仓库导入。

**Q：为什么模板包里的 label 建议用英文？**
A：真实 Obsidian 代码围栏内取词会受语言环境影响，`/mywidget` 和输入 `card` 等 ASCII 标签最稳；中文说明放在 `detail` 字段即可被 `/卡片` 搜到。

### 网页嵌入

**Q：网页嵌入空白？**
A：目标站点可能禁止 iframe 嵌入（X-Frame-Options / CSP），或需要登录；B 站会自动替换官方播放器。YouTube / 推文用 `![]()` 形式由 Obsidian 渲染。

**Q：嵌入后找不到笔记？**
A：没有活动笔记时会新建到 `网页嵌入/网页嵌入-日期-时间.md`，可在设置里修改「网页嵌入笔记目录」。

**Q：原来的网页剪藏去哪了？**
A：1.4.0 起彻底删除 `ob-web-clipper` 及网页剪藏模板；改用 Obsidian 原生嵌入语法，避免维护抓取 / 下载 / AI 剪藏链路。

### 固定模板

**Q：为什么新建日记没有弹窗问标题？**
A：日记、周报、月度总结、季度目标、任务清单默认不询问标题，直接用日期 / 周 / 月命名；其他模板会弹出标题输入框。

**Q：如何修改某模板默认目录？**
A：设置 → 固定模板 → 文件夹映射，逐项修改各模板目录。

**Q：模板文件被插件覆盖了吗？**
A：不会。仓库 `模板/<名称>.md` 存在时优先使用；「初始化 / 补齐模板库」也会跳过已存在文件。

---

## 更新与备份

### 配置与数据位置

- 插件本体：`<仓库>/.obsidian/plugins/ob-office-hub/`、`ob-fixed-templates/`、`ob-code-assist/`
- Code Assist 设置 / 片段 / 模板包：`<仓库>/.obsidian/plugins/ob-code-assist/data.json`
- 固定模板文件（可选可编辑）：`<仓库>/模板/`
- 生成的笔记：按各模板目录 / 代码笔记目录 / 网页嵌入目录落盘

### 升级建议

1. 备份 `.obsidian/plugins/ob-code-assist/data.json` 和 `模板/` 目录；
2. 覆盖三个插件的 `main.js` / `manifest.json` / `styles.css`；
3. 重载 Obsidian；打开设置确认版本号和模板计数；
4. 如果旧实例缓存，执行命令面板「重新加载 Obsidian（不保存当前编辑内容）」，重载前先保存当前正在编辑的笔记。

### 内置更新

Office Hub 设置页有「检查更新」，下载源写死在插件内；更新只替换 3 个插件的程序文件（`main.js` / `manifest.json` / `styles.css`），不动 `data.json`、模板和笔记。

---

## 二次开发

### 环境与命令

```bash
npm install          # 安装 esbuild / jsdom / js-yaml 等开发依赖
npm run build        # 打包三个插件到 dist/plugins 并同步 docs/examples/模板/README/install.sh
npm test             # 36 项单元测试
```

### 代码结构

```text
obsidian-toolkit/
├── plugins/
│   ├── office-hub/
│   │   ├── manifest.json
│   │   ├── styles.css
│   │   └── src/
│   │       ├── main.js          # 面板、右键菜单、画布转大纲
│   │       └── updater.js       # 更新设置页
│   ├── fixed-templates/
│   │   ├── manifest.json
│   │   └── src/
│   │       ├── main.js          # 19 条新建命令、设置、模板初始化
│   │       ├── templates.js     # 19 个模板元数据 + 内置正文
│   │       └── utils.js         # 日期 / 文件名 / 模板变量渲染
│   └── code-assist/
│       ├── manifest.json
│       ├── styles.css
│       └── src/
│           ├── main.js          # 插件入口、命令、设置页、EditorSuggest、弹窗
│           ├── completion.js    # 模板匹配、触发识别、斜杠 / 文档候选
│           ├── templates.js     # 分组总装、外部模板包校验 / 注册 / 清理
│           ├── templates-obsidian.js  # Obsidian 原生 + 12 个插件语法模板
│           ├── templates-lang.js      # 编程语言模板
│           ├── templates-web.js       # Web / 数据 / 配置模板
│           ├── templates-domain.js    # 理科 / 工程模板
│           ├── codeblock.js     # 围栏定位、清洗、工具条
│           ├── snippets.js      # 默认片段库
│           ├── webembed.js      # 网址 → Obsidian 嵌入语法
│           └── ai.js            # Ollama / OpenAI 兼容调用
├── examples/
│   └── plugin-pack.example.json # 可导入的示例模板包
├── templates/                   # 19 个固定模板 Markdown（可被用户覆盖）
├── docs/                        # 使用教程、Code Assist 手册、截图
├── tests/run-tests.mjs          # 36 项测试（含模板包、真实 EditorSuggest 回归）
├── build.mjs                    # esbuild 构建 + dist 同步
├── install.sh                   # dist 安装脚本
└── package.json
```

### 扩展 Code Assist 内置模板

- 新增 Obsidian / 插件语法：编辑 `plugins/code-assist/src/templates-obsidian.js` 对应数组，使用 `t(label, detail, body)` 追加；
- 新增编程语言：`templates-lang.js`；Web / 数据 / 配置：`templates-web.js`；理科 / 工程：`templates-domain.js`；
- 新增分组 / 围栏：`templates.js` 的 `TEMPLATE_GROUPS`、`BUILTIN_FENCES`；
- 模板包校验 / 注册：`templates.js` 的 `validateTemplatePack` / `registerTemplatePack` / `clearCustomGroups` / `registerTemplatePacks`；
- 正文触发 / 斜杠候选：`completion.js` 的 `findNoteTrigger` / `findSlashTrigger` / `getSlashCandidates` / `getObsidianCandidates`；
- 改完执行 `npm test && npm run build`。

### 扩展外部模板包（无需改代码）

按 `examples/plugin-pack.example.json` 格式写 JSON：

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
        }
      ]
    }
  ]
}
```

字段、限制、错误提示与完整示例见 `docs/Code Assist 1.6.0 使用说明.md`。

---

## 项目结构

- `plugins/`：三个插件的源码（ESM 模块，通过 esbuild 打成 CJS）
- `dist/`：可直接使用的构建产物（插件、模板、文档、示例、安装脚本）
- `docs/`：完整教程、Code Assist 手册、截图
- `examples/`：外部模板包示例
- `templates/`：19 个固定模板 Markdown 源文件
- `tests/`：单测与截图脚本（`tests/run-tests.mjs` 为 36 项测试）
- `build.mjs` / `package.json` / `install.sh`：构建与安装

---

## 更新记录

### 1.6.0（2026-12-23）

- 新增**外部插件模板包**（`ob-code-assist-pack@1`）：设置 → Code Assist → 插件模板包 → 导入 / 导出 JSON；支持 `codeblock`（围栏代码块）和 `markdown`（行内 / 区块语法）两类分组，校验后动态注册到 `/`、`@@`、代码围栏内补全、手动补全与模板浏览器，无需重新打包
- 模板包支持启用 / 停用 / 删除、持久化到 `data.json`、重复 id / 分组冲突 / 非法格式提示并自动回滚
- 修复真实 Obsidian 中 `EditorSuggest` 上下文只保留 `start/end/query` 导致 `/`、`@@`、Callout、Templater 落入普通片段补全的问题；片段在代码块内的 `inCode` 状态改存实例字段
- 模板浏览器搜索支持标签、中文说明、分组别名、围栏名、模板包 id / 名称
- 新增 5 个内置 Obsidian 插件代码块分组并接入 `/`：`dataview`、`dataviewjs`、`tasks`、`ad-note`（Admonition）、`chart`（Obsidian Charts）；模板总数 802 → 830，分组 48 → 53
- `@@` 搜到代码块分组模板时自动带围栏插入；模板浏览器在正文中插入代码块模板自动包围栏，光标在围栏内时只插正文
- 附带示例模板包 `examples/plugin-pack.example.json`；测试 31 → 36 项（含真实 EditorSuggest 上下文回归）

### 1.5.0（2026-12-22）

- 办公工具箱面板**删除「快速新建」10 个功能卡片按钮**，面板只保留「网页嵌入」「代码助手」「画布与模板」三个分区
- 新增 **`/` 斜杠呼出代码块**：在 `.md` 笔记正文行首或空格后输入 `/` 弹出代码块列表，继续输入语言或关键词（如 `/python`、`/排序`）筛选，回车插入带围栏的代码块并把光标停在占位符处；仅在 `.md` 文件、代码围栏 / 公式块之外触发
- 新增设置项「在 .md 正文输入 / 呼出代码块」（默认开）

### 1.4.0（2026-12-22）

- 新增 **Obsidian 原生语法** 模板组（双链 / 嵌入 / Callout / 属性 / 块 ID / 注释 / 模板变量 / 内置网页嵌入）
- 新增 **10 个 Obsidian 插件语法** 模板组：Dataview、Templater、Tasks、Kanban、Admonition、Excalidraw、Meta Bind、Buttons、Obsidian Charts、Canvas JSON
- 正文补全：`> [!` 补 Callout、`<%` 补 Templater、`@@` 搜 Obsidian 语法与插件语法；手动补全在正文里也能用
- 模板库按 7 大类重新整理（802 个模板），模板浏览器按分类排序、支持中文搜类别
- **删除 `ob-web-clipper` 网页剪藏插件与「网页剪藏」模板**；面板改为「网页嵌入」，提供 `embed-web` / `embed-clipboard` 命令，使用 Obsidian 内置 `iframe` / `![](YouTube)` / `![](推文)` 语法
- 固定模板 20 → 19 个；面板「代码助手」区新增「补全 Obsidian / 插件语法」「浏览模板库」

### 1.3.0

- 新增模板库（650+ 模板）+ 模板浏览器、公式块补全、文档词补全、代码块语言切换、包裹选区、代码笔记

### 1.2.1 / 1.0.0

- 代码块工具条（复制 / 下载 / 折叠）、`;;` 片段库、清洗代码、AI 解释、固定模板、办公面板

---

## License

MIT License，详见 [LICENSE](LICENSE)。