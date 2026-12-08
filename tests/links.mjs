const res = await fetch(process.argv[2], {headers:{"User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/122.0 Safari/537.36"}});
const html = await res.text();
const re = /href="(https?:\/\/[^"]*(?:article\/details|\/post\/)[^"]*)"/g;
const set = new Set();
let m;
while ((m = re.exec(html)) && set.size < 8) set.add(m[1]);
console.log("status", res.status, "bytes", html.length);
console.log([...set].join("\n"));
