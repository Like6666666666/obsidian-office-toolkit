const r = await fetch("https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total?limit=20", {headers:{"User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0 Safari/537.36"}});
console.log("status", r.status);
const t = await r.text();
console.log(t.slice(0, 800));
