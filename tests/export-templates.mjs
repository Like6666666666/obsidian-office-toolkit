import { TEMPLATES, TEMPLATE_FILES, BUILTIN_TEMPLATES } from "../plugins/fixed-templates/src/templates.js";
import { mkdir, writeFile } from "node:fs/promises";

await mkdir("templates", { recursive: true });
for (const tpl of TEMPLATES) {
  const name = `${TEMPLATE_FILES[tpl.id]}.md`;
  await writeFile(`templates/${name}`, BUILTIN_TEMPLATES[tpl.id], "utf8");
  console.log("写出", name);
}
