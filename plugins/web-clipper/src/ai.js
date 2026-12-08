/** 剪藏用的 AI 摘要：输出摘要 / 要点 / 标签 */

export async function summarize(requestUrl, settings, title, markdown) {
	const text = markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, "").slice(0, 6000);
	const prompt = `请阅读下面这篇文章，只输出一个 JSON 对象，不要加代码块标记，不要输出其他文字。
JSON 结构：{"summary":"不超过80字的中文摘要","points":["3-5条要点，每条不超过25字"],"tags":["3-6个中文标签，不带#"]}

标题：${title}
正文：
${text}`;

	let raw = "";
	if ((settings.aiProvider || "ollama") === "ollama") {
		const base = (settings.aiEndpoint || "http://10.204.0.169:11434").replace(/\/+$/, "");
		const res = await requestUrl({
			url: `${base}/api/generate`,
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				model: settings.aiModel || "qwen2.5:7b",
				prompt,
				stream: false,
				format: "json",
				options: { temperature: 0.1 },
			}),
			throw: false,
		});
		if (res.status >= 400) throw new Error(`Ollama ${res.status}`);
		raw = (res.json || JSON.parse(res.text || "{}")).response || "";
	} else {
		const base = (settings.aiEndpoint || "https://api.openai.com/v1").replace(/\/+$/, "");
		const res = await requestUrl({
			url: `${base}/chat/completions`,
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...(settings.aiKey ? { Authorization: `Bearer ${settings.aiKey}` } : {}),
			},
			body: JSON.stringify({
				model: settings.aiModel || "gpt-4o-mini",
				temperature: 0.1,
				messages: [
					{ role: "system", content: "你是资料整理助手，只输出合法 JSON。" },
					{ role: "user", content: prompt },
				],
			}),
			throw: false,
		});
		if (res.status >= 400) throw new Error(`AI ${res.status}`);
		const data = res.json || JSON.parse(res.text || "{}");
		raw = data.choices?.[0]?.message?.content || "";
	}

	return parseJsonLoose(raw);
}

export function parseJsonLoose(raw) {
	const s = String(raw || "").replace(/```json|```/g, "").trim();
	const start = s.indexOf("{");
	const end = s.lastIndexOf("}");
	if (start === -1 || end <= start) return null;
	try {
		const obj = JSON.parse(s.slice(start, end + 1));
		return {
			summary: String(obj.summary || "").trim(),
			points: Array.isArray(obj.points) ? obj.points.map(String).slice(0, 6) : [],
			tags: Array.isArray(obj.tags) ? obj.tags.map((t) => String(t).replace(/\s+/g, "")).slice(0, 6) : [],
		};
	} catch (e) {
		return null;
	}
}
