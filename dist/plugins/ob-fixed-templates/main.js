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

// plugins/fixed-templates/src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => FixedTemplatesPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// plugins/fixed-templates/src/templates.js
var TEMPLATES = [
  {
    id: "daily",
    name: "\u65E5\u8BB0",
    folderKey: "daily",
    fileName: "{{date:YYYY-MM-DD}}",
    askTitle: false,
    aliases: ["daily", "\u65E5\u5FD7", "\u65E5\u8BB0"]
  },
  {
    id: "meeting",
    name: "\u4F1A\u8BAE\u7EAA\u8981",
    folderKey: "meeting",
    fileName: "{{date:YYYY-MM-DD}} {{title}}",
    askTitle: true,
    aliases: ["meeting", "\u4F1A\u8BAE", "\u7EAA\u8981"]
  },
  {
    id: "project",
    name: "\u9879\u76EE\u7B14\u8BB0",
    folderKey: "project",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["project", "\u9879\u76EE"]
  },
  {
    id: "reading",
    name: "\u8BFB\u4E66\u7B14\u8BB0",
    folderKey: "reading",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["reading", "\u8BFB\u4E66", "\u4E66"]
  },
  {
    id: "code",
    name: "\u4EE3\u7801\u7B14\u8BB0",
    folderKey: "code",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["code", "\u4EE3\u7801", "\u5F00\u53D1"]
  },
  {
    id: "study",
    name: "\u5B66\u4E60\u7B14\u8BB0",
    folderKey: "study",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["study", "\u5B66\u4E60", "\u77E5\u8BC6\u5361"]
  },
  {
    id: "bug",
    name: "\u6392\u969C\u8BB0\u5F55",
    folderKey: "bug",
    fileName: "{{date:YYYY-MM-DD}} {{title}}",
    askTitle: true,
    aliases: ["bug", "\u6392\u969C", "\u6545\u969C", "\u6392\u67E5"]
  },
  {
    id: "weekly",
    name: "\u5468\u62A5",
    folderKey: "weekly",
    fileName: "{{year}}-{{week}}",
    askTitle: false,
    aliases: ["weekly", "\u5468\u62A5", "\u590D\u76D8"]
  },
  {
    id: "idea",
    name: "\u7075\u611F\u901F\u8BB0",
    folderKey: "idea",
    fileName: "{{date:YYYY-MM-DD-HHmm}} {{title}}",
    askTitle: true,
    aliases: ["idea", "\u7075\u611F", "\u60F3\u6CD5"]
  },
  {
    id: "clip",
    name: "\u7F51\u9875\u526A\u85CF",
    folderKey: "clip",
    fileName: "{{title}}",
    askTitle: false,
    aliases: ["clip", "\u526A\u85CF", "\u7F51\u9875"]
  },
  {
    id: "monthly",
    name: "\u6708\u5EA6\u603B\u7ED3",
    folderKey: "monthly",
    fileName: "{{year}}-{{month}} \u6708\u5EA6\u603B\u7ED3",
    askTitle: false,
    aliases: ["monthly", "\u6708\u5EA6", "\u6708\u62A5", "\u6708\u603B\u7ED3"]
  },
  {
    id: "retro",
    name: "\u9879\u76EE\u590D\u76D8",
    folderKey: "retro",
    fileName: "{{date:YYYY-MM-DD}} {{title}}",
    askTitle: true,
    aliases: ["retro", "\u590D\u76D8", "\u56DE\u987E", "\u603B\u7ED3"]
  },
  {
    id: "requirement",
    name: "\u9700\u6C42\u8BC4\u5BA1",
    folderKey: "requirement",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["requirement", "\u9700\u6C42", "\u8BC4\u5BA1", "prd"]
  },
  {
    id: "interview",
    name: "\u9762\u8BD5\u8BB0\u5F55",
    folderKey: "interview",
    fileName: "{{date:YYYY-MM-DD}} {{title}}",
    askTitle: true,
    aliases: ["interview", "\u9762\u8BD5", "\u9762\u7ECF", "\u62DB\u8058"]
  },
  {
    id: "content",
    name: "\u5185\u5BB9\u9009\u9898",
    folderKey: "content",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["content", "\u9009\u9898", "\u811A\u672C", "\u5C0F\u7EA2\u4E66", "\u516C\u4F17\u53F7"]
  },
  {
    id: "okr",
    name: "\u5B63\u5EA6\u76EE\u6807",
    folderKey: "okr",
    fileName: "{{year}}-Q{{quarter}} \u76EE\u6807",
    askTitle: false,
    aliases: ["okr", "\u76EE\u6807", "\u5B63\u5EA6", "\u8BA1\u5212"]
  },
  {
    id: "task",
    name: "\u4EFB\u52A1\u6E05\u5355",
    folderKey: "task",
    fileName: "{{date:YYYY-MM-DD}} \u4EFB\u52A1",
    askTitle: false,
    aliases: ["task", "\u5F85\u529E", "todolist", "\u6E05\u5355"]
  },
  {
    id: "api",
    name: "\u63A5\u53E3\u8BB0\u5F55",
    folderKey: "api",
    fileName: "{{title}}",
    askTitle: true,
    aliases: ["api", "\u63A5\u53E3", "\u6587\u6863", "\u8054\u8C03"]
  },
  {
    id: "release",
    name: "\u53D1\u5E03\u68C0\u67E5\u6E05\u5355",
    folderKey: "release",
    fileName: "{{date:YYYY-MM-DD}} {{title}} \u53D1\u5E03",
    askTitle: true,
    aliases: ["release", "\u53D1\u5E03", "\u4E0A\u67B6", "\u68C0\u67E5\u6E05\u5355", "\u4E0A\u7EBF"]
  },
  {
    id: "travel",
    name: "\u65C5\u884C\u8BA1\u5212",
    folderKey: "travel",
    fileName: "{{date:YYYY-MM-DD}} {{title}}",
    askTitle: true,
    aliases: ["travel", "\u65C5\u884C", "\u884C\u7A0B", "\u653B\u7565"]
  }
];
var TEMPLATE_FILES = {
  daily: "\u65E5\u8BB0",
  meeting: "\u4F1A\u8BAE\u7EAA\u8981",
  project: "\u9879\u76EE\u7B14\u8BB0",
  reading: "\u8BFB\u4E66\u7B14\u8BB0",
  code: "\u4EE3\u7801\u7B14\u8BB0",
  study: "\u5B66\u4E60\u7B14\u8BB0",
  bug: "\u6392\u969C\u8BB0\u5F55",
  weekly: "\u5468\u62A5",
  idea: "\u7075\u611F\u901F\u8BB0",
  clip: "\u7F51\u9875\u526A\u85CF",
  monthly: "\u6708\u5EA6\u603B\u7ED3",
  retro: "\u9879\u76EE\u590D\u76D8",
  requirement: "\u9700\u6C42\u8BC4\u5BA1",
  interview: "\u9762\u8BD5\u8BB0\u5F55",
  content: "\u5185\u5BB9\u9009\u9898",
  okr: "\u5B63\u5EA6\u76EE\u6807",
  task: "\u4EFB\u52A1\u6E05\u5355",
  api: "\u63A5\u53E3\u8BB0\u5F55",
  release: "\u53D1\u5E03\u68C0\u67E5\u6E05\u5355",
  travel: "\u65C5\u884C\u8BA1\u5212"
};
var FM = (lines) => `---
${lines.join("\n")}
---
`;
var BUILTIN_TEMPLATES = {
  daily: `${FM([
    "type: \u65E5\u8BB0",
    "date: {{date}}",
    "week: {{week}}",
    "tags:",
    "  - \u65E5\u8BB0"
  ])}
# {{date}} \xB7 {{week}}

## \u4ECA\u5929\u6700\u91CD\u8981\u7684\u4E09\u4EF6\u4E8B
- [ ] 
- [ ] 
- [ ] 

## \u65F6\u95F4\u8BB0\u5F55
| \u65F6\u6BB5 | \u505A\u4E86\u4EC0\u4E48 | \u4EA7\u51FA |
| --- | --- | --- |
| \u4E0A\u5348 |  |  |
| \u4E0B\u5348 |  |  |
| \u665A\u4E0A |  |  |

## \u8FC7\u7A0B\u8BB0\u5F55


## \u5361\u4F4F\u7684\u5730\u65B9


## \u4ECA\u65E5\u590D\u76D8
- \u505A\u5BF9\u4E86\u4EC0\u4E48\uFF1A
- \u53EF\u4EE5\u66F4\u597D\uFF1A
- \u660E\u5929\u7B2C\u4E00\u4EF6\u4E8B\uFF1A

`,
  meeting: `${FM([
    "type: \u4F1A\u8BAE\u7EAA\u8981",
    "date: {{date}}",
    "tags:",
    "  - \u4F1A\u8BAE"
  ])}
# {{title}}

- **\u65F6\u95F4**\uFF1A{{date}} {{time}}
- **\u53C2\u4F1A\u4EBA**\uFF1A
- **\u4E3B\u6301\u4EBA**\uFF1A
- **\u4F1A\u8BAE\u76EE\u6807**\uFF1A\u7528\u4E00\u53E5\u8BDD\u8BF4\u6E05\u8FD9\u6B21\u4F1A\u8981\u5B9A\u4EC0\u4E48

## \u8BAE\u9898\u4E0E\u7ED3\u8BBA
| \u8BAE\u9898 | \u8BA8\u8BBA\u8981\u70B9 | \u7ED3\u8BBA / \u51B3\u8BAE |
| --- | --- | --- |
|  |  |  |

## \u5F85\u529E
- [ ] \u4E8B\u9879 \u2014\u2014 \u8D1F\u8D23\u4EBA \u2014\u2014 \u622A\u6B62 {{date}}

## \u672A\u51B3\u95EE\u9898


## \u76F8\u5173\u94FE\u63A5


`,
  project: `${FM([
    "type: \u9879\u76EE",
    "status: \u8FDB\u884C\u4E2D",
    "start: {{date}}",
    "tags:",
    "  - \u9879\u76EE"
  ])}
# {{title}}

## \u4E00\u53E5\u8BDD\u63CF\u8FF0
\u8FD9\u4E2A\u9879\u76EE\u8981\u89E3\u51B3\u8C01\u7684\u4EC0\u4E48\u95EE\u9898\uFF1A

## \u76EE\u6807\u4E0E\u9A8C\u6536\u6807\u51C6
- \u76EE\u6807\uFF1A
- \u9A8C\u6536\uFF1A\u505A\u5230\u4EC0\u4E48\u7A0B\u5EA6\u7B97\u5B8C\u6210

## \u8303\u56F4
- \u505A\uFF1A
- \u4E0D\u505A\uFF1A

## \u91CC\u7A0B\u7891
| \u9636\u6BB5 | \u4EA4\u4ED8\u7269 | \u65F6\u95F4 | \u72B6\u6001 |
| --- | --- | --- | --- |
|  |  |  | \u672A\u5F00\u59CB |

## \u5173\u952E\u51B3\u7B56
> \u65E5\u671F \xB7 \u51B3\u7B56 \xB7 \u539F\u56E0

## \u98CE\u9669
| \u98CE\u9669 | \u5F71\u54CD | \u5E94\u5BF9 |
| --- | --- | --- |
|  |  |  |

## \u8FDB\u5C55\u65E5\u5FD7
- {{date}} 

`,
  reading: `${FM([
    "type: \u8BFB\u4E66\u7B14\u8BB0",
    "author: ",
    "started: {{date}}",
    "finished: ",
    "rating: ",
    "tags:",
    "  - \u8BFB\u4E66"
  ])}
# \u300A{{title}}\u300B

- **\u4F5C\u8005**\uFF1A
- **\u8BFB\u5B8C\u65F6\u95F4**\uFF1A
- **\u4E00\u53E5\u8BDD\u603B\u7ED3**\uFF1A

## \u6211\u4E3A\u4EC0\u4E48\u8BFB\u8FD9\u672C


## \u6838\u5FC3\u89C2\u70B9\uFF08\u4E09\u6761\u4EE5\u5185\uFF09
1. 
2. 
3. 

## \u6458\u5F55
> \u539F\u6587 \u2014\u2014 \u4F4D\u7F6E

\u6211\u7684\u6279\u6CE8\uFF1A

## \u6211\u7684\u7406\u89E3
\u7528\u81EA\u5DF1\u7684\u8BDD\u91CD\u8FF0\uFF0C\u4E0D\u6284\u539F\u6587\uFF1A

## \u80FD\u843D\u5730\u7684\u4E00\u4EF6\u4E8B
- [ ] 

## \u76F8\u5173\u7B14\u8BB0


`,
  code: `${FM([
    "type: \u4EE3\u7801\u7B14\u8BB0",
    "language: ",
    "date: {{date}}",
    "tags:",
    "  - \u4EE3\u7801"
  ])}
# {{title}}

## \u573A\u666F / \u8981\u89E3\u51B3\u7684\u95EE\u9898


## \u73AF\u5883\u4E0E\u4F9D\u8D56
- \u8FD0\u884C\u73AF\u5883\uFF1A
- \u4F9D\u8D56\uFF1A

## \u5173\u952E\u4EE3\u7801
\`\`\`
\`\`\`

## \u8FD0\u884C / \u8C03\u8BD5\u547D\u4EE4
\`\`\`bash
\`\`\`

## \u8E29\u8FC7\u7684\u5751
| \u73B0\u8C61 | \u539F\u56E0 | \u89E3\u51B3 |
| --- | --- | --- |
|  |  |  |

## \u53EF\u4EE5\u590D\u7528\u7684\u7247\u6BB5


## \u53C2\u8003


`,
  study: `${FM([
    "type: \u5B66\u4E60\u7B14\u8BB0",
    "topic: ",
    "date: {{date}}",
    "status: \u5F85\u590D\u4E60",
    "tags:",
    "  - \u5B66\u4E60"
  ])}
# {{title}}

## \u5B83\u662F\u4EC0\u4E48
\u4E00\u53E5\u8BDD\u5B9A\u4E49\uFF1A

## \u4E3A\u4EC0\u4E48\u9700\u8981\u5B83
\u4E0D\u7528\u5B83\u4F1A\u600E\u6837\uFF1A

## \u600E\u4E48\u7528
1. 
2. 

## \u4F8B\u5B50
\`\`\`
\`\`\`

## \u6613\u6DF7\u70B9 / \u8FB9\u754C
- \u548C xxx \u7684\u533A\u522B\uFF1A
- \u4EC0\u4E48\u65F6\u5019\u4E0D\u9002\u7528\uFF1A

## \u6211\u7684\u7591\u95EE


## \u590D\u4E60
- [ ] \u5F53\u5929
- [ ] 3 \u5929\u540E
- [ ] 7 \u5929\u540E

`,
  bug: `${FM([
    "type: \u6392\u969C\u8BB0\u5F55",
    "date: {{date}}",
    "severity: ",
    "status: \u5DF2\u4FEE\u590D",
    "tags:",
    "  - \u6392\u969C"
  ])}
# {{title}}

## \u73B0\u8C61
- \u62A5\u9519\u539F\u6587\uFF1A
- \u5F71\u54CD\u8303\u56F4\uFF1A
- \u9996\u6B21\u51FA\u73B0\u65F6\u95F4\uFF1A

## \u73AF\u5883
- \u7CFB\u7EDF / \u7248\u672C\uFF1A
- \u76F8\u5173\u914D\u7F6E\uFF1A

## \u590D\u73B0\u6B65\u9AA4
1. 
2. 

## \u6392\u67E5\u8DEF\u5F84
| \u5047\u8BBE | \u9A8C\u8BC1\u65B9\u6CD5 | \u7ED3\u679C |
| --- | --- | --- |
|  |  |  |

## \u6839\u56E0


## \u4FEE\u590D
\`\`\`
\`\`\`

## \u9A8C\u8BC1


## \u5982\u4F55\u907F\u514D\u518D\u6B21\u53D1\u751F
- [ ] \u52A0\u76D1\u63A7 / \u52A0\u6821\u9A8C / \u5199\u6587\u6863

`,
  weekly: `${FM([
    "type: \u5468\u62A5",
    "week: {{week}}",
    "date: {{date}}",
    "tags:",
    "  - \u5468\u62A5"
  ])}
# {{year}} \u5E74\u7B2C {{week}} \u5468

## \u672C\u5468\u5B8C\u6210\uFF08\u6709\u4EA7\u51FA\u7684\uFF09
- 

## \u8FDB\u884C\u4E2D
- \u8FDB\u5EA6\uFF1A

## \u963B\u585E / \u9700\u8981\u652F\u6301
- \u95EE\u9898\uFF1A \u2014\u2014 \u9700\u8981\u8C01\uFF1A

## \u4E0B\u5468\u8BA1\u5212\uFF08\u4E0D\u8D85\u8FC7\u4E09\u4EF6\uFF09
1. 
2. 
3. 

## \u6570\u636E\u4E0E\u590D\u76D8
- \u5173\u952E\u6307\u6807\uFF1A
- \u65F6\u95F4\u82B1\u5728\u54EA\uFF1A
- \u4E0B\u5468\u8981\u6539\u7684\u4E00\u4EF6\u4E8B\uFF1A

`,
  idea: `${FM([
    "type: \u7075\u611F",
    "date: {{date}}",
    "status: \u5F85\u8BC4\u4F30",
    "tags:",
    "  - \u7075\u611F"
  ])}
# {{title}}

## \u4E00\u53E5\u8BDD
 

## \u4E3A\u4EC0\u4E48\u73B0\u5728\u503C\u5F97\u505A


## \u6700\u5C0F\u9A8C\u8BC1
\u82B1\u6700\u5C11\u7684\u529B\u6C14\u9A8C\u8BC1\u5B83\u6210\u7ACB\uFF1A
- [ ] 

## \u53EF\u80FD\u7684\u95EE\u9898


## \u76F8\u5173


`,
  clip: `${FM([
    "type: \u526A\u85CF",
    "title: '{{title}}'",
    "source: '{{source}}'",
    "author: '{{author}}'",
    "published: '{{published}}'",
    "url: '{{url}}'",
    "clipped: {{datetime}}",
    "tags:",
    "  - \u526A\u85CF",
    "{{tags}}"
  ])}
# {{title}}

> \u6765\u6E90\uFF1A[{{source}}]({{url}}) \xB7 {{author}} \xB7 {{published}}

{{summary}}

## \u6B63\u6587

{{content}}

## \u6211\u7684\u6279\u6CE8


`,
  monthly: `${FM([
    "type: \u6708\u5EA6\u603B\u7ED3",
    "month: {{year}}-{{month}}",
    "date: {{date}}",
    "tags:",
    "  - \u6708\u5EA6"
  ])}
# {{year}} \u5E74 {{month}} \u6708

## \u8FD9\u4E2A\u6708\u6700\u91CD\u8981\u7684\u4E00\u4EF6\u4E8B
\u4E00\u53E5\u8BDD\u5199\u6E05\uFF0C\u5199\u4E0D\u51FA\u6765\u8BF4\u660E\u8FD8\u6CA1\u6293\u4F4F\u91CD\u70B9\uFF1A

## \u5B8C\u6210\u7684\u4E8B\uFF08\u6709\u4EA7\u51FA\u7684\uFF09
- 

## \u6570\u636E
| \u6307\u6807 | \u6708\u521D | \u6708\u672B | \u53D8\u5316 |
| --- | --- | --- | --- |
|  |  |  |  |

## \u65F6\u95F4\u82B1\u5728\u54EA
| \u65B9\u5411 | \u5927\u81F4\u5360\u6BD4 | \u503C\u4E0D\u503C |
| --- | --- | --- |
|  |  |  |

## \u505A\u5F97\u597D\u7684
- 

## \u6CA1\u505A\u597D\u7684 / \u5361\u70B9
- \u5361\u5728\uFF1A \u2014\u2014 \u539F\u56E0\uFF1A

## \u4E0B\u4E2A\u6708\u53EA\u505A\u4E09\u4EF6
1. 
2. 
3. 

## \u8981\u505C\u6389\u7684\u4E8B
- 

`,
  retro: `${FM([
    "type: \u590D\u76D8",
    "date: {{date}}",
    "project: ",
    "tags:",
    "  - \u590D\u76D8"
  ])}
# {{title}} \xB7 \u590D\u76D8

## \u80CC\u666F
- \u76EE\u6807\uFF1A
- \u5468\u671F\uFF1A
- \u53C2\u4E0E\u4EBA\uFF1A

## \u7ED3\u679C\u5148\u770B
| \u9884\u671F | \u5B9E\u9645 | \u5DEE\u8DDD |
| --- | --- | --- |
|  |  |  |

## \u65F6\u95F4\u7EBF
- {{date}} 

## \u505A\u5BF9\u7684\uFF08\u53EF\u590D\u7528\uFF09
- 

## \u505A\u9519\u7684\uFF08\u5199\u6E05\u89E6\u53D1\u70B9\u548C\u5F53\u65F6\u7684\u5224\u65AD\uFF09
- 

## \u6839\u56E0\uFF08\u8FDE\u95EE\u4E09\u5C42\uFF09
1. \u8868\u8C61\uFF1A
2. \u4E3A\u4EC0\u4E48\uFF1A
3. \u66F4\u5E95\u5C42\uFF1A

## \u4E0B\u6B21\u600E\u4E48\u505A\uFF08\u5177\u4F53\u5230\u52A8\u4F5C\uFF09
- [ ] 

## \u6C89\u6DC0
- \u5199\u8FDB\u54EA\u4E2A\u6587\u6863 / \u6A21\u677F / \u6E05\u5355\uFF1A

`,
  requirement: `${FM([
    "type: \u9700\u6C42",
    "status: \u5F85\u8BC4\u5BA1",
    "date: {{date}}",
    "owner: ",
    "tags:",
    "  - \u9700\u6C42"
  ])}
# {{title}}

## \u4E00\u53E5\u8BDD\u9700\u6C42
\u8C01 \u2192 \u5728\u4EC0\u4E48\u573A\u666F \u2192 \u9047\u5230\u4EC0\u4E48\u95EE\u9898 \u2192 \u60F3\u8981\u4EC0\u4E48

## \u7528\u6237\u4E0E\u573A\u666F
- \u7528\u6237\uFF1A
- \u4F7F\u7528\u9891\u7387\uFF1A
- \u73B0\u5728\u600E\u4E48\u51D1\u5408\u89E3\u51B3\u7684\uFF1A

## \u529F\u80FD\u70B9
| \u7F16\u53F7 | \u529F\u80FD | \u4F18\u5148\u7EA7 | \u9A8C\u6536\u6807\u51C6 |
| --- | --- | --- | --- |
| R1 |  | P0 |  |

## \u8FB9\u754C\u4E0E\u4E0D\u505A
- \u4E0D\u505A\uFF1A
- \u5F02\u5E38\u60C5\u51B5\uFF1A

## \u4F9D\u8D56
- \u63A5\u53E3 / \u6570\u636E\uFF1A
- \u5176\u4ED6\u56E2\u961F\uFF1A

## \u8BC4\u5BA1\u7ED3\u8BBA
- \u7ED3\u8BBA\uFF1A\u901A\u8FC7 / \u6539\u540E\u518D\u8BC4 / \u4E0D\u505A
- \u5F85\u786E\u8BA4\uFF1A

## \u6392\u671F
- \u5F00\u53D1\uFF1A
- \u6D4B\u8BD5\uFF1A
- \u4E0A\u7EBF\uFF1A

`,
  interview: `${FM([
    "type: \u9762\u8BD5\u8BB0\u5F55",
    "date: {{date}}",
    "company: ",
    "role: ",
    "round: ",
    "result: ",
    "tags:",
    "  - \u9762\u8BD5"
  ])}
# {{title}}

## \u57FA\u672C\u4FE1\u606F
- \u516C\u53F8 / \u5C97\u4F4D\uFF1A
- \u8F6E\u6B21 / \u9762\u8BD5\u5B98\uFF1A
- \u5F62\u5F0F\uFF1A\u7535\u8BDD / \u89C6\u9891 / \u73B0\u573A

## \u95EE\u4E86\u4EC0\u4E48
| \u95EE\u9898 | \u6211\u7684\u56DE\u7B54\u8981\u70B9 | \u7B54\u5F97\u600E\u6837 |
| --- | --- | --- |
|  |  |  |

## \u624B\u6495 / \u767D\u677F\u9898
\`\`\`
\`\`\`

## \u6211\u53CD\u95EE\u7684
- 

## \u590D\u76D8
- \u7B54\u5F97\u597D\u7684\uFF1A
- \u5361\u4F4F\u7684\uFF1A
- \u4E0B\u6B21\u6539\u8FDB\uFF1A

## \u5F85\u8865\u7684\u77E5\u8BC6\u70B9
- [ ] 

`,
  content: `${FM([
    "type: \u9009\u9898",
    "date: {{date}}",
    "platform: ",
    "status: \u5F85\u5199",
    "tags:",
    "  - \u9009\u9898"
  ])}
# {{title}}

## \u4E00\u53E5\u8BDD\u94A9\u5B50
\u524D 3 \u79D2\u8981\u6293\u4F4F\u4EBA\u7684\u90A3\u53E5\u8BDD\uFF1A

## \u7ED9\u8C01\u770B / \u89E3\u51B3\u4EC0\u4E48
- \u53D7\u4F17\uFF1A
- \u4ED6\u4EEC\u7684\u75DB\u70B9\uFF1A

## \u7ED3\u6784
1. \u94A9\u5B50\uFF1A
2. \u51B2\u7A81 / \u53CD\u5E38\u8BC6\uFF1A
3. \u8BBA\u8BC1\uFF08\u6700\u591A\u4E09\u4E2A\u70B9\uFF09\uFF1A
4. \u6536\u5C3E / \u884C\u52A8\uFF1A

## \u7D20\u6750
- \u6848\u4F8B\uFF1A
- \u6570\u636E\uFF1A
- \u56FE / \u622A\u56FE\uFF1A

## \u6807\u9898\u5907\u9009
- 
- 

## \u53D1\u5E03\u4FE1\u606F
- \u5E73\u53F0 / \u65F6\u95F4\uFF1A
- \u6807\u7B7E\uFF1A

## \u6570\u636E\u56DE\u6765\u586B
- \u64AD\u653E / \u9605\u8BFB\uFF1A
- \u5B8C\u64AD / \u6536\u85CF\uFF1A
- \u4E0B\u6B21\u6539\u4EC0\u4E48\uFF1A

`,
  okr: `${FM([
    "type: \u76EE\u6807",
    "period: {{year}}-Q{{quarter}}",
    "date: {{date}}",
    "tags:",
    "  - \u76EE\u6807"
  ])}
# {{year}} \u5E74 Q{{quarter}} \u76EE\u6807

## \u8FD9\u4E2A\u5B63\u5EA6\u7684\u4E00\u53E5\u8BDD\u65B9\u5411


## O1\uFF1A
- KR1\uFF1A
- KR2\uFF1A
- KR3\uFF1A

## O2\uFF1A
- KR1\uFF1A
- KR2\uFF1A

## \u5173\u952E\u52A8\u4F5C\uFF08\u6BCF\u5468\u8981\u505A\u7684\uFF09
| \u52A8\u4F5C | \u9891\u7387 | \u8C01 |
| --- | --- | --- |
|  |  |  |

## \u8D44\u6E90\u4E0E\u969C\u788D
- \u9700\u8981\uFF1A
- \u53EF\u80FD\u5361\u5728\uFF1A

## \u5468\u68C0\u67E5
- W1\uFF1A
- W2\uFF1A

`,
  task: `${FM([
    "type: \u4EFB\u52A1",
    "date: {{date}}",
    "tags:",
    "  - \u4EFB\u52A1"
  ])}
# {{date}} \u4EFB\u52A1

## \u4ECA\u5929\u5FC5\u987B\u5B8C\u6210\uFF08\u4E09\u4EF6\u4EE5\u5185\uFF09
- [ ] 
- [ ] 
- [ ] 

## \u8FDB\u884C\u4E2D
- [ ] \u4E8B\u9879 \u2014\u2014 \u8FDB\u5EA6 \u2014\u2014 \u5361\u5728

## \u7A0D\u540E / \u7B49\u522B\u4EBA
- [ ] 

## \u5B8C\u6210\u8BB0\u5F55
- 

## \u660E\u5929\u7B2C\u4E00\u4EF6\u4E8B
 

`,
  api: `${FM([
    "type: \u63A5\u53E3",
    "date: {{date}}",
    "service: ",
    "tags:",
    "  - \u63A5\u53E3"
  ])}
# {{title}}

## \u57FA\u672C\u4FE1\u606F
- \u670D\u52A1 / \u73AF\u5883\uFF1A
- Base URL\uFF1A
- \u9274\u6743\u65B9\u5F0F\uFF1A

## \u8BF7\u6C42
- \u65B9\u6CD5 / \u8DEF\u5F84\uFF1A\`GET /api/xxx\`
- Query\uFF1A

| \u53C2\u6570 | \u7C7B\u578B | \u5FC5\u586B | \u8BF4\u660E |
| --- | --- | --- | --- |
|  |  |  |  |

- Body\uFF1A
\`\`\`json
{}
\`\`\`

## \u54CD\u5E94
\`\`\`json
{}
\`\`\`

| \u5B57\u6BB5 | \u7C7B\u578B | \u8BF4\u660E |
| --- | --- | --- |
|  |  |  |

## \u9519\u8BEF\u7801
| code | \u542B\u4E49 | \u5904\u7406 |
| --- | --- | --- |
|  |  |  |

## \u8054\u8C03\u8BB0\u5F55
- {{date}} 

## \u793A\u4F8B\u8BF7\u6C42
\`\`\`bash
curl -X GET "https://example.com/api/xxx" -H "Authorization: Bearer $TOKEN"
\`\`\`

`,
  release: `${FM([
    "type: \u53D1\u5E03",
    "date: {{date}}",
    "version: ",
    "tags:",
    "  - \u53D1\u5E03"
  ])}
# {{title}} \u53D1\u5E03

## \u7248\u672C\u4FE1\u606F
- \u7248\u672C\u53F7\uFF1A
- \u53D8\u66F4\u8303\u56F4\uFF1A
- \u5F71\u54CD\u9762\uFF1A

## \u53D1\u5E03\u524D
- [ ] manifest \u7248\u672C\u53F7\u5DF2\u6539\uFF0C\u4E14\u4E0E git tag \u5B8C\u5168\u4E00\u81F4\uFF08\u4E0D\u5E26 v \u524D\u7F00\uFF09
- [ ] \u6784\u5EFA\u4EA7\u7269\u9F50\u5168\uFF1Amain.js / manifest.json / styles.css
- [ ] \u672C\u5730\u8DD1\u8FC7\u6D4B\u8BD5\uFF0C\u5173\u952E\u8DEF\u5F84\u624B\u70B9\u4E00\u904D
- [ ] README / \u66F4\u65B0\u65E5\u5FD7\u5DF2\u5199
- [ ] \u622A\u56FE / \u8BF4\u660E\u5DF2\u66F4\u65B0
- [ ] \u65E7\u7248\u672C\u5DF2\u5907\u4EFD

## \u53D1\u5E03
- [ ] \u6253 tag \u5E76\u63A8\u9001\u5230 GitHub
- [ ] Release \u9644\u4E0A\u5168\u90E8\u6587\u4EF6
- [ ] \u5E02\u573A\u540E\u53F0\u70B9\u300C\u68C0\u67E5\u65B0\u7248\u672C\u300D
- [ ] \u5BA1\u6838\u9879\u6E05\u96F6

## \u53D1\u5E03\u540E\u9A8C\u8BC1
- [ ] \u5E72\u51C0\u7684\u6D4B\u8BD5\u5E93\u80FD\u88C5\u4E0A
- [ ] \u65E7\u7248\u672C\u5347\u7EA7\u4E0D\u4E22\u914D\u7F6E
- [ ] \u4E0B\u8F7D\u94FE\u63A5\u53EF\u8BBF\u95EE

## \u56DE\u6EDA\u65B9\u6848
- 

## \u590D\u76D8
- 

`,
  travel: `${FM([
    "type: \u65C5\u884C",
    "date: {{date}}",
    "tags:",
    "  - \u65C5\u884C"
  ])}
# {{title}}

## \u57FA\u672C\u4FE1\u606F
- \u65F6\u95F4\uFF1A
- \u4EBA\u6570\uFF1A
- \u9884\u7B97\uFF1A
- \u4EA4\u901A\uFF1A

## \u884C\u7A0B
| \u65E5\u671F | \u4E0A\u5348 | \u4E0B\u5348 | \u665A\u4E0A | \u4F4F\u54EA |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |

## \u5FC5\u53BB / \u5FC5\u5403
- [ ] 

## \u9884\u8BA2\u6E05\u5355
- [ ] \u8F66\u7968 / \u673A\u7968\uFF1A
- [ ] \u9152\u5E97\uFF1A
- [ ] \u95E8\u7968\uFF1A

## \u884C\u674E
- \u8BC1\u4EF6 / \u5145\u7535\u5668 / \u5E38\u7528\u836F / \u96E8\u5177

## \u82B1\u8D39
| \u9879\u76EE | \u9884\u7B97 | \u5B9E\u9645 |
| --- | --- | --- |
|  |  |  |

## \u56DE\u6765\u540E
- \u7167\u7247\u653E\u54EA\uFF1A
- \u503C\u5F97\u518D\u53BB\uFF1A
- \u4E0B\u6B21\u6CE8\u610F\uFF1A

`
};

