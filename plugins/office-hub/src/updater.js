import { PluginSettingTab, Setting, Notice, requestUrl } from "obsidian";

const REPO = "Like6666666666/obsidian-office-toolkit";
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/main/dist/plugins`;
const PLUGIN_IDS = ["ob-office-hub", "ob-fixed-templates", "ob-code-assist", "ob-web-clipper"];

function cmpVer(a, b) {
	const pa = String(a || "0").replace(/^v/i, "").split(/[.\-+]/).map((x) => parseInt(x, 10) || 0);
	const pb = String(b || "0").replace(/^v/i, "").split(/[.\-+]/).map((x) => parseInt(x, 10) || 0);
	for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
		const d = (pa[i] || 0) - (pb[i] || 0);
		if (d) return d > 0 ? 1 : -1;
	}
	return 0;
}

export class ToolkitUpdateSettingTab extends PluginSettingTab {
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
		containerEl.createEl("h3", { text: "版本与更新" });

		new Setting(containerEl)
			.setName("当前版本")
			.setDesc(`v${this.plugin.manifest.version} · 更新只替换 4 个插件的 main.js / manifest.json / styles.css，data.json、模板和笔记都不会动。`);

		new Setting(containerEl)
			.setName("检查更新")
			.setDesc("下载源写死在插件内，可选是否更新。")
			.addButton((b) => {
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
			this.btn.setButtonText("检查中…").setDisabled(true);
			return;
		}
		if (this.state === "done") {
			this.btn.setButtonText("重启后生效").setDisabled(true);
			return;
		}
		if (this.state === "error") {
			this.btn.setButtonText("检查失败，重试").setDisabled(false);
			return;
		}
		if (this.hasNew()) {
			this.btn.setButtonText(`点击更新 v${this.latest}`).setDisabled(false).setCta();
			return;
		}
		if (this.state === "latest") {
			this.btn.setButtonText("当前为最新版本").setDisabled(true).removeCta();
			return;
		}
		this.btn.setButtonText("检查更新").setDisabled(false).removeCta();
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
			const res = await requestUrl({
				url: `${RAW_BASE}/ob-office-hub/manifest.json`,
				cache: false,
				headers: { "Cache-Control": "no-cache" },
			});
			const data = JSON.parse(res.text);
			const ver = String(data.version || "").replace(/^v/i, "");
			if (!ver) throw new Error("版本号缺失");
			this.latest = ver;
			this.state = cmpVer(ver, this.plugin.manifest.version) > 0 ? "idle" : "latest";
			this.message = this.hasNew()
				? `发现新版本 v${ver}，点按钮更新；更新后重载插件生效。`
				: `已是最新版本 v${this.plugin.manifest.version}。`;
		} catch (e) {
			this.state = "error";
			this.message = `检查失败：${e && e.message ? e.message : "网络不可用"}`;
		}
		this.paint();
		this.display();
	}

	async install() {
		this.state = "checking";
		this.message = "正在下载并替换插件文件…";
		this.paint();
		const configDir = this.app.vault.configDir;
		try {
			for (const id of PLUGIN_IDS) {
				for (const file of ["main.js", "manifest.json", "styles.css"]) {
					if (file === "styles.css" && (id === "ob-fixed-templates" || id === "ob-web-clipper")) continue;
					try {
						const res = await requestUrl({ url: `${RAW_BASE}/${id}/${file}`, cache: false });
						if (res.status !== 200) continue;
						await this.app.vault.adapter.write(`${configDir}/plugins/${id}/${file}`, res.text);
					} catch (e) {
						if (file === "styles.css" || file === "manifest.json") continue;
						throw e;
					}
				}
			}
			this.state = "done";
			this.message = `已更新到 v${this.latest}。请在「设置 → 第三方插件」里关闭再启用办公工具箱（或重启 Obsidian），数据与笔记不受影响。`;
			new Notice(`办公工具箱已更新到 v${this.latest}，重载插件后生效`);
		} catch (e) {
			this.state = "error";
			this.message = `更新失败：${e && e.message ? e.message : "下载或写入失败"}，未改动现有文件。`;
			new Notice("办公工具箱更新失败，现有版本仍可正常使用");
		}
		this.paint();
		this.display();
	}
}
