const res = await fetch(process.argv[2], {headers:{"User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0 Safari/537.36","Accept-Language":"zh-CN,zh;q=0.9"}});
const html = await res.text();
console.log("status", res.status, "bytes", html.length);
for (const pat of [/https:\/\/zhuanlan\.zhihu\.com\/p\/\d+/g, /\/p\/\d+/g, /https:\/\/(?:www\.)?zhihu\.com\/question\/\d+\/answer\/\d+/g]) {
  const s = new Set((html.match(pat)||[]));
  if (s.size) console.log(pat.source, [...s].slice(0,5).join("\n"));
}