// plugins/fixed-templates/src/utils.js
var pad = (n) => String(n).padStart(2, "0");
function formatDate(date, fmt = "YYYY-MM-DD") {
  const y = date.getFullYear();
  const M = date.getMonth() + 1;
  const d = date.getDate();
  const h = date.getHours();
  const m = date.getMinutes();
  const s = date.getSeconds();
  const map = {
    YYYY: String(y),
    YY: String(y).slice(-2),
    MM: pad(M),
    M: String(M),
    DD: pad(d),
    D: String(d),
    HH: pad(h),
    H: String(h),
    mm: pad(m),
    ss: pad(s)
  };
  return fmt.replace(/YYYY|YY|MM|DD|HH|mm|ss|M|D|H/g, (t) => {
    var _a;
    return (_a = map[t]) != null ? _a : t;
  });
}
function isoWeek(date) {
  const t = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t - yearStart) / 864e5 + 1) / 7);
  return { year: t.getUTCFullYear(), week };
}
var WEEK_CN = ["\u661F\u671F\u65E5", "\u661F\u671F\u4E00", "\u661F\u671F\u4E8C", "\u661F\u671F\u4E09", "\u661F\u671F\u56DB", "\u661F\u671F\u4E94", "\u661F\u671F\u516D"];
function buildContext(now, opts = {}) {
  const w = isoWeek(now);
  return {
    date: formatDate(now, opts.dateFormat || "YYYY-MM-DD"),
    time: formatDate(now, "HH:mm"),
    datetime: formatDate(now, "YYYY-MM-DD HH:mm"),
    week: `W${pad(w.week)}`,
    weekday: WEEK_CN[now.getDay()],
    year: String(now.getFullYear()),
    month: pad(now.getMonth() + 1),
    day: pad(now.getDate()),
    quarter: String(Math.floor(now.getMonth() / 3) + 1),
    tags: "",
    tag: "",
    title: "",
    source: "",
    author: "",
    published: "",
    url: "",
    content: "",
    summary: "",
    ...opts
  };
}
function renderTemplate(text, ctx, now = /* @__PURE__ */ new Date()) {
  if (!text) return "";
  return text.replace(/\{\{\s*([a-zA-Z]+)(?::([^}]+))?\s*\}\}/g, (raw, name, fmt) => {
    if (name === "date" && fmt) return formatDate(now, fmt.trim());
    if (Object.prototype.hasOwnProperty.call(ctx, name)) {
      return ctx[name] == null ? "" : String(ctx[name]);
    }
    return raw;
  });
}
function safeFileName(name) {
  let n = String(name || "").replace(/[\r\n\t]/g, " ").replace(/[\\/:*?"<>|#^\[\]]/g, "").replace(/\.{2,}/g, ".").replace(/\s+/g, " ").trim().replace(/^\.+/, "").replace(/\.+$/, "");
  if (!n) n = "\u672A\u547D\u540D";
  if (n.length > 100) n = n.slice(0, 100).trim();
  return n;
}

// plugins/fixed-templates/src/main.js
var DEFAULT_SETTINGS = {
  templatesDir: "\u6A21\u677F",
  dailyDir: "\u65E5\u8BB0",
  meetingDir: "\u4F1A\u8BAE",
  projectDir: "\u9879\u76EE",
  readingDir: "\u8BFB\u4E66",
  codeDir: "\u4EE3\u7801",
  studyDir: "\u5B66\u4E60",
  bugDir: "\u6392\u969C",
  weeklyDir: "\u5468\u62A5",
  ideaDir: "\u7075\u611F",
  clipDir: "\u526A\u85CF",
  monthlyDir: "\u6708\u5EA6",
  retroDir: "\u590D\u76D8",
  requirementDir: "\u9700\u6C42",
  interviewDir: "\u9762\u8BD5",
  contentDir: "\u9009\u9898",
  okrDir: "\u76EE\u6807",
  taskDir: "\u4EFB\u52A1",
  apiDir: "\u63A5\u53E3",
  releaseDir: "\u53D1\u5E03",
  travelDir: "\u65C5\u884C",
  dateFormat: "YYYY-MM-DD",
  openAfterCreate: true
};
var FOLDER_KEYS = [
  ["dailyDir", "\u65E5\u8BB0\u76EE\u5F55"],
  ["meetingDir", "\u4F1A\u8BAE\u76EE\u5F55"],
  ["projectDir", "\u9879\u76EE\u76EE\u5F55"],
  ["readingDir", "\u8BFB\u4E66\u76EE\u5F55"],
  ["codeDir", "\u4EE3\u7801\u76EE\u5F55"],
  ["studyDir", "\u5B66\u4E60\u76EE\u5F55"],
  ["bugDir", "\u6392\u969C\u76EE\u5F55"],
  ["weeklyDir", "\u5468\u62A5\u76EE\u5F55"],
  ["ideaDir", "\u7075\u611F\u76EE\u5F55"],
  ["clipDir", "\u526A\u85CF\u76EE\u5F55"],
  ["monthlyDir", "\u6708\u5EA6\u603B\u7ED3\u76EE\u5F55"],
  ["retroDir", "\u590D\u76D8\u76EE\u5F55"],
  ["requirementDir", "\u9700\u6C42\u76EE\u5F55"],
  ["interviewDir", "\u9762\u8BD5\u76EE\u5F55"],
  ["contentDir", "\u9009\u9898\u76EE\u5F55"],
  ["okrDir", "\u76EE\u6807\u76EE\u5F55"],
  ["taskDir", "\u4EFB\u52A1\u76EE\u5F55"],
  ["apiDir", "\u63A5\u53E3\u76EE\u5F55"],
  ["releaseDir", "\u53D1\u5E03\u76EE\u5F55"],
  ["travelDir", "\u65C5\u884C\u76EE\u5F55"]
];
var TitleModal = class extends import_obsidian.Modal {
  constructor(app, tpl, onSubmit) {
    super(app);
    this.tpl = tpl;
    this.onSubmit = onSubmit;
    this.value = "";
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: `\u65B0\u5EFA${this.tpl.name}` });
    const hint = contentEl.createEl("p", {
      text: "\u8F93\u5165\u6807\u9898\uFF08\u4F1A\u5199\u8FDB\u6587\u4EF6\u540D\u548C {{title}}\uFF09\uFF0C\u7559\u7A7A\u5219\u7528\u300C\u672A\u547D\u540D\u300D\u3002",
      cls: "obft-hint"
    });
    hint.style.cssText = "margin:0 0 10px;color:var(--text-muted);font-size:13px;";
    const input = contentEl.createEl("input", { type: "text" });
    input.style.cssText = "width:100%;padding:8px 10px;font-size:15px;border-radius:6px;border:1px solid var(--background-modifier-border);background:var(--background-primary);color:var(--text-normal);";
    input.placeholder = "\u4F8B\u5982\uFF1AObsidian \u63D2\u4EF6\u53D1\u5E03\u6D41\u7A0B";
    input.focus();
    const submit = () => {
      this.value = input.value.trim();
      this.close();
      this.onSubmit(this.value);
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    });
    const row = contentEl.createDiv();
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px;margin-top:14px;";
    const cancel = row.createEl("button", { text: "\u53D6\u6D88" });
    cancel.addEventListener("click", () => this.close());
    const ok = row.createEl("button", { text: "\u521B\u5EFA", cls: "mod-cta" });
    ok.addEventListener("click", submit);
    this.inputEl = input;
  }
  onClose() {
    this.contentEl.empty();
  }
};
var PickTemplateModal = class extends import_obsidian.SuggestModal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
    this.setPlaceholder("\u8F93\u5165\u5173\u952E\u8BCD\u7B5B\u9009\u6A21\u677F\uFF0C\u4F8B\u5982 \u4F1A\u8BAE / \u8BFB\u4E66 / \u4EE3\u7801");
  }
  getSuggestions(query) {
    const q = (query || "").toLowerCase().trim();
    if (!q) return TEMPLATES;
    return TEMPLATES.filter((t) => {
      const hay = [t.id, t.name, ...t.aliases || []].join(" ").toLowerCase();
      return hay.includes(q) || q.split(/\s+/).every((w) => hay.includes(w));
    });
  }
  renderSuggestion(tpl, el) {
    el.createEl("div", { text: tpl.name });
    const meta = el.createEl("small", {
      text: `  \u2192 ${tpl.folderKey === "clip" ? "\u526A\u85CF\u76EE\u5F55" : "\u5BF9\u5E94\u76EE\u5F55"} \xB7 \u6587\u4EF6\u540D ${tpl.fileName}`
    });
    meta.style.color = "var(--text-muted)";
  }
  onChooseSuggestion(tpl) {
    this.onSubmit(tpl);
  }
};
var FixedTemplatesPlugin = class extends import_obsidian.Plugin {
  async onload() {
    await this.loadSettings();
    for (const tpl of TEMPLATES) {
      this.addCommand({
        id: `new-${tpl.id}`,
        name: `\u65B0\u5EFA${tpl.name}`,
        callback: () => this.createFromTemplate(tpl)
      });
    }
    this.addCommand({
      id: "new-pick-template",
      name: "\u65B0\u5EFA\u7B14\u8BB0\uFF08\u9009\u62E9\u6A21\u677F\uFF09",
      callback: () => new PickTemplateModal(this.app, (tpl) => this.createFromTemplate(tpl)).open()
    });
    this.addCommand({
      id: "insert-template",
      name: "\u5728\u5149\u6807\u5904\u63D2\u5165\u6A21\u677F\u6B63\u6587",
      editorCallback: (editor) => {
        new PickTemplateModal(this.app, async (tpl) => {
          const now = /* @__PURE__ */ new Date();
          const ctx = buildContext(now, { dateFormat: this.settings.dateFormat });
          const body = await this.readTemplateBody(tpl);
          editor.replaceSelection(renderTemplate(body, ctx, now));
          new import_obsidian.Notice(`\u5DF2\u63D2\u5165\u6A21\u677F\uFF1A${tpl.name}`);
        }).open();
      }
    });
    this.addCommand({
      id: "init-template-library",
      name: "\u521D\u59CB\u5316 / \u8865\u9F50\u6A21\u677F\u5E93",
      callback: () => this.initTemplateLibrary()
    });
    this.addCommand({
      id: "open-template-folder",
      name: "\u6253\u5F00\u6A21\u677F\u5E93\u6240\u5728\u6587\u4EF6\u5939",
      callback: () => {
        const dir = (0, import_obsidian.normalizePath)(this.settings.templatesDir);
        if (this.app.vault.getAbstractFileByPath(dir)) {
          new import_obsidian.Notice(`\u6A21\u677F\u5E93\uFF1A${dir}`);
        } else {
          new import_obsidian.Notice("\u6A21\u677F\u5E93\u8FD8\u6CA1\u521B\u5EFA\uFF0C\u5148\u6267\u884C\u300C\u521D\u59CB\u5316 / \u8865\u9F50\u6A21\u677F\u5E93\u300D");
        }
      }
    });
    this.addSettingTab(new FixedTemplatesSettingTab(this.app, this));
  }
  /* ------------------------- 核心：新建笔记 ------------------------- */
  async createFromTemplate(tpl) {
    try {
      if (tpl.askTitle) {
        new TitleModal(this.app, tpl, (title) => this.doCreate(tpl, title)).open();
        return null;
      } else {
        return await this.doCreate(tpl, "");
      }
    } catch (e) {
      console.error("[\u56FA\u5B9A\u6A21\u677F]", e);
      new import_obsidian.Notice(`\u65B0\u5EFA\u5931\u8D25\uFF1A${e.message || e}`);
    }
  }
  async doCreate(tpl, rawTitle) {
    const now = /* @__PURE__ */ new Date();
    const title = rawTitle || "\u672A\u547D\u540D";
    const ctx = buildContext(now, {
      dateFormat: this.settings.dateFormat,
      title
    });
    const folder = (this.settings[tpl.folderKey + "Dir"] || "").trim();
    const baseName = safeFileName(renderTemplate(tpl.fileName, ctx, now));
    const body = renderTemplate(await this.readTemplateBody(tpl), ctx, now);
    const uniquePath = await this.uniquePath(folder, baseName);
    await this.ensureFolder(folder);
    const file = await this.app.vault.create(uniquePath, body);
    new import_obsidian.Notice(`\u5DF2\u521B\u5EFA\uFF1A${uniquePath}`);
    if (this.settings.openAfterCreate) {
      await this.app.workspace.getLeaf(false).openFile(file);
    }
    return file;
  }
  /** 同目录重名时追加 2、3… */
  async uniquePath(folder, baseName) {
    const dir = (0, import_obsidian.normalizePath)(folder || "");
    let candidate = (0, import_obsidian.normalizePath)(dir ? `${dir}/${baseName}.md` : `${baseName}.md`);
    if (!this.app.vault.getAbstractFileByPath(candidate)) return candidate;
    for (let i = 2; i < 200; i++) {
      candidate = (0, import_obsidian.normalizePath)(dir ? `${dir}/${baseName} ${i}.md` : `${baseName} ${i}.md`);
      if (!this.app.vault.getAbstractFileByPath(candidate)) return candidate;
    }
    return (0, import_obsidian.normalizePath)(dir ? `${dir}/${baseName} ${Date.now()}.md` : `${baseName} ${Date.now()}.md`);
  }
  async ensureFolder(folder) {
    const path = (0, import_obsidian.normalizePath)(folder || "");
    if (!path) return;
    const parts = path.split("/").filter(Boolean);
    let cur = "";
    for (const p of parts) {
      cur = cur ? `${cur}/${p}` : p;
      if (!this.app.vault.getAbstractFileByPath(cur)) {
        try {
          await this.app.vault.createFolder(cur);
        } catch (e) {
        }
      }
    }
  }
  /** 优先读库里的模板文件，读不到就用内置 */
  async readTemplateBody(tpl) {
    const dir = (0, import_obsidian.normalizePath)(this.settings.templatesDir);
    const fileName = `${TEMPLATE_FILES[tpl.id] || tpl.name}.md`;
    const path = (0, import_obsidian.normalizePath)(`${dir}/${fileName}`);
    try {
      if (this.app.vault.getAbstractFileByPath(path)) {
        const content = await this.app.vault.adapter.read(path);
        if (content && content.trim()) return content;
      } else if (await this.app.vault.adapter.exists(path)) {
        return await this.app.vault.adapter.read(path);
      }
    } catch (e) {
      console.warn("[\u56FA\u5B9A\u6A21\u677F] \u8BFB\u53D6\u6A21\u677F\u6587\u4EF6\u5931\u8D25\uFF0C\u4F7F\u7528\u5185\u7F6E", e);
    }
    return BUILTIN_TEMPLATES[tpl.id] || `# {{title}}

`;
  }
  async initTemplateLibrary() {
    const dir = (0, import_obsidian.normalizePath)(this.settings.templatesDir);
    await this.ensureFolder(dir);
    let created = 0;
    for (const tpl of TEMPLATES) {
      const path = (0, import_obsidian.normalizePath)(`${dir}/${TEMPLATE_FILES[tpl.id]}.md`);
      if (this.app.vault.getAbstractFileByPath(path)) continue;
      await this.app.vault.create(path, BUILTIN_TEMPLATES[tpl.id]);
      created++;
    }
    new import_obsidian.Notice(
      created ? `\u6A21\u677F\u5E93\u5DF2\u8865\u9F50 ${created} \u4E2A\u6A21\u677F \u2192 ${dir}` : `\u6A21\u677F\u5E93\u5DF2\u662F\u6700\u65B0\uFF08${dir}\uFF09`
    );
  }
  /* ------------------------- 设置 ------------------------- */
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
var FixedTemplatesSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new import_obsidian.Setting(containerEl).setName("\u6A21\u677F\u5E93\u76EE\u5F55").setDesc("\u5B58\u653E\u6A21\u677F md \u6587\u4EF6\u7684\u76EE\u5F55\u3002\u6539\u8FD9\u91CC\u7684\u6587\u4EF6\u5373\u53EF\u81EA\u5B9A\u4E49\u6A21\u677F\uFF0C\u63D2\u4EF6\u4E0D\u4F1A\u8986\u76D6\u5DF2\u6709\u6587\u4EF6\u3002").addText(
      (t) => t.setPlaceholder("\u6A21\u677F").setValue(this.plugin.settings.templatesDir).onChange(async (v) => {
        this.plugin.settings.templatesDir = v.trim() || "\u6A21\u677F";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u65E5\u671F\u683C\u5F0F").setDesc("\u6A21\u677F\u91CC {{date}} \u7684\u8F93\u51FA\u683C\u5F0F\uFF0C\u4F8B\u5982 YYYY-MM-DD \u6216 YYYY.MM.DD").addText(
      (t) => t.setValue(this.plugin.settings.dateFormat).onChange(async (v) => {
        this.plugin.settings.dateFormat = v.trim() || "YYYY-MM-DD";
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("\u521B\u5EFA\u540E\u81EA\u52A8\u6253\u5F00").addToggle(
      (t) => t.setValue(this.plugin.settings.openAfterCreate).onChange(async (v) => {
        this.plugin.settings.openAfterCreate = v;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "\u5404\u7C7B\u7B14\u8BB0\u7684\u5B58\u653E\u76EE\u5F55" });
    for (const [key, label] of FOLDER_KEYS) {
      new import_obsidian.Setting(containerEl).setName(label).addText(
        (t) => t.setValue(this.plugin.settings[key] || "").onChange(async (v) => {
          this.plugin.settings[key] = v.trim();
          await this.plugin.saveSettings();
        })
      );
    }
    new import_obsidian.Setting(containerEl).setName("\u6A21\u677F\u5E93\u7EF4\u62A4").setDesc(`\u5171 ${TEMPLATES.length} \u4E2A\u5185\u7F6E\u6A21\u677F\uFF0C\u7F3A\u5931\u7684\u4F1A\u8865\u8FDB\u6A21\u677F\u76EE\u5F55\uFF0C\u5DF2\u6709\u6587\u4EF6\u4E0D\u4F1A\u88AB\u6539\u52A8\u3002`).addButton(
      (b) => b.setButtonText("\u521D\u59CB\u5316 / \u8865\u9F50").onClick(async () => {
        await this.plugin.initTemplateLibrary();
      })
    );
  }
};
module.exports = module.exports.default || module.exports;
