/** 通用小工具：日期格式化、ISO 周、模板变量、文件名清洗 */

const pad = (n) => String(n).padStart(2, "0");

export function formatDate(date, fmt = "YYYY-MM-DD") {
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
		ss: pad(s),
	};
	// 先替换长 token，避免 YYYY 被 YY 抢先匹配
	return fmt.replace(/YYYY|YY|MM|DD|HH|mm|ss|M|D|H/g, (t) => map[t] ?? t);
}

export function isoWeek(date) {
	const t = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
	const day = t.getUTCDay() || 7;
	t.setUTCDate(t.getUTCDate() + 4 - day);
	const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
	const week = Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
	return { year: t.getUTCFullYear(), week };
}

export const WEEK_CN = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

/** 生成 {{变量}} 上下文 */
export function buildContext(now, opts = {}) {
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
		...opts,
	};
}

/** 替换 {{name}} 与 {{date:FORMAT}}、{{date+3}} */
export function renderTemplate(text, ctx, now = new Date()) {
	if (!text) return "";
	return text.replace(/\{\{\s*([a-zA-Z]+)(?::([^}]+))?\s*\}\}/g, (raw, name, fmt) => {
		if (name === "date" && fmt) return formatDate(now, fmt.trim());
		if (Object.prototype.hasOwnProperty.call(ctx, name)) {
			return ctx[name] == null ? "" : String(ctx[name]);
		}
		return raw;
	});
}

/** 清掉跨平台文件名的非法字符，控制长度 */
export function safeFileName(name) {
	let n = String(name || "")
		.replace(/[\r\n\t]/g, " ")
		.replace(/[\\/:*?"<>|#^\[\]]/g, "")
		.replace(/\.{2,}/g, ".")
		.replace(/\s+/g, " ")
		.trim()
		.replace(/^\.+/, "")
		.replace(/\.+$/, "");
	if (!n) n = "未命名";
	if (n.length > 100) n = n.slice(0, 100).trim();
	return n;
}
