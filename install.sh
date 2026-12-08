#!/usr/bin/env bash
# 把插件和模板装进指定 Obsidian 仓库：bash install.sh "/path/to/vault"
set -e

VAULT="$1"
if [ -z "$VAULT" ]; then
	echo "用法：bash install.sh \"/Users/你的用户名/工作/学习/Oblsion思维导图/学习\""
	exit 1
fi

VAULT="${VAULT/#\~/$HOME}"
if [ ! -d "$VAULT" ]; then
	echo "找不到仓库目录：$VAULT"
	exit 1
fi

SRC="$(cd "$(dirname "$0")" && pwd)"
PLUGIN_DIR="$VAULT/.obsidian/plugins"
STAMP=$(date +%Y%m%d-%H%M%S)

mkdir -p "$PLUGIN_DIR"

for p in ob-office-hub ob-fixed-templates ob-code-assist ob-web-clipper; do
	if [ -d "$PLUGIN_DIR/$p" ]; then
		mv "$PLUGIN_DIR/$p" "$PLUGIN_DIR/$p.bak-$STAMP"
		echo "已备份旧目录：$p → $p.bak-$STAMP"
	fi
	cp -R "$SRC/plugins/$p" "$PLUGIN_DIR/$p"
	echo "已安装插件：$p"
done

mkdir -p "$VAULT/模板"
for f in "$SRC/模板"/*.md; do
	name=$(basename "$f")
	if [ -f "$VAULT/模板/$name" ]; then
		echo "模板已存在，跳过：$name"
	else
		cp "$f" "$VAULT/模板/$name"
		echo "已写入模板：$name"
	fi
done

echo
echo "完成。打开 Obsidian → 设置 → 第三方插件 → 关闭安全模式 → 启用这三个插件，然后重启一次。"
