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

// plugins/office-hub/src/main.js
var main_exports = {};
__export(main_exports, {
  VIEW_TYPE: () => VIEW_TYPE,
  default: () => OfficeHubPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");

// plugins/office-hub/src/updater.js
var import_obsidian = require("obsidian");
var REPO = "Like6666666666/obsidian-office-toolkit";
var RAW_BASE = `https://raw.githubusercontent.com/${REPO}/main/dist/plugins`;
var PLUGIN_IDS = ["ob-office-hub", "ob-fixed-templates", "ob-code-assist"];
function cmpVer(a, b) {
  const pa = String(a || "0").replace(/^v/i, "").split(/[.\-+]/).map((x) => parseInt(x, 10) || 0);
  const pb = String(b || "0").replace(/^v/i, "").split(/[.\-+]/).map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}
var ToolkitUpdateSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.state = "idle";
    this.latest = "";
    this.message = "";
    this.btn = null;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h3", { text: "\u7248\u672C\u4E0E\u66F4\u65B0" });
    new import_obsidian.Setting(containerEl).setName("\u5F53\u524D\u7248\u672C").setDesc(`v${this.plugin.manifest.version} \xB7 \u66F4\u65B0\u53EA\u66FF\u6362 3 \u4E2A\u63D2\u4EF6\u7684 main.js / manifest.json / styles.css\uFF0Cdata.json\u3001\u6A21\u677F\u548C\u7B14\u8BB0\u90FD\u4E0D\u4F1A\u52A8\u3002`);
    new import_obsidian.Setting(containerEl).setName("\u68C0\u67E5\u66F4\u65B0").setDesc("\u4E0B\u8F7D\u6E90\u5199\u6B7B\u5728\u63D2\u4EF6\u5185\uFF0C\u53EF\u9009\u662F\u5426\u66F4\u65B0\u3002").addButton((b) => {
      this.btn = b;
      this.paint();
      b.onClick(() => this.primary());
    });
    if (this.message) containerEl.createEl("p", { text: this.message, cls: "setting-item-description" });
  }
  hasNew() {
    return !!this.latest && cmpVer(this.latest, this.plugin.manifest.version) > 0;
  }
  paint() {
    if (!this.btn) return;
    if (this.state === "checking") {
      this.btn.setButtonText("\u68C0\u67E5\u4E2D\u2026").setDisabled(true);
      return;
    }
    if (this.state === "done") {
      this.btn.setButtonText("\u91CD\u542F\u540E\u751F\u6548").setDisabled(true);
      return;
    }
    if (this.state === "error") {
      this.btn.setButtonText("\u68C0\u67E5\u5931\u8D25\uFF0C\u91CD\u8BD5").setDisabled(false);
      return;
    }
    if (this.hasNew()) {
      this.btn.setButtonText(`\u70B9\u51FB\u66F4\u65B0 v${this.latest}`).setDisabled(false).setCta();
      return;
    }
    if (this.state === "latest") {
      this.btn.setButtonText("\u5F53\u524D\u4E3A\u6700\u65B0\u7248\u672C").setDisabled(true).removeCta();
      return;
    }
    this.btn.setButtonText("\u68C0\u67E5\u66F4\u65B0").setDisabled(false).removeCta();
  }
  async primary() {
    if (this.hasNew()) return this.install();
    return this.check();
  }
  async check() {
    this.state = "checking";
    this.message = "";
    this.paint();
    try {
      const res = await (0, import_obsidian.requestUrl)({
        url: `${RAW_BASE}/ob-office-hub/manifest.json`,
        cache: false,
        headers: { "Cache-Control": "no-cache" }
      });
      const data = JSON.parse(res.text);
      const ver = String(data.version || "").replace(/^v/i, "");
      if (!ver) throw new Error("\u7248\u672C\u53F7\u7F3A\u5931");
      this.latest = ver;
      this.state = cmpVer(ver, this.plugin.manifest.version) > 0 ? "idle" : "latest";
      this.message = this.hasNew() ? `\u53D1\u73B0\u65B0\u7248\u672C v${ver}\uFF0C\u70B9\u6309\u94AE\u66F4\u65B0\uFF1B\u66F4\u65B0\u540E\u91CD\u8F7D\u63D2\u4EF6\u751F\u6548\u3002` : `\u5DF2\u662F\u6700\u65B0\u7248\u672C v${this.plugin.manifest.version}\u3002`;
    } catch (e) {
      this.state = "error";
      this.message = `\u68C0\u67E5\u5931\u8D25\uFF1A${e && e.message ? e.message : "\u7F51\u7EDC\u4E0D\u53EF\u7528"}`;
    }
    this.paint();
    this.display();
  }
  async install() {
    this.state = "checking";
    this.message = "\u6B63\u5728\u4E0B\u8F7D\u5E76\u66FF\u6362\u63D2\u4EF6\u6587\u4EF6\u2026";
    this.paint();
    const configDir = this.app.vault.configDir;
    try {
      for (const id of PLUGIN_IDS) {
        for (const file of ["main.js", "manifest.json", "styles.css"]) {
          if (file === "styles.css" && id === "ob-fixed-templates") continue;
          try {
            const res = await (0, import_obsidian.requestUrl)({ url: `${RAW_BASE}/${id}/${file}`, cache: false });
            if (res.status !== 200) continue;
            await this.app.vault.adapter.write(`${configDir}/plugins/${id}/${file}`, res.text);
          } catch (e) {
            if (file === "styles.css" || file === "manifest.json") continue;
            throw e;
          }
        }
      }
      this.state = "done";
      this.message = `\u5DF2\u66F4\u65B0\u5230 v${this.latest}\u3002\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u7B2C\u4E09\u65B9\u63D2\u4EF6\u300D\u91CC\u5173\u95ED\u518D\u542F\u7528\u529E\u516C\u5DE5\u5177\u7BB1\uFF08\u6216\u91CD\u542F Obsidian\uFF09\uFF0C\u6570\u636E\u4E0E\u7B14\u8BB0\u4E0D\u53D7\u5F71\u54CD\u3002`;
      new import_obsidian.Notice(`\u529E\u516C\u5DE5\u5177\u7BB1\u5DF2\u66F4\u65B0\u5230 v${this.latest}\uFF0C\u91CD\u8F7D\u63D2\u4EF6\u540E\u751F\u6548`);
    } catch (e) {
      this.state = "error";
      this.message = `\u66F4\u65B0\u5931\u8D25\uFF1A${e && e.message ? e.message : "\u4E0B\u8F7D\u6216\u5199\u5165\u5931\u8D25"}\uFF0C\u672A\u6539\u52A8\u73B0\u6709\u6587\u4EF6\u3002`;
      new import_obsidian.Notice("\u529E\u516C\u5DE5\u5177\u7BB1\u66F4\u65B0\u5931\u8D25\uFF0C\u73B0\u6709\u7248\u672C\u4ECD\u53EF\u6B63\u5E38\u4F7F\u7528");
    }
    this.paint();
    this.display();
  }
};

