import esbuild from "esbuild";
import { cp, mkdir, rm, chmod } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");

const PLUGINS = [
	{ id: "ob-office-hub", dir: "office-hub", bundle: false },
	{ id: "ob-fixed-templates", dir: "fixed-templates", bundle: false },
	{ id: "ob-code-assist", dir: "code-assist", bundle: false },
];

async function main() {
	await rm(DIST, { recursive: true, force: true });

	for (const p of PLUGINS) {
		const src = path.join(ROOT, "plugins", p.dir);
		const out = path.join(DIST, "plugins", p.id);
		await mkdir(out, { recursive: true });

		await esbuild.build({
			entryPoints: [path.join(src, "src/main.js")],
			outfile: path.join(out, "main.js"),
			bundle: true,
			format: "cjs",
			platform: "node",
			target: "es2018",
			external: ["obsidian", "electron"],
			minify: false,
			legalComments: "none",
			logLevel: "warning",
			// Obsidian 用 require 取插件类；不同版本对 default 的处理略有差异，这里统一成直接导出
			footer: { js: "module.exports = module.exports.default || module.exports;" },
		});

		await cp(path.join(src, "manifest.json"), path.join(out, "manifest.json"));
		try {
			await cp(path.join(src, "styles.css"), path.join(out, "styles.css"));
		} catch (e) {}

		console.log(`built ${p.id}`);
	}

	// 模板库、说明、安装脚本一并放进 dist，整个文件夹就能交付
	await cp(path.join(ROOT, "templates"), path.join(DIST, "模板"), { recursive: true });
	await cp(path.join(ROOT, "examples"), path.join(DIST, "examples"), { recursive: true }).catch(() => {});
	await cp(path.join(ROOT, "README.md"), path.join(DIST, "README.md"));
	await cp(path.join(ROOT, "install.sh"), path.join(DIST, "install.sh"));
	await cp(path.join(ROOT, "docs"), path.join(DIST, "docs"), { recursive: true }).catch(() => {});
	await chmod(path.join(DIST, "install.sh"), 0o755).catch(() => {});
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
