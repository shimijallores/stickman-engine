// node dmprobe.mjs '<js expression evaluated in the page after renderFrame(f)>' f
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright"); const root = process.cwd();
const types = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };
const srv = http.createServer((req, res) => { const u = new URL(req.url, "http://x"); let f = path.join(root, u.pathname === "/" ? "dm.html" : u.pathname); if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); }).listen(8217);
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--use-gl=angle"] }); const p = await b.newPage({ viewport: { width: 720, height: 1280 } }); p.on("pageerror", (e) => console.log("[pageerror]", e.message));
await p.goto("http://localhost:8217/?dpr=0.5"); await p.waitForFunction(() => window.__ready, null, { timeout: 200000 });
for (const f of process.argv[3].split(",").map(Number)) console.log(f, JSON.stringify(await p.evaluate(async ([ex, ff]) => { const r = await window.auditFrame(ff); return eval(ex); }, [process.argv[2], f])));
await b.close(); srv.close();