// plugins/office-hub/src/main.js
var VIEW_TYPE = "ob-office-hub-view";
var CODE_ACTIONS = [
  { label: "\u8865\u5168 Obsidian / \u63D2\u4EF6\u8BED\u6CD5", sub: "\u6B63\u6587 @@ / > [! / <% \u6216\u624B\u52A8\u547C\u51FA", cmd: "ob-code-assist:trigger-completion", need: "\u4EE3\u7801\u8F85\u52A9" },
  { label: "\u6D4F\u89C8\u6A21\u677F\u5E93", sub: "Obsidian \u8BED\u6CD5 + \u63D2\u4EF6 + \u7F16\u7A0B\u8BED\u8A00", cmd: "ob-code-assist:browse-templates", need: "\u4EE3\u7801\u8F85\u52A9" },
  { label: "\u63D2\u5165\u4EE3\u7801\u7247\u6BB5", sub: "\u5F39\u7A97\u641C\u7D22\u7247\u6BB5\u5E93", cmd: "ob-code-assist:insert-snippet", need: "\u4EE3\u7801\u8F85\u52A9" },
  { label: "\u6E05\u6D17\u5F53\u524D\u4EE3\u7801\u5757", sub: "\u96F6\u5BBD\u5B57\u7B26 / NBSP / \u4E2D\u6587\u6807\u70B9", cmd: "ob-code-assist:clean-current-block", need: "\u4EE3\u7801\u8F85\u52A9" },
  { label: "\u751F\u6210\u4EE3\u7801\u7B14\u8BB0", sub: "\u628A\u9009\u4E2D\u4EE3\u7801\u53D8\u6210\u4E00\u7BC7\u7B14\u8BB0", cmd: "ob-code-assist:new-code-note", need: "\u4EE3\u7801\u8F85\u52A9" },
  { label: "\u590D\u5236\u5F53\u524D\u4EE3\u7801\u5757", sub: "\u5149\u6807\u653E\u5757\u5185\u5373\u53EF", cmd: "ob-code-assist:copy-current-block", need: "\u4EE3\u7801\u8F85\u52A9" }
];
var OfficeHubView = class extends import_obsidian2.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE;
  }
  getDisplayText() {
    return "\u529E\u516C\u5DE5\u5177\u7BB1";
  }
  getIcon() {
    return "briefcase";
  }
  async onOpen() {
    this.render();
  }
  render() {
    this.plugin.renderPanel(this.contentEl);
  }
};
var OfficeHubPlugin = class extends import_obsidian2.Plugin {
  async onload() {
    this.registerView(VIEW_TYPE, (leaf) => new OfficeHubView(leaf, this));
    this.addRibbonIcon("briefcase", "\u529E\u516C\u5DE5\u5177\u7BB1", () => this.activateView());
    this.addSettingTab(new ToolkitUpdateSettingTab(this.app, this));
    this.addCommand({
      id: "open-hub",
      name: "\u6253\u5F00\u529E\u516C\u5DE5\u5177\u7BB1\u9762\u677F",
      callback: () => this.activateView()
    });
    this.addCommand({
      id: "canvas-outline",
      name: "\u628A\u5F53\u524D\u753B\u5E03\u8F6C\u6210\u5927\u7EB2\u7B14\u8BB0",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        const ok = !!file && file.extension === "canvas";
        if (!checking && ok) this.canvasToOutline(file);
        return ok;
      }
    });
    this.addCommand({
      id: "canvas-outline-file",
      name: "\u628A\u6307\u5B9A\u7684\u753B\u5E03\u6587\u4EF6\u8F6C\u6210\u5927\u7EB2\u7B14\u8BB0",
      callback: () => {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension !== "canvas") {
          new import_obsidian2.Notice("\u5148\u6253\u5F00\u4E00\u4E2A .canvas \u753B\u5E03");
          return;
        }
        this.canvasToOutline(file);
      }
    });
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!file || typeof file.path !== "string") return;
        if (file.extension === "md") this.buildMarkdownMenu(menu, file);
        else if (file.extension === "canvas") this.buildCanvasMenu(menu, file);
      })
    );
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu) => {
        menu.addSeparator();
        this.addItem(menu, "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u6253\u5F00\u9762\u677F", "briefcase", () => this.activateView());
        this.addItem(
          menu,
          "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u6E05\u6D17\u5F53\u524D\u4EE3\u7801\u5757",
          "eraser",
          () => this.runCommand("ob-code-assist:clean-current-block", "\u4EE3\u7801\u8F85\u52A9")
        );
      })
    );
  }
  onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
  }
  async activateView() {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE);
    if (existing.length) {
      this.app.workspace.revealLeaf(existing[0]);
      return;
    }
    const leaf = this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf(true);
    await leaf.setViewState({ type: VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  /* ------------------------------ 右键菜单 ------------------------------ */
  addItem(menu, title, icon, onClick) {
    menu.addItem((item) => {
      item.setTitle(title).setIcon(icon).onClick(onClick);
    });
  }
  buildMarkdownMenu(menu, file) {
    menu.addSeparator();
    this.addItem(menu, "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u6253\u5F00\u9762\u677F", "briefcase", () => this.activateView());
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u65B0\u5EFA\u65E5\u8BB0",
      "calendar-plus",
      () => this.runCommand("ob-fixed-templates:new-daily", "\u56FA\u5B9A\u6A21\u677F")
    );
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u63D2\u5165\u6A21\u677F\u5230\u8FD9\u7BC7\u7B14\u8BB0",
      "file-plus",
      () => this.runCommand("ob-fixed-templates:insert-template", "\u56FA\u5B9A\u6A21\u677F")
    );
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u628A\u526A\u8D34\u677F\u94FE\u63A5\u5D4C\u5165\u8FD9\u7BC7\u7B14\u8BB0",
      "globe",
      () => this.runCommand("ob-code-assist:embed-clipboard", "\u4EE3\u7801\u8F85\u52A9")
    );
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1AAI \u89E3\u91CA\u8FD9\u6BB5\u4EE3\u7801",
      "sparkles",
      () => this.runCommand("ob-code-assist:ai-explain", "\u4EE3\u7801\u8F85\u52A9")
    );
  }
  buildCanvasMenu(menu, file) {
    menu.addSeparator();
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u628A\u753B\u5E03\u8F6C\u6210\u5927\u7EB2\u7B14\u8BB0",
      "list-tree",
      () => this.canvasToOutline(file)
    );
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u65B0\u5EFA\u9879\u76EE\u7B14\u8BB0",
      "folder-kanban",
      () => this.runCommand("ob-fixed-templates:new-project", "\u56FA\u5B9A\u6A21\u677F")
    );
    this.addItem(
      menu,
      "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u65B0\u5EFA\u7F51\u9875\u5D4C\u5165\u7B14\u8BB0",
      "globe",
      () => this.runCommand("ob-code-assist:embed-web", "\u4EE3\u7801\u8F85\u52A9")
    );
    this.addItem(menu, "\u529E\u516C\u5DE5\u5177\u7BB1\uFF1A\u6253\u5F00\u9762\u677F", "briefcase", () => this.activateView());
  }
  /* ------------------------------ 命令桥 ------------------------------ */
  runCommand(id, pluginName) {
    const ok = this.app.commands.executeCommandById(id);
    if (!ok) {
      new import_obsidian2.Notice(`\u6CA1\u6709\u627E\u5230\u547D\u4EE4\u300C${id}\u300D\u3002\u8BF7\u5148\u5728\u7B2C\u4E09\u65B9\u63D2\u4EF6\u91CC\u542F\u7528\u300C${pluginName}\u300D\u3002`, 5e3);
    }
    return ok;
  }
  isEnabled(pluginId) {
    var _a, _b;
    return !!((_b = (_a = this.app.plugins) == null ? void 0 : _a.plugins) == null ? void 0 : _b[pluginId]);
  }
  /* ------------------------------ 面板 UI ------------------------------ */
  renderPanel(root) {
    while (root.firstChild) root.removeChild(root.firstChild);
    const wrap = mk("div", "obhub");
    root.appendChild(wrap);
    const head = mk("div", "obhub-head");
    const titleRow = mk("div", "obhub-title-row");
    titleRow.appendChild(mk("span", "obhub-logo", "\u{1F4BC}"));
    titleRow.appendChild(mk("div", "obhub-title", "\u529E\u516C\u5DE5\u5177\u7BB1"));
    head.appendChild(titleRow);
    head.appendChild(mk("div", "obhub-sub", "\u6A21\u677F \xB7 \u5D4C\u5165 \xB7 \u4EE3\u7801\uFF0C\u4E00\u4E2A\u9762\u677F\u641E\u5B9A"));
    wrap.appendChild(head);
    const search = mk("div", "obhub-search");
    const input = mk("input", "obhub-search-input");
    input.type = "text";
    input.placeholder = "\u641C\u7D22\uFF1A\u5D4C\u5165 / \u7247\u6BB5 / \u6A21\u677F / \u753B\u5E03\u2026";
    search.appendChild(input);
    wrap.appendChild(search);
    const sections = [];
    const embedSec = section("\u7F51\u9875\u5D4C\u5165", "Obsidian \u81EA\u5E26 iframe / ![](YouTube) \u8BED\u6CD5\uFF0C\u4E0D\u6293\u6B63\u6587");
    const row = mk("div", "obhub-row");
    const urlInput = mk("input", "obhub-input");
    urlInput.type = "text";
    urlInput.placeholder = "\u7C98\u8D34\u7F51\u5740\uFF0C\u56DE\u8F66\u63D2\u5165\u5D4C\u5165\u8BED\u6CD5";
    const embedBtn = mk("button", "obhub-primary", "\u5D4C\u5165");
    const doEmbed = async () => {
      const url = urlInput.value.trim();
      if (!url) {
        new import_obsidian2.Notice("\u5148\u7C98\u8D34\u4E00\u4E2A\u7F51\u5740");
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
      } catch (e) {
      }
      this.runCommand("ob-code-assist:embed-clipboard", "\u4EE3\u7801\u8F85\u52A9");
    };
    embedBtn.addEventListener("click", doEmbed);
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") doEmbed();
    });
    row.appendChild(urlInput);
    row.appendChild(embedBtn);
    embedSec.body.appendChild(row);
    const embedTools = mk("div", "obhub-chips");
    embedTools.appendChild(chip("\u5F39\u7A97\u8F93\u5165\u7F51\u5740", "ob-code-assist:embed-web", this, "\u4EE3\u7801\u8F85\u52A9"));
    embedTools.appendChild(chip("\u6D4F\u89C8\u5D4C\u5165\u8BED\u6CD5\u6A21\u677F", "ob-code-assist:browse-templates", this, "\u4EE3\u7801\u8F85\u52A9"));
    embedSec.body.appendChild(embedTools);
    embedSec.el.dataset.searchText = "\u5D4C\u5165 \u7F51\u9875 iframe youtube bilibili \u89C6\u9891 url";
    sections.push(embedSec.el);
    const codeSec = section("\u4EE3\u7801\u52A9\u624B", "Obsidian \u8BED\u6CD5\u8865\u5168\u3001\u7247\u6BB5\u3001\u6E05\u6D17\u3001\u590D\u5236\u3001\u751F\u6210\u7B14\u8BB0");
    const codeGrid = mk("div", "obhub-list");
    for (const a of CODE_ACTIONS) {
      const line = mk("button", "obhub-line");
      line.type = "button";
      line.dataset.searchText = `${a.label} ${a.sub} \u4EE3\u7801`.toLowerCase();
      line.appendChild(mk("span", "obhub-line-title", a.label));
      line.appendChild(mk("span", "obhub-line-sub", a.sub));
      line.addEventListener("click", () => this.runCommand(a.cmd, a.need));
      codeGrid.appendChild(line);
    }
    codeSec.body.appendChild(codeGrid);
    sections.push(codeSec.el);
    const toolSec = section("\u753B\u5E03\u4E0E\u6A21\u677F", "");
    const toolGrid = mk("div", "obhub-chips");
    toolGrid.appendChild(chip("\u753B\u5E03 \u2192 \u5927\u7EB2\u7B14\u8BB0", "__canvas_outline", this, "\u753B\u5E03"));
    toolGrid.appendChild(chip("\u521D\u59CB\u5316 / \u8865\u9F50\u6A21\u677F\u5E93", "ob-fixed-templates:init-template-library", this, "\u56FA\u5B9A\u6A21\u677F"));
    toolGrid.appendChild(chip("\u9009\u62E9\u6A21\u677F\u65B0\u5EFA", "ob-fixed-templates:new-pick-template", this, "\u56FA\u5B9A\u6A21\u677F"));
    toolGrid.appendChild(chip("\u63D2\u5165\u6A21\u677F\u5230\u5F53\u524D\u7B14\u8BB0", "ob-fixed-templates:insert-template", this, "\u56FA\u5B9A\u6A21\u677F"));
    toolSec.body.appendChild(toolGrid);
    toolSec.el.dataset.searchText = "\u753B\u5E03 canvas \u5927\u7EB2 \u6A21\u677F \u521D\u59CB\u5316";
    sections.push(toolSec.el);
    for (const sec of sections) wrap.appendChild(sec);
    const foot = mk("div", "obhub-foot");
    const statuses = [
      ["ob-fixed-templates", "\u56FA\u5B9A\u6A21\u677F"],
      ["ob-code-assist", "\u4EE3\u7801\u8F85\u52A9"]
    ];
    for (const [id, name] of statuses) {
      const on = this.isEnabled(id);
      const s = mk("span", on ? "obhub-dot on" : "obhub-dot off", on ? `\u25CF ${name}` : `\u25CB ${name} \u672A\u542F\u7528`);
      foot.appendChild(s);
    }
    wrap.appendChild(foot);
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      for (const sec of sections) {
        let visible = 0;
        const items = sec.querySelectorAll("[data-search-text]");
        items.forEach((el) => {
          const hit = !q || el.dataset.searchText.includes(q);
          el.style.display = hit ? "" : "none";
          if (hit) visible++;
        });
        sec.style.display = visible || !q ? "" : "none";
      }
    });
    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.dataset.special === "canvas") this.canvasOutlineFromActive();
    });
  }
  canvasOutlineFromActive() {
    const file = this.app.workspace.getActiveFile();
    if (!file || file.extension !== "canvas") {
      new import_obsidian2.Notice("\u5148\u6253\u5F00\u4E00\u4E2A .canvas \u753B\u5E03\uFF0C\u518D\u70B9\u8FD9\u4E2A\u6309\u94AE");
      return;
    }
    this.canvasToOutline(file);
  }
  /* ------------------------------ 画布 → 大纲 ------------------------------ */
  async canvasToOutline(file) {
    const notice = new import_obsidian2.Notice("\u6B63\u5728\u8BFB\u53D6\u753B\u5E03\u2026", 0);
    try {
      const raw = await this.app.vault.adapter.read(file.path);
      const data = JSON.parse(raw);
      const nodes = Array.isArray(data.nodes) ? data.nodes.slice() : [];
      const edges = Array.isArray(data.edges) ? data.edges : [];
      nodes.sort((a, b) => {
        var _a, _b, _c, _d;
        return ((_a = a.y) != null ? _a : 0) - ((_b = b.y) != null ? _b : 0) || ((_c = a.x) != null ? _c : 0) - ((_d = b.x) != null ? _d : 0);
      });
      const labelOf = (n) => {
        if (!n) return "\uFF08\u7F3A\u5931\u8282\u70B9\uFF09";
        if (n.type === "text") {
          const t = String(n.text || "").replace(/\s+/g, " ").trim();
          return t.length > 80 ? t.slice(0, 80) + "\u2026" : t || "\uFF08\u7A7A\u6587\u672C\uFF09";
        }
        if (n.type === "file") return n.file || "\uFF08\u672A\u9009\u6587\u4EF6\uFF09";
        if (n.type === "link") return n.url || "\uFF08\u7A7A\u94FE\u63A5\uFF09";
        if (n.type === "group") return n.label || "\u5206\u7EC4";
        return n.id || "\u8282\u70B9";
      };
      const today = /* @__PURE__ */ new Date();
      const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const lines = [];
      lines.push("---");
      lines.push("type: \u753B\u5E03\u5927\u7EB2");
      lines.push(`source: "[[${file.name}]]"`);
      lines.push(`created: ${date}`);
      lines.push("tags:");
      lines.push("  - \u753B\u5E03\u5927\u7EB2");
      lines.push("---");
      lines.push("");
      lines.push(`# ${file.basename} \xB7 \u753B\u5E03\u5927\u7EB2`);
      lines.push("");
      lines.push(`> \u7531 ${file.name} \u751F\u6210\u4E8E ${date}\uFF0C\u5171 ${nodes.length} \u4E2A\u8282\u70B9\u3001${edges.length} \u6761\u8FDE\u7EBF\u3002`);
      lines.push("");
      lines.push("## \u8282\u70B9\uFF08\u4ECE\u4E0A\u5230\u4E0B\u3001\u4ECE\u5DE6\u5230\u53F3\uFF09");
      lines.push("");
      const texts = nodes.filter((n) => n.type === "text");
      const others = nodes.filter((n) => n.type !== "text");
      let idx = 1;
      for (const n of texts) {
        const t = String(n.text || "").trim();
        if (!t) continue;
        const rows = t.split("\n").slice(0, 6);
        lines.push(`${idx}. ${rows[0]}`);
        for (const r of rows.slice(1)) lines.push(`   ${r}`);
        idx++;
      }
      for (const n of others) {
        const label = labelOf(n);
        if (n.type === "file") lines.push(`${idx}. \u{1F4C4} [[${label}]]`);
        else if (n.type === "link") lines.push(`${idx}. \u{1F517} ${label}`);
        else if (n.type === "group") lines.push(`${idx}. \u{1F4C1} \u5206\u7EC4\uFF1A${label}`);
        idx++;
      }
      lines.push("");
      if (edges.length) {
        lines.push("## \u8FDE\u7EBF");
        lines.push("");
        const byId = new Map(nodes.map((n) => [n.id, n]));
        for (const e of edges) {
          const from = labelOf(byId.get(e.fromNode)).slice(0, 30);
          const to = labelOf(byId.get(e.toNode)).slice(0, 30);
          const label = e.label ? `\uFF08${e.label}\uFF09` : "";
          lines.push(`- \u300C${from}\u300D\u2192\u300C${to}\u300D${label}`);
        }
        lines.push("");
      }
      const dir = file.parent ? file.parent.path : "";
      const base = `${file.basename} \u5927\u7EB2`;
      let path = (0, import_obsidian2.normalizePath)(dir ? `${dir}/${base}.md` : `${base}.md`);
      if (this.app.vault.getAbstractFileByPath(path)) {
        path = (0, import_obsidian2.normalizePath)(dir ? `${dir}/${base} ${date}.md` : `${base} ${date}.md`);
      }
      const out = await this.app.vault.create(path, lines.join("\n"));
      notice.hide();
      new import_obsidian2.Notice(`\u5DF2\u751F\u6210\u5927\u7EB2\uFF1A${out.path}`);
      await this.app.workspace.getLeaf(false).openFile(out);
    } catch (e) {
      notice.hide();
      console.error("[\u529E\u516C\u5DE5\u5177\u7BB1] \u753B\u5E03\u8F6C\u6362\u5931\u8D25", e);
      new import_obsidian2.Notice(`\u753B\u5E03\u8F6C\u6362\u5931\u8D25\uFF1A${e.message || e}`, 6e3);
    }
  }
};
function mk(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}
function section(title, desc) {
  const el = mk("div", "obhub-section");
  const t = mk("div", "obhub-sec-title", title);
  el.appendChild(t);
  if (desc) el.appendChild(mk("div", "obhub-sec-desc", desc));
  const body = mk("div", "obhub-sec-body");
  el.appendChild(body);
  return { el, body };
}
function chip(label, cmd, plugin, need) {
  const b = mk("button", "obhub-chip", label);
  b.type = "button";
  if (cmd === "__canvas_outline") {
    b.dataset.special = "canvas";
    b.dataset.searchText = label.toLowerCase();
  } else if (cmd === "__open_clip_dir") {
    b.dataset.special = "clipdir";
    b.dataset.searchText = label.toLowerCase();
  } else {
    b.dataset.searchText = label.toLowerCase();
    b.addEventListener("click", () => plugin.runCommand(cmd, need));
  }
  return b;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  VIEW_TYPE
});
module.exports = module.exports.default || module.exports;
