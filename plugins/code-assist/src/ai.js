/** 可选 AI 能力：调用本地 / 远程 Ollama 或任意 OpenAI 兼容接口 */

export async function callAI(requestUrl, settings, prompt) {
	const provider = (settings.aiProvider || "ollama").toLowerCase();
	if (provider === "ollama") {
		const base = (settings.aiEndpoint || "http://127.0.0.1:11434").replace(/\/+$/, "");
		const res = await requestUrl({
			url: `${base}/api/generate`,
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				model: settings.aiModel || "qwen2.5:7b",
				prompt,
				stream: false,
				options: { temperature: 0.2 },
			}),
			throw: false,
		});
		if (res.status >= 400) throw new Error(`Ollama ${res.status}: ${slice(res.text)}`);
		const data = res.json || JSON.parse(res.text);
		return (data.response || "").trim();
	}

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
			temperature: 0.2,
			messages: [
				{ role: "system", content: "你是一名严谨的工程师，回答用中文，简洁、直接、不废话。" },
				{ role: "user", content: prompt },
			],
		}),
		throw: false,
	});
	if (res.status >= 400) throw new Error(`AI ${res.status}: ${slice(res.text)}`);
	const data = res.json || JSON.parse(res.text);
	return (data.choices?.[0]?.message?.content || "").trim();
}

function slice(s) {
	return String(s || "").slice(0, 200);
}
