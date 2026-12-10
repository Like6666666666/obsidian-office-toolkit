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
	{
		id: "monthly",
		name: "月度总结",
		folderKey: "monthly",
		fileName: "{{year}}-{{month}} 月度总结",
		askTitle: false,
		aliases: ["monthly", "月度", "月报", "月总结"],
	},
	{
		id: "retro",
		name: "项目复盘",
		folderKey: "retro",
		fileName: "{{date:YYYY-MM-DD}} {{title}}",
		askTitle: true,
		aliases: ["retro", "复盘", "回顾", "总结"],
	},
	{
		id: "requirement",
		name: "需求评审",
		folderKey: "requirement",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["requirement", "需求", "评审", "prd"],
	},
	{
		id: "interview",
		name: "面试记录",
		folderKey: "interview",
		fileName: "{{date:YYYY-MM-DD}} {{title}}",
		askTitle: true,
		aliases: ["interview", "面试", "面经", "招聘"],
	},
	{
		id: "content",
		name: "内容选题",
		folderKey: "content",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["content", "选题", "脚本", "小红书", "公众号"],
	},
	{
		id: "okr",
		name: "季度目标",
		folderKey: "okr",
		fileName: "{{year}}-Q{{quarter}} 目标",
		askTitle: false,
		aliases: ["okr", "目标", "季度", "计划"],
	},
	{
		id: "task",
		name: "任务清单",
		folderKey: "task",
		fileName: "{{date:YYYY-MM-DD}} 任务",
		askTitle: false,
		aliases: ["task", "待办", "todolist", "清单"],
	},
	{
		id: "api",
		name: "接口记录",
		folderKey: "api",
		fileName: "{{title}}",
		askTitle: true,
		aliases: ["api", "接口", "文档", "联调"],
	},
	{
		id: "release",
		name: "发布检查清单",
		folderKey: "release",
		fileName: "{{date:YYYY-MM-DD}} {{title}} 发布",
		askTitle: true,
		aliases: ["release", "发布", "上架", "检查清单", "上线"],
	},
	{
		id: "travel",
		name: "旅行计划",
		folderKey: "travel",
		fileName: "{{date:YYYY-MM-DD}} {{title}}",
		askTitle: true,
		aliases: ["travel", "旅行", "行程", "攻略"],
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
	monthly: "月度总结",
	retro: "项目复盘",
	requirement: "需求评审",
	interview: "面试记录",
	content: "内容选题",
	okr: "季度目标",
	task: "任务清单",
	api: "接口记录",
	release: "发布检查清单",
	travel: "旅行计划",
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
	monthly: `${FM([
		"type: 月度总结",
		"month: {{year}}-{{month}}",
		"date: {{date}}",
		"tags:",
		"  - 月度",
	])}
# {{year}} 年 {{month}} 月

## 这个月最重要的一件事
一句话写清，写不出来说明还没抓住重点：

## 完成的事（有产出的）
- 

## 数据
| 指标 | 月初 | 月末 | 变化 |
| --- | --- | --- | --- |
|  |  |  |  |

## 时间花在哪
| 方向 | 大致占比 | 值不值 |
| --- | --- | --- |
|  |  |  |

## 做得好的
- 

## 没做好的 / 卡点
- 卡在： —— 原因：

## 下个月只做三件
1. 
2. 
3. 

## 要停掉的事
- 

`,
	retro: `${FM([
		"type: 复盘",
		"date: {{date}}",
		"project: ",
		"tags:",
		"  - 复盘",
	])}
# {{title}} · 复盘

## 背景
- 目标：
- 周期：
- 参与人：

## 结果先看
| 预期 | 实际 | 差距 |
| --- | --- | --- |
|  |  |  |

## 时间线
- {{date}} 

## 做对的（可复用）
- 

## 做错的（写清触发点和当时的判断）
- 

## 根因（连问三层）
1. 表象：
2. 为什么：
3. 更底层：

## 下次怎么做（具体到动作）
- [ ] 

## 沉淀
- 写进哪个文档 / 模板 / 清单：

`,
	requirement: `${FM([
		"type: 需求",
		"status: 待评审",
		"date: {{date}}",
		"owner: ",
		"tags:",
		"  - 需求",
	])}
# {{title}}

## 一句话需求
谁 → 在什么场景 → 遇到什么问题 → 想要什么

## 用户与场景
- 用户：
- 使用频率：
- 现在怎么凑合解决的：

## 功能点
| 编号 | 功能 | 优先级 | 验收标准 |
| --- | --- | --- | --- |
| R1 |  | P0 |  |

## 边界与不做
- 不做：
- 异常情况：

## 依赖
- 接口 / 数据：
- 其他团队：

## 评审结论
- 结论：通过 / 改后再评 / 不做
- 待确认：

## 排期
- 开发：
- 测试：
- 上线：

`,
	interview: `${FM([
		"type: 面试记录",
		"date: {{date}}",
		"company: ",
		"role: ",
		"round: ",
		"result: ",
		"tags:",
		"  - 面试",
	])}
# {{title}}

## 基本信息
- 公司 / 岗位：
- 轮次 / 面试官：
- 形式：电话 / 视频 / 现场

## 问了什么
| 问题 | 我的回答要点 | 答得怎样 |
| --- | --- | --- |
|  |  |  |

## 手撕 / 白板题
\`\`\`
\`\`\`

## 我反问的
- 

## 复盘
- 答得好的：
- 卡住的：
- 下次改进：

## 待补的知识点
- [ ] 

`,
	content: `${FM([
		"type: 选题",
		"date: {{date}}",
		"platform: ",
		"status: 待写",
		"tags:",
		"  - 选题",
	])}
# {{title}}

## 一句话钩子
前 3 秒要抓住人的那句话：

## 给谁看 / 解决什么
- 受众：
- 他们的痛点：

## 结构
1. 钩子：
2. 冲突 / 反常识：
3. 论证（最多三个点）：
4. 收尾 / 行动：

## 素材
- 案例：
- 数据：
- 图 / 截图：

## 标题备选
- 
- 

## 发布信息
- 平台 / 时间：
- 标签：

## 数据回来填
- 播放 / 阅读：
- 完播 / 收藏：
- 下次改什么：

`,
	okr: `${FM([
		"type: 目标",
		"period: {{year}}-Q{{quarter}}",
		"date: {{date}}",
		"tags:",
		"  - 目标",
	])}
# {{year}} 年 Q{{quarter}} 目标

## 这个季度的一句话方向


## O1：
- KR1：
- KR2：
- KR3：

## O2：
- KR1：
- KR2：

## 关键动作（每周要做的）
| 动作 | 频率 | 谁 |
| --- | --- | --- |
|  |  |  |

## 资源与障碍
- 需要：
- 可能卡在：

## 周检查
- W1：
- W2：

`,
	task: `${FM([
		"type: 任务",
		"date: {{date}}",
		"tags:",
		"  - 任务",
	])}
# {{date}} 任务

## 今天必须完成（三件以内）
- [ ] 
- [ ] 
- [ ] 

## 进行中
- [ ] 事项 —— 进度 —— 卡在

## 稍后 / 等别人
- [ ] 

## 完成记录
- 

## 明天第一件事
 

`,
	api: `${FM([
		"type: 接口",
		"date: {{date}}",
		"service: ",
		"tags:",
		"  - 接口",
	])}
# {{title}}

## 基本信息
- 服务 / 环境：
- Base URL：
- 鉴权方式：

## 请求
- 方法 / 路径：\`GET /api/xxx\`
- Query：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
|  |  |  |  |

- Body：
\`\`\`json
{}
\`\`\`

## 响应
\`\`\`json
{}
\`\`\`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
|  |  |  |

## 错误码
| code | 含义 | 处理 |
| --- | --- | --- |
|  |  |  |

## 联调记录
- {{date}} 

## 示例请求
\`\`\`bash
curl -X GET "https://example.com/api/xxx" -H "Authorization: Bearer $TOKEN"
\`\`\`

`,
	release: `${FM([
		"type: 发布",
		"date: {{date}}",
		"version: ",
		"tags:",
		"  - 发布",
	])}
# {{title}} 发布

## 版本信息
- 版本号：
- 变更范围：
- 影响面：

## 发布前
- [ ] manifest 版本号已改，且与 git tag 完全一致（不带 v 前缀）
- [ ] 构建产物齐全：main.js / manifest.json / styles.css
- [ ] 本地跑过测试，关键路径手点一遍
- [ ] README / 更新日志已写
- [ ] 截图 / 说明已更新
- [ ] 旧版本已备份

## 发布
- [ ] 打 tag 并推送到 GitHub
- [ ] Release 附上全部文件
- [ ] 市场后台点「检查新版本」
- [ ] 审核项清零

## 发布后验证
- [ ] 干净的测试库能装上
- [ ] 旧版本升级不丢配置
- [ ] 下载链接可访问

## 回滚方案
- 

## 复盘
- 

`,
	travel: `${FM([
		"type: 旅行",
		"date: {{date}}",
		"tags:",
		"  - 旅行",
	])}
# {{title}}

## 基本信息
- 时间：
- 人数：
- 预算：
- 交通：

## 行程
| 日期 | 上午 | 下午 | 晚上 | 住哪 |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |

## 必去 / 必吃
- [ ] 

## 预订清单
- [ ] 车票 / 机票：
- [ ] 酒店：
- [ ] 门票：

## 行李
- 证件 / 充电器 / 常用药 / 雨具

## 花费
| 项目 | 预算 | 实际 |
| --- | --- | --- |
|  |  |  |

## 回来后
- 照片放哪：
- 值得再去：
- 下次注意：

`,
};
