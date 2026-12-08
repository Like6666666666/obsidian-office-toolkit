/**
 * 内置模板定义
 * ------------------------------------------------------------------
 * 每个模板 = 元数据（名称/落库目录/文件名规则）+ 默认正文。
 * 默认正文只在库里找不到同名模板文件时使用，所以用户随时可以在
 * 「模板/」目录里改成自己的版本，插件不会覆盖。
 */

export const TEMPLATES = [
	{
		id: "daily",
		name: "日记",
		folderKey: "daily",
		fileName: "{{date:YYYY-MM-DD}}",
		askTitle: false,
		aliases: ["daily", "日志", "日记"],
	},
	{
		id: "meeting",
		name: "会议纪要",
		folderKey: "meeting",
		fileName: "{{date:YYYY-MM-DD}} {{title}}",
		askTitle: true,
		aliases: ["meeting", "会议", "纪要"],
	},
	{
		id: "project",
		name: "项目笔记",
		folderKey: "project",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["project", "项目"],
	},
	{
		id: "reading",
		name: "读书笔记",
		folderKey: "reading",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["reading", "读书", "书"],
	},
	{
		id: "code",
		name: "代码笔记",
		folderKey: "code",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["code", "代码", "开发"],
	},
	{
		id: "study",
		name: "学习笔记",
		folderKey: "study",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["study", "学习", "知识卡"],
	},
	{
		id: "bug",
		name: "排障记录",
		folderKey: "bug",
		fileName: "{{date:YYYY-MM-DD}} {{title}}",
		askTitle: true,
		aliases: ["bug", "排障", "故障", "排查"],
	},
	{
		id: "weekly",
		name: "周报",
		folderKey: "weekly",
		fileName: "{{year}}-{{week}}",
		askTitle: false,
		aliases: ["weekly", "周报", "复盘"],
	},
	{
		id: "idea",
		name: "灵感速记",
		folderKey: "idea",
		fileName: "{{date:YYYY-MM-DD-HHmm}} {{title}}",
		askTitle: true,
		aliases: ["idea", "灵感", "想法"],
	},
	{
		id: "clip",
		name: "网页剪藏",
		folderKey: "clip",
		fileName: "{{title}}",
		askTitle: false,
		aliases: ["clip", "剪藏", "网页"],
	},
];

/** 模板文件在库里的文件名（不带 .md） */
export const TEMPLATE_FILES = {
	daily: "日记",
	meeting: "会议纪要",
	project: "项目笔记",
	reading: "读书笔记",
	code: "代码笔记",
	study: "学习笔记",
	bug: "排障记录",
	weekly: "周报",
	idea: "灵感速记",
	clip: "网页剪藏",
};

const FM = (lines) => `---\n${lines.join("\n")}\n---\n`;

export const BUILTIN_TEMPLATES = {
	daily: `${FM([
		"type: 日记",
		"date: {{date}}",
		"week: {{week}}",
		"tags:",
		"  - 日记",
	])}
# {{date}} · {{week}}

## 今天最重要的三件事
- [ ] 
- [ ] 
- [ ] 

## 时间记录
| 时段 | 做了什么 | 产出 |
| --- | --- | --- |
| 上午 |  |  |
| 下午 |  |  |
| 晚上 |  |  |

## 过程记录


## 卡住的地方


## 今日复盘
- 做对了什么：
- 可以更好：
- 明天第一件事：

`,
	meeting: `${FM([
		"type: 会议纪要",
		"date: {{date}}",
		"tags:",
		"  - 会议",
	])}
# {{title}}

- **时间**：{{date}} {{time}}
- **参会人**：
- **主持人**：
- **会议目标**：用一句话说清这次会要定什么

## 议题与结论
| 议题 | 讨论要点 | 结论 / 决议 |
| --- | --- | --- |
|  |  |  |

## 待办
- [ ] 事项 —— 负责人 —— 截止 {{date}}

## 未决问题


## 相关链接


`,
	project: `${FM([
		"type: 项目",
		"status: 进行中",
		"start: {{date}}",
		"tags:",
		"  - 项目",
	])}
# {{title}}

## 一句话描述
这个项目要解决谁的什么问题：

## 目标与验收标准
- 目标：
- 验收：做到什么程度算完成

## 范围
- 做：
- 不做：

## 里程碑
| 阶段 | 交付物 | 时间 | 状态 |
| --- | --- | --- | --- |
|  |  |  | 未开始 |

## 关键决策
> 日期 · 决策 · 原因

## 风险
| 风险 | 影响 | 应对 |
| --- | --- | --- |
|  |  |  |

## 进展日志
- {{date}} 

`,
	reading: `${FM([
		"type: 读书笔记",
		"author: ",
		"started: {{date}}",
		"finished: ",
		"rating: ",
		"tags:",
		"  - 读书",
	])}
# 《{{title}}》

- **作者**：
- **读完时间**：
- **一句话总结**：

## 我为什么读这本


## 核心观点（三条以内）
1. 
2. 
3. 

## 摘录
> 原文 —— 位置

我的批注：

## 我的理解
用自己的话重述，不抄原文：

## 能落地的一件事
- [ ] 

## 相关笔记


`,
	code: `${FM([
		"type: 代码笔记",
		"language: ",
		"date: {{date}}",
		"tags:",
		"  - 代码",
	])}
# {{title}}

## 场景 / 要解决的问题


## 环境与依赖
- 运行环境：
- 依赖：

## 关键代码
\`\`\`
\`\`\`

## 运行 / 调试命令
\`\`\`bash
\`\`\`

## 踩过的坑
| 现象 | 原因 | 解决 |
| --- | --- | --- |
|  |  |  |

## 可以复用的片段


## 参考


`,
	study: `${FM([
		"type: 学习笔记",
		"topic: ",
		"date: {{date}}",
		"status: 待复习",
		"tags:",
		"  - 学习",
	])}
# {{title}}

## 它是什么
一句话定义：

## 为什么需要它
不用它会怎样：

## 怎么用
1. 
2. 

## 例子
\`\`\`
\`\`\`

## 易混点 / 边界
- 和 xxx 的区别：
- 什么时候不适用：

## 我的疑问


## 复习
- [ ] 当天
- [ ] 3 天后
- [ ] 7 天后

`,
	bug: `${FM([
		"type: 排障记录",
		"date: {{date}}",
		"severity: ",
		"status: 已修复",
		"tags:",
		"  - 排障",
	])}
# {{title}}

## 现象
- 报错原文：
- 影响范围：
- 首次出现时间：

## 环境
- 系统 / 版本：
- 相关配置：

## 复现步骤
1. 
2. 

## 排查路径
| 假设 | 验证方法 | 结果 |
| --- | --- | --- |
|  |  |  |

## 根因


## 修复
\`\`\`
\`\`\`

## 验证


## 如何避免再次发生
- [ ] 加监控 / 加校验 / 写文档

`,
	weekly: `${FM([
		"type: 周报",
		"week: {{week}}",
		"date: {{date}}",
		"tags:",
		"  - 周报",
	])}
# {{year}} 年第 {{week}} 周

## 本周完成（有产出的）
- 

## 进行中
- 进度：

## 阻塞 / 需要支持
- 问题： —— 需要谁：

## 下周计划（不超过三件）
1. 
2. 
3. 

## 数据与复盘
- 关键指标：
- 时间花在哪：
- 下周要改的一件事：

`,
	idea: `${FM([
		"type: 灵感",
		"date: {{date}}",
		"status: 待评估",
		"tags:",
		"  - 灵感",
	])}
# {{title}}

## 一句话
 

## 为什么现在值得做


## 最小验证
花最少的力气验证它成立：
- [ ] 

## 可能的问题


## 相关


`,
	clip: `${FM([
		"type: 剪藏",
		"title: '{{title}}'",
		"source: '{{source}}'",
		"author: '{{author}}'",
		"published: '{{published}}'",
		"url: '{{url}}'",
		"clipped: {{datetime}}",
		"tags:",
		"  - 剪藏",
		"{{tags}}",
	])}
# {{title}}

> 来源：[{{source}}]({{url}}) · {{author}} · {{published}}

{{summary}}

## 正文

{{content}}

## 我的批注


`,
};
